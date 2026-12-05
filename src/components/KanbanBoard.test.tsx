import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { KanbanBoard } from "./KanbanBoard";
import { INITIAL_COLUMNS } from "@/lib/initial-data";

describe("KanbanBoard", () => {
  it("renders the five fixed columns with initial dummy cards, priorities, dates, and assignees", () => {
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
    expect(screen.getByText("Dec 18")).toBeInTheDocument();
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

  it("creates a new card with priority and due date, and edits an existing card", async () => {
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
    await user.type(within(dialog).getByLabelText(/Due Date/i), "2026-12-25");
    await user.click(within(dialog).getByRole("radio", { name: "High" }));
    await user.click(
      within(dialog).getByRole("button", { name: /Create card/i })
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const todoCol = screen.getByTestId("column-col-todo");
    expect(
      within(todoCol).getByText("Write deployment guide")
    ).toBeInTheDocument();
    expect(within(todoCol).getByText("Nadia Patel")).toBeInTheDocument();
    expect(within(todoCol).getByText("Dec 25")).toBeInTheDocument();
    expect(screen.getByTestId("total-card-count")).toHaveTextContent(
      "12 cards"
    );

    // Edit the newly created card
    await user.click(
      screen.getByRole("button", { name: /Edit Write deployment guide/i })
    );
    const editDialog = screen.getByRole("dialog");
    const titleField = within(editDialog).getByLabelText(/Title/i);
    await user.clear(titleField);
    await user.type(titleField, "Publish deployment runbook");
    await user.click(within(editDialog).getByRole("radio", { name: "Low" }));
    await user.click(
      within(editDialog).getByRole("button", { name: /Save changes/i })
    );

    expect(
      within(todoCol).getByText("Publish deployment runbook")
    ).toBeInTheDocument();
    expect(
      within(todoCol).queryByText("Write deployment guide")
    ).not.toBeInTheDocument();
  });

  it("filters cards by search query and responsible person, then resets", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const searchInput = screen.getByRole("searchbox", {
      name: /Search cards/i,
    });
    await user.type(searchInput, "SSO");

    expect(
      screen.getByText("Audit SSO token refresh window")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Define telemetry schema v2")
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("total-card-count")).toHaveTextContent(
      "1 of 11 cards"
    );

    await user.click(screen.getByRole("button", { name: /Reset/i }));
    expect(
      screen.getByText("Define telemetry schema v2")
    ).toBeInTheDocument();

    const ownerSelect = screen.getByRole("combobox", {
      name: /Filter by responsible person/i,
    });
    await user.selectOptions(ownerSelect, "Elena Vance");

    expect(
      screen.getByText("Audit SSO token refresh window")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Accessibility pass on modal focus")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Define telemetry schema v2")
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("total-card-count")).toHaveTextContent(
      "2 of 11 cards"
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
