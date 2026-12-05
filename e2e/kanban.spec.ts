import { expect, test, type Locator, type Page } from "@playwright/test";

async function dragCardToTarget(
  page: Page,
  card: Locator,
  target: Locator
): Promise<void> {
  const cardBox = await card.boundingBox();
  const targetBox = await target.boundingBox();
  if (!cardBox || !targetBox) {
    throw new Error("Could not resolve bounding boxes for drag and drop");
  }

  const startX = cardBox.x + cardBox.width / 2;
  const startY = cardBox.y + cardBox.height / 2;
  const endX = targetBox.x + targetBox.width / 2;
  const endY = targetBox.y + Math.min(targetBox.height / 2, 120);

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 12, startY + 12, { steps: 4 });
  await page.mouse.move(endX, endY, { steps: 18 });
  await page.waitForTimeout(100);
  await page.mouse.up();
}

test.describe("Cadence Kanban Board", () => {
  test("loads with dummy data, five side-by-side columns, priorities, dates, and no runtime errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await expect(page).toHaveTitle(/Cadence/i);
    await expect(page.getByRole("heading", { name: "Cadence" })).toBeVisible();
    await expect(page.getByTestId("total-card-count")).toHaveText("11 cards");

    const columnIds = [
      "col-backlog",
      "col-todo",
      "col-progress",
      "col-review",
      "col-done",
    ];
    const topPositions: number[] = [];
    for (const id of columnIds) {
      const col = page.getByTestId(`column-${id}`);
      await expect(col).toBeVisible();
      const box = await col.boundingBox();
      expect(box).not.toBeNull();
      topPositions.push(Math.round(box!.y));
    }

    expect(new Set(topPositions).size).toBe(1);

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    await expect(
      page.getByText("Audit SSO token refresh window")
    ).toBeVisible();
    await expect(
      page.getByTestId("card-card-1").getByText("Elena Vance")
    ).toBeVisible();
    await expect(page.getByText("Dec 18")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("renames columns inline and reverts on Escape or empty input", async ({
    page,
  }) => {
    await page.goto("/");

    await page
      .getByRole("button", { name: /Column title Backlog, click to rename/i })
      .click();
    const backlogInput = page.getByRole("textbox", {
      name: /Rename Backlog column/i,
    });
    await backlogInput.fill("Triage");
    await backlogInput.press("Enter");

    await expect(page.getByRole("heading", { name: "Triage" })).toBeVisible();

    await page
      .getByRole("button", { name: /Column title To Do, click to rename/i })
      .click();
    const todoInput = page.getByRole("textbox", {
      name: /Rename To Do column/i,
    });
    await todoInput.fill("Abandoned");
    await todoInput.press("Escape");

    await expect(page.getByRole("heading", { name: "To Do" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Abandoned" })
    ).not.toBeVisible();

    await page
      .getByRole("button", { name: /Column title Triage, click to rename/i })
      .click();
    const triageInput = page.getByRole("textbox", {
      name: /Rename Triage column/i,
    });
    await triageInput.fill("   ");
    await triageInput.blur();
    await expect(page.getByRole("heading", { name: "Triage" })).toBeVisible();
  });

  test("creates, edits, validates, and deletes cards with priority and due date", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await page.getByRole("button", { name: /Add card to To Do/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: /Create card/i }).click();
    await expect(dialog.getByRole("alert")).toBeVisible();

    await dialog.getByLabel(/Title/i).fill("Ship webhook retries");
    await dialog
      .getByLabel(/Details/i)
      .fill("Add exponential backoff for failed webhook deliveries.");
    await dialog.getByLabel(/Responsible Person/i).fill("Nadia Patel");
    await dialog.getByLabel(/Due Date/i).fill("2026-12-27");
    await dialog.getByRole("radio", { name: "High" }).click();
    await dialog.getByRole("button", { name: /Create card/i }).click();

    await expect(dialog).not.toBeVisible();
    const todoCol = page.getByTestId("column-col-todo");
    await expect(todoCol.getByText("Ship webhook retries")).toBeVisible();
    await expect(todoCol.getByText("Nadia Patel")).toBeVisible();
    await expect(todoCol.getByText("Dec 27")).toBeVisible();
    await expect(todoCol.getByText("High")).toHaveCount(2);
    await expect(page.getByTestId("count-col-todo")).toHaveText("3");
    await expect(page.getByTestId("total-card-count")).toHaveText("12 cards");

    // Edit the created card
    await page
      .getByRole("button", { name: /Edit Ship webhook retries/i })
      .click();
    const editDialog = page.getByRole("dialog");
    await expect(editDialog).toBeVisible();
    await editDialog.getByLabel(/Title/i).fill("Ship webhook backoff");
    await editDialog.getByLabel(/Due Date/i).fill("2026-12-29");
    await editDialog.getByRole("radio", { name: "Low" }).click();
    await editDialog.getByRole("button", { name: /Save changes/i }).click();

    await expect(todoCol.getByText("Ship webhook backoff")).toBeVisible();
    await expect(todoCol.getByText("Dec 29")).toBeVisible();
    await expect(
      todoCol.getByText("Ship webhook retries")
    ).not.toBeVisible();

    // Delete the edited card
    await page
      .getByRole("button", { name: /Delete Ship webhook backoff/i })
      .click();
    await expect(todoCol.getByText("Ship webhook backoff")).not.toBeVisible();
    await expect(page.getByTestId("count-col-todo")).toHaveText("2");
    await expect(page.getByTestId("total-card-count")).toHaveText("11 cards");

    // Escape closes modal without creating a card
    await page.getByRole("button", { name: /Add card to Backlog/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.getByTestId("total-card-count")).toHaveText("11 cards");
  });

  test("searches cards and filters by responsible person", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const searchInput = page.getByRole("searchbox", { name: /Search cards/i });
    await searchInput.fill("webhook");

    await expect(
      page.getByText("Implement webhook signature check")
    ).toBeVisible();
    await expect(
      page.getByText("Audit SSO token refresh window")
    ).not.toBeVisible();
    await expect(page.getByTestId("total-card-count")).toHaveText(
      "1 of 11 cards"
    );
    await expect(page.getByTestId("count-col-backlog")).toHaveText("0/3");
    await expect(page.getByTestId("count-col-todo")).toHaveText("1/2");

    await page.getByRole("button", { name: /Clear search/i }).click();
    await expect(page.getByTestId("total-card-count")).toHaveText("11 cards");

    await page
      .getByRole("combobox", { name: /Filter by responsible person/i })
      .selectOption("Sofia Reyes");

    await expect(page.getByTestId("total-card-count")).toHaveText(
      "3 of 11 cards"
    );
    await expect(
      page.getByText("Design keyboard shortcut cheat sheet")
    ).toBeVisible();
    await expect(
      page.getByText("Audit SSO token refresh window")
    ).not.toBeVisible();

    await page.getByRole("button", { name: /Reset/i }).click();
    await expect(page.getByTestId("total-card-count")).toHaveText("11 cards");
    await expect(
      page.getByText("Audit SSO token refresh window")
    ).toBeVisible();
  });

  test("drags cards across columns, into empty columns, and reorders within a column", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await page
      .getByRole("button", { name: /Delete Establish release checklist/i })
      .click();
    await page
      .getByRole("button", { name: /Delete Upgrade design token contrast/i })
      .click();

    const doneCol = page.getByTestId("column-col-done");
    await expect(doneCol.getByText("Drop a card here")).toBeVisible();
    await expect(page.getByTestId("count-col-done")).toHaveText("0");

    const card1 = page.getByTestId("card-card-1");
    const doneDropzone = page.getByTestId("dropzone-col-done");
    await dragCardToTarget(page, card1, doneDropzone);

    await expect(
      doneCol.getByText("Audit SSO token refresh window")
    ).toBeVisible();
    await expect(page.getByTestId("count-col-backlog")).toHaveText("2");
    await expect(page.getByTestId("count-col-done")).toHaveText("1");

    const card2 = page.getByTestId("card-card-2");
    const card4 = page.getByTestId("card-card-4");
    await dragCardToTarget(page, card2, card4);

    const todoCol = page.getByTestId("column-col-todo");
    await expect(
      todoCol.getByText("Define telemetry schema v2")
    ).toBeVisible();
    await expect(page.getByTestId("count-col-backlog")).toHaveText("1");
    await expect(page.getByTestId("count-col-todo")).toHaveText("3");

    const todoCardsBefore = await todoCol
      .locator("article")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-testid")));
    expect(todoCardsBefore).toHaveLength(3);

    const lastCardId = todoCardsBefore[2]!.replace(/^card-/, "");
    const firstCardId = todoCardsBefore[0]!.replace(/^card-/, "");
    await dragCardToTarget(
      page,
      page.getByTestId(`card-${lastCardId}`),
      page.getByTestId(`card-${firstCardId}`)
    );

    const todoCardsAfter = await todoCol
      .locator("article")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-testid")));
    expect(todoCardsAfter[0]).toBe(`card-${lastCardId}`);
  });

  test("switches cleanly between Day and Night modes and resets state on reload", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const app = page.getByTestId("kanban-app");
    await expect(app).toHaveAttribute("data-theme", "light");

    const dayBg = await app.evaluate(
      (el) => getComputedStyle(el).backgroundColor
    );

    await page.getByRole("button", { name: "Night", exact: true }).click();
    await expect(app).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("html")).toHaveClass(/dark/);

    const nightBg = await app.evaluate(
      (el) => getComputedStyle(el).backgroundColor
    );
    expect(nightBg).not.toBe(dayBg);

    await page.getByRole("button", { name: "Day", exact: true }).click();
    await expect(app).toHaveAttribute("data-theme", "light");

    await page
      .getByRole("button", { name: /Delete Audit SSO token refresh window/i })
      .click();
    await expect(page.getByTestId("total-card-count")).toHaveText("10 cards");

    await page.reload();
    await expect(page.getByTestId("total-card-count")).toHaveText("11 cards");
    await expect(
      page.getByText("Audit SSO token refresh window")
    ).toBeVisible();
  });
});
