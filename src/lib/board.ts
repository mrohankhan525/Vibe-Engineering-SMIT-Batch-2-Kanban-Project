export type ColumnAccent = "slate" | "indigo" | "amber" | "teal";

export interface Card {
  id: string;
  title: string;
  details: string;
  assignee: string;
}

export interface Column {
  id: string;
  title: string;
  accent: ColumnAccent;
  cards: Card[];
}

export interface NewCardInput {
  title: string;
  details: string;
  assignee: string;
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
  input: NewCardInput
): Column[] {
  const title = input.title.trim();
  const details = input.details.trim();
  const assignee = input.assignee.trim();

  if (!title || !assignee) {
    return columns;
  }

  const newCard: Card = {
    id: `card-${crypto.randomUUID()}`,
    title,
    details,
    assignee,
  };

  return columns.map((column) =>
    column.id === columnId
      ? { ...column, cards: [...column.cards, newCard] }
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

  // Reorder within the same column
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

  // Move across columns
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
