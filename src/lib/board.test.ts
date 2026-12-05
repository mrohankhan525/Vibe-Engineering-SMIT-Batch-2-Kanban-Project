import { describe, expect, it } from "vitest";
import {
  addCard,
  deleteCard,
  findColumnByCardId,
  getAssigneeAccent,
  getInitials,
  moveCard,
  renameColumn,
} from "./board";
import { INITIAL_COLUMNS } from "./initial-data";

describe("INITIAL_COLUMNS", () => {
  it("contains exactly five fixed columns with dummy cards", () => {
    expect(INITIAL_COLUMNS).toHaveLength(5);
    const totalCards = INITIAL_COLUMNS.reduce(
      (sum, column) => sum + column.cards.length,
      0
    );
    expect(totalCards).toBeGreaterThanOrEqual(5);

    for (const column of INITIAL_COLUMNS) {
      expect(column.title.trim().length).toBeGreaterThan(0);
      for (const card of column.cards) {
        expect(card.title.trim().length).toBeGreaterThan(0);
        expect(card.details.trim().length).toBeGreaterThan(0);
        expect(card.assignee.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe("renameColumn", () => {
  it("renames the target column and trims surrounding whitespace", () => {
    const updated = renameColumn(INITIAL_COLUMNS, "col-todo", "  Ready Next  ");
    expect(updated.find((c) => c.id === "col-todo")?.title).toBe("Ready Next");
    expect(updated.find((c) => c.id === "col-backlog")?.title).toBe("Backlog");
  });

  it("ignores empty or whitespace-only column names", () => {
    const updated = renameColumn(INITIAL_COLUMNS, "col-todo", "   ");
    expect(updated).toBe(INITIAL_COLUMNS);
  });

  it("keeps other columns unchanged when columnId is unknown", () => {
    const updated = renameColumn(INITIAL_COLUMNS, "col-missing", "Test");
    expect(updated).toEqual(INITIAL_COLUMNS);
  });
});

describe("addCard", () => {
  it("adds a new card with trimmed title, details, and assignee", () => {
    const updated = addCard(INITIAL_COLUMNS, "col-backlog", {
      title: "  Prepare release notes  ",
      details: "  Summarize Q4 milestones  ",
      assignee: "  Alex Morgan  ",
    });

    const backlog = updated.find((c) => c.id === "col-backlog");
    expect(backlog?.cards).toHaveLength(INITIAL_COLUMNS[0].cards.length + 1);
    const created = backlog?.cards[backlog.cards.length - 1];
    expect(created?.title).toBe("Prepare release notes");
    expect(created?.details).toBe("Summarize Q4 milestones");
    expect(created?.assignee).toBe("Alex Morgan");
    expect(created?.id).toMatch(/^card-/);
  });

  it("allows empty details when title and assignee are provided", () => {
    const updated = addCard(INITIAL_COLUMNS, "col-todo", {
      title: "Quick triage",
      details: "   ",
      assignee: "Priya Nair",
    });

    const todo = updated.find((c) => c.id === "col-todo");
    const created = todo?.cards[todo.cards.length - 1];
    expect(created?.title).toBe("Quick triage");
    expect(created?.details).toBe("");
    expect(created?.assignee).toBe("Priya Nair");
  });

  it("rejects creation when title or assignee is empty", () => {
    expect(
      addCard(INITIAL_COLUMNS, "col-todo", {
        title: "   ",
        details: "Some details",
        assignee: "Priya Nair",
      })
    ).toBe(INITIAL_COLUMNS);

    expect(
      addCard(INITIAL_COLUMNS, "col-todo", {
        title: "Valid title",
        details: "Some details",
        assignee: "  ",
      })
    ).toBe(INITIAL_COLUMNS);
  });
});

describe("deleteCard", () => {
  it("removes the specified card from its column", () => {
    const updated = deleteCard(INITIAL_COLUMNS, "col-backlog", "card-2");
    const backlog = updated.find((c) => c.id === "col-backlog");
    expect(backlog?.cards.map((c) => c.id)).toEqual(["card-1", "card-3"]);
  });

  it("leaves columns intact if cardId is not present", () => {
    const updated = deleteCard(INITIAL_COLUMNS, "col-backlog", "card-999");
    expect(updated[0].cards).toEqual(INITIAL_COLUMNS[0].cards);
  });
});

describe("moveCard", () => {
  it("reorders cards within the same column", () => {
    const movedDown = moveCard(INITIAL_COLUMNS, "card-1", "card-3");
    expect(movedDown[0].cards.map((c) => c.id)).toEqual([
      "card-2",
      "card-3",
      "card-1",
    ]);

    const movedUp = moveCard(movedDown, "card-1", "card-2");
    expect(movedUp[0].cards.map((c) => c.id)).toEqual([
      "card-1",
      "card-2",
      "card-3",
    ]);
  });

  it("moves a card across columns onto a target card", () => {
    const updated = moveCard(INITIAL_COLUMNS, "card-1", "card-5");
    expect(updated[0].cards.map((c) => c.id)).toEqual(["card-2", "card-3"]);
    expect(updated[1].cards.map((c) => c.id)).toEqual([
      "card-4",
      "card-1",
      "card-5",
    ]);
  });

  it("moves a card into a column container (including an empty column)", () => {
    const emptyTarget = deleteCard(
      deleteCard(INITIAL_COLUMNS, "col-done", "card-10"),
      "col-done",
      "card-11"
    );
    const updated = moveCard(emptyTarget, "card-1", "col-done");
    expect(updated[0].cards.map((c) => c.id)).toEqual(["card-2", "card-3"]);
    expect(updated[4].cards.map((c) => c.id)).toEqual(["card-1"]);
  });

  it("returns original array when activeCardId equals overId or is unknown", () => {
    expect(moveCard(INITIAL_COLUMNS, "card-1", "card-1")).toBe(INITIAL_COLUMNS);
    expect(moveCard(INITIAL_COLUMNS, "card-missing", "card-1")).toBe(
      INITIAL_COLUMNS
    );
    expect(moveCard(INITIAL_COLUMNS, "card-1", "unknown-over")).toBe(
      INITIAL_COLUMNS
    );
  });
});

describe("helpers", () => {
  it("finds a card location accurately", () => {
    const loc = findColumnByCardId(INITIAL_COLUMNS, "card-7");
    expect(loc?.column.id).toBe("col-progress");
    expect(loc?.columnIndex).toBe(2);
    expect(loc?.cardIndex).toBe(1);
    expect(findColumnByCardId(INITIAL_COLUMNS, "nope")).toBeNull();
  });

  it("computes initials for single and multi-word names", () => {
    expect(getInitials("Elena Vance")).toBe("EV");
    expect(getInitials("Marcus")).toBe("MA");
    expect(getInitials("  ")).toBe("?");
  });

  it("maps assignee names deterministically to contrast accents", () => {
    const accent = getAssigneeAccent("Elena Vance");
    expect(["indigo", "teal", "amber"]).toContain(accent);
    expect(getAssigneeAccent("Elena Vance")).toBe(accent);
  });
});
