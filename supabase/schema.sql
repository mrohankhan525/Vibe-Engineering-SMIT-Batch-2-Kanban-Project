create extension if not exists pgcrypto;

create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  title text not null default 'My Board',
  created_at timestamptz not null default now()
);

create table if not exists public.board_columns (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  title text not null,
  accent text not null check (accent in ('slate', 'indigo', 'amber', 'teal')),
  position integer not null check (position between 0 and 4),
  unique (board_id, position)
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  column_id uuid not null references public.board_columns(id) on delete cascade,
  title text not null,
  details text not null default '',
  assignee text not null,
  priority text not null check (priority in ('low', 'medium', 'high')),
  due_date date,
  position integer not null default 0
);

alter table public.boards enable row level security;
alter table public.board_columns enable row level security;
alter table public.cards enable row level security;

create policy "Owners manage their boards" on public.boards
  for all to authenticated using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Owners manage their columns" on public.board_columns
  for all to authenticated using (exists (
    select 1 from public.boards b where b.id = board_id and b.owner_id = (select auth.uid())
  )) with check (exists (
    select 1 from public.boards b where b.id = board_id and b.owner_id = (select auth.uid())
  ));

create policy "Owners manage their cards" on public.cards
  for all to authenticated using (exists (
    select 1 from public.board_columns c join public.boards b on b.id = c.board_id
    where c.id = column_id and b.owner_id = (select auth.uid())
  )) with check (exists (
    select 1 from public.board_columns c join public.boards b on b.id = c.board_id
    where c.id = column_id and b.owner_id = (select auth.uid())
  ));

create or replace function public.save_kanban_board(p_columns jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  col jsonb;
  card jsonb;
  board_uuid uuid;
  column_uuid uuid;
begin
  select b.id into board_uuid from public.boards b where b.owner_id = (select auth.uid());
  if board_uuid is null then raise exception 'Board not found'; end if;
  if jsonb_array_length(p_columns) <> 5 then raise exception 'A board must have five columns'; end if;

  for col in select value from jsonb_array_elements(p_columns) loop
    column_uuid := (col->>'id')::uuid;
    update public.board_columns set title = col->>'title', accent = col->>'accent', position = (col->>'position')::integer
      where id = column_uuid and board_id = board_uuid;
    if not found then raise exception 'Column not found'; end if;
    -- Delete cards removed from the client state before moving/upserting the rest.
    delete from public.cards
      where column_id = column_uuid
        and id not in (
          select (item->>'id')::uuid
          from jsonb_array_elements(coalesce(col->'cards', '[]'::jsonb)) item
          where nullif(item->>'id', '') is not null
        );
    for card in select value from jsonb_array_elements(coalesce(col->'cards', '[]'::jsonb)) loop
      if nullif(card->>'id', '') is null then
        insert into public.cards(column_id, title, details, assignee, priority, due_date, position)
        values (column_uuid, card->>'title', coalesce(card->>'details',''), card->>'assignee',
          card->>'priority', nullif(card->>'due_date','')::date, (card->>'position')::integer);
      else
        insert into public.cards(id, column_id, title, details, assignee, priority, due_date, position)
        values ((card->>'id')::uuid, column_uuid, card->>'title', coalesce(card->>'details',''), card->>'assignee',
          card->>'priority', nullif(card->>'due_date','')::date, (card->>'position')::integer)
        on conflict (id) do update set
          column_id = excluded.column_id,
          title = excluded.title,
          details = excluded.details,
          assignee = excluded.assignee,
          priority = excluded.priority,
          due_date = excluded.due_date,
          position = excluded.position;
      end if;
    end loop;
  end loop;
end;
$$;

revoke all on function public.save_kanban_board(jsonb) from public, anon;
grant execute on function public.save_kanban_board(jsonb) to authenticated;
grant select, insert, update, delete on public.boards, public.board_columns, public.cards to authenticated;
