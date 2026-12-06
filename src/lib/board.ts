export type ColumnAccent = "slate" | "indigo" | "amber" | "teal";
export type CardPriority = "low" | "medium" | "high";

export interface Card {
  id: string;
  title: string;
  details: string;
  assignee: string;
  priority: CardPriority;
  dueDate: string;
  subtasks?: Subtask[];
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Column {
  id: string;
  title: string;
  accent: ColumnAccent;
  cards: Card[];
}

export interface CardInput {
  title: string;
  details: string;
  assignee: string;
  priority: CardPriority;
  dueDate: string;
}

export function findColumnByCardId(
  columns: Column[],
  cardId: string
): { column: Column; columnIndex: number; cardIndex: number } | null {
  for (let columnIndex = 0; columnIndex < columns.length; columnIndex++) {
    const column = columns[columnIndex];
    const cardIndex = column.cards.findIndex((card) => card.id === cardId);
    if (cardIndex !== -1) {
      return { column, columnIndex, cardIndex };
    }
  }
  return null;
}

export function renameColumn(
  columns: Column[],
  columnId: string,
  nextTitle: string
): Column[] {
  const trimmed = nextTitle.trim();
  if (!trimmed) {
    return columns;
  }

  return columns.map((column) =>
    column.id === columnId ? { ...column, title: trimmed } : column
  );
}

export function addCard(
  columns: Column[],
  columnId: string,
  input: CardInput
): Column[] {
  const title = input.title.trim();
  const details = input.details.trim();
  const assignee = input.assignee.trim();
  const dueDate = input.dueDate.trim();

  if (!title || !assignee) {
    return columns;
  }

  const newCard: Card = {
    id: `card-${crypto.randomUUID()}`,
    title,
    details,
    assignee,
    priority: input.priority,
    dueDate,
  };

  return columns.map((column) =>
    column.id === columnId
      ? { ...column, cards: [...column.cards, newCard] }
      : column
  );
}

export function updateCard(
  columns: Column[],
  columnId: string,
  cardId: string,
  input: CardInput
): Column[] {
  const title = input.title.trim();
  const details = input.details.trim();
  const assignee = input.assignee.trim();
  const dueDate = input.dueDate.trim();

  if (!title || !assignee) {
    return columns;
  }

  return columns.map((column) =>
    column.id === columnId
      ? {
          ...column,
          cards: column.cards.map((card) =>
            card.id === cardId
              ? {
                  ...card,
                  title,
                  details,
                  assignee,
                  priority: input.priority,
                  dueDate,
                }
              : card
          ),
        }
      : column
  );
}

export function deleteCard(
  columns: Column[],
  columnId: string,
  cardId: string
): Column[] {
  return columns.map((column) =>
    column.id === columnId
      ? { ...column, cards: column.cards.filter((card) => card.id !== cardId) }
      : column
  );
}

export function moveCard(
  columns: Column[],
  activeCardId: string,
  overId: string
): Column[] {
  if (activeCardId === overId) {
    return columns;
  }

  const source = findColumnByCardId(columns, activeCardId);
  if (!source) {
    return columns;
  }

  const overCardLocation = findColumnByCardId(columns, overId);
  const overColumnIndex = overCardLocation
    ? overCardLocation.columnIndex
    : columns.findIndex((column) => column.id === overId);

  if (overColumnIndex === -1) {
    return columns;
  }

  const movingCard = source.column.cards[source.cardIndex];

  if (source.columnIndex === overColumnIndex) {
    const targetIndex = overCardLocation
      ? overCardLocation.cardIndex
      : source.column.cards.length - 1;

    if (source.cardIndex === targetIndex) {
      return columns;
    }

    const updatedCards = [...source.column.cards];
    updatedCards.splice(source.cardIndex, 1);
    updatedCards.splice(targetIndex, 0, movingCard);

    return columns.map((column, index) =>
      index === source.columnIndex ? { ...column, cards: updatedCards } : column
    );
  }

  return columns.map((column, index) => {
    if (index === source.columnIndex) {
      return {
        ...column,
        cards: column.cards.filter((card) => card.id !== activeCardId),
      };
    }

    if (index === overColumnIndex) {
      const nextCards = [...column.cards];
      const insertIndex = overCardLocation
        ? overCardLocation.cardIndex
        : nextCards.length;
      nextCards.splice(insertIndex, 0, movingCard);
      return {
        ...column,
        cards: nextCards,
      };
    }

    return column;
  });
}

export function filterCards(
  cards: Card[],
  searchQuery: string,
  assigneeFilter: string
): Card[] {
  const query = searchQuery.trim().toLowerCase();
  const normalizedAssignee = assigneeFilter.trim();

  return cards.filter((card) => {
    if (
      normalizedAssignee &&
      normalizedAssignee !== "all" &&
      card.assignee !== normalizedAssignee
    ) {
      return false;
    }

    if (!query) {
      return true;
    }

    return (
      card.title.toLowerCase().includes(query) ||
      card.details.toLowerCase().includes(query) ||
      card.assignee.toLowerCase().includes(query)
    );
  });
}

export function getUniqueAssignees(columns: Column[]): string[] {
  const names = new Set<string>();
  for (const column of columns) {
    for (const card of column.cards) {
      const trimmed = card.assignee.trim();
      if (trimmed) {
        names.add(trimmed);
      }
    }
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
}

export function formatDueDate(dueDate: string): string {
  const trimmed = dueDate.trim();
  if (!trimmed) {
    return "";
  }
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return trimmed;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const ASSIGNEE_ACCENTS: Exclude<ColumnAccent, "slate">[] = [
  "indigo",
  "teal",
  "amber",
];

export function getAssigneeAccent(
  name: string
): Exclude<ColumnAccent, "slate"> {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return ASSIGNEE_ACCENTS[hash % ASSIGNEE_ACCENTS.length];
}
