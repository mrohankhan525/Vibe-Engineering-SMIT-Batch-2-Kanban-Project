import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { KanbanBoard } from "./KanbanBoard";
import { INITIAL_COLUMNS } from "@/lib/initial-data";

describe("KanbanBoard", () => {
  it("renders the five fixed columns with initial dummy cards and assignees", () => {
    render(<KanbanBoard />);

    expect(screen.getByText("Cadence")).toBeInTheDocument();
    for (const column of INITIAL_COLUMNS) {
      expect(screen.getByTestId(`column-${column.id}`)).toBeInTheDocument();
      expect(screen.getByText(column.title)).toBeInTheDocument();
      for (const card of column.cards) {
        expect(screen.getByText(card.title)).toBeInTheDocument();
      }
    }

    expect(screen.getByTestId("total-card-count")).toHaveTextContent(
      "11 cards"
    );
  });

  it("allows renaming a column and cancelling with Escape", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const titleButton = screen.getByRole("button", {
      name: /Column title Backlog, click to rename/i,
    });
    await user.click(titleButton);

    const input = screen.getByRole("textbox", {
      name: /Rename Backlog column/i,
    });
    await user.clear(input);
    await user.type(input, "Intake{Enter}");

    expect(screen.getByText("Intake")).toBeInTheDocument();
    expect(screen.queryByText("Backlog")).not.toBeInTheDocument();

    // Test Escape reverts edit
    await user.click(
      screen.getByRole("button", {
        name: /Column title Intake, click to rename/i,
      })
    );
    const editAgain = screen.getByRole("textbox", {
      name: /Rename Intake column/i,
    });
    await user.clear(editAgain);
    await user.type(editAgain, "Temporary{Escape}");

    expect(screen.getByText("Intake")).toBeInTheDocument();
    expect(screen.queryByText("Temporary")).not.toBeInTheDocument();
  });

  it("validates and adds a new card with title, details, and responsible person", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(
      screen.getByRole("button", { name: /Add card to To Do/i })
    );

    const dialog = screen.getByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: /Create card/i })
    );
    expect(within(dialog).getByRole("alert")).toBeInTheDocument();

    await user.type(
      within(dialog).getByLabelText(/Title/i),
      "Write deployment guide"
    );
    await user.type(
      within(dialog).getByLabelText(/Details/i),
      "Document zero-downtime rollout steps"
    );
    await user.type(
      within(dialog).getByLabelText(/Responsible Person/i),
      "Nadia Patel"
    );
    await user.click(
      within(dialog).getByRole("button", { name: /Create card/i })
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const todoCol = screen.getByTestId("column-col-todo");
    expect(
      within(todoCol).getByText("Write deployment guide")
    ).toBeInTheDocument();
    expect(
      within(todoCol).getByText("Document zero-downtime rollout steps")
    ).toBeInTheDocument();
    expect(within(todoCol).getByText("Nadia Patel")).toBeInTheDocument();
    expect(screen.getByTestId("total-card-count")).toHaveTextContent(
      "12 cards"
    );
  });

  it("deletes a card from its column", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    expect(
      screen.getByText("Audit SSO token refresh window")
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: /Delete Audit SSO token refresh window/i,
      })
    );

    expect(
      screen.queryByText("Audit SSO token refresh window")
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("count-col-backlog")).toHaveTextContent("2");
    expect(screen.getByTestId("total-card-count")).toHaveTextContent(
      "10 cards"
    );
  });

  it("toggles between Day and Night modes", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const root = screen.getByTestId("kanban-app");
    expect(root).toHaveAttribute("data-theme", "light");
    expect(root).not.toHaveClass("dark");

    await user.click(screen.getByRole("button", { name: "Night" }));
    expect(root).toHaveAttribute("data-theme", "dark");
    expect(root).toHaveClass("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    await user.click(screen.getByRole("button", { name: "Day" }));
    expect(root).toHaveAttribute("data-theme", "light");
    expect(root).not.toHaveClass("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
