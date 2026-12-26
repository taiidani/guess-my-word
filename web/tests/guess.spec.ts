import { test, expect } from "@playwright/test";

const defaultToday = "website";
const defaultYesterday = "worst";
const hardToday = "gemshorn";
const hardYesterday = "gabbroid";

test.use({
  locale: "en-US",
});

test("guesses the default word", async ({ page }) => {
  await page.goto("/api/seed");
  await page.waitForLoadState("load");

  await page.goto("/");
  await expect(page).toHaveTitle(/Guess My Word/);

  const lWordEntry = page.locator("#guess-input input");
  const lGuessBefore = page.locator(".before");
  const lGuessAfter = page.locator(".after");

  await expect(lGuessBefore).toHaveText("No guesses before the word");
  await expect(lGuessAfter).toHaveText("No guesses after the word");

  // First guess
  await lWordEntry.fill("apple");
  await lWordEntry.press("Enter");
  await expect(lGuessBefore).toHaveText("apple");
  await expect(lGuessAfter).toHaveText("No guesses after the word");

  // Second guess
  await lWordEntry.fill("yam");
  await lWordEntry.press("Enter");
  await expect(lGuessBefore).toHaveText("apple");
  await expect(lGuessAfter).toHaveText("yam");

  // Third guess
  await lWordEntry.fill("ham");
  await lWordEntry.press("Enter");
  await expect(lGuessBefore).toHaveText("apple ham");
  await expect(lGuessAfter).toHaveText("yam");

  // Fourth guess
  await lWordEntry.fill("zoo");
  await lWordEntry.press("Enter");
  await expect(lGuessBefore).toHaveText("apple ham");
  await expect(lGuessAfter).toHaveText("yam zoo");

  // Correct guess
  await lWordEntry.fill(defaultToday);
  await lWordEntry.press("Enter");
  await expect(page.locator("#guess-result").first()).toContainText(
    'You guessed "' + defaultToday + '" correctly',
  );
  await expect(lGuessBefore).toHaveText("apple ham");
  await expect(lGuessAfter).toHaveText("yam zoo");
});

test("guesses the hard word", async ({ page }) => {
  await page.goto("/api/seed");
  await page.waitForLoadState("load");

  await page.goto("/mode/hard");
  await expect(page).toHaveTitle(/Guess My Word/);

  const lWordEntry = page.locator("#guess-input input");
  const lGuessBefore = page.locator(".before");
  const lGuessAfter = page.locator(".after");

  await expect(lGuessBefore).toHaveText("No guesses before the word");
  await expect(lGuessAfter).toHaveText("No guesses after the word");

  // First guess
  await lWordEntry.fill("apple");
  await lWordEntry.press("Enter");
  await expect(lGuessBefore).toHaveText("apple");
  await expect(lGuessAfter).toHaveText("No guesses after the word");

  // Second guess
  await lWordEntry.fill("tree");
  await lWordEntry.press("Enter");
  await page.waitForLoadState("load");
  await expect(lGuessBefore).toHaveText("apple");
  await expect(lGuessAfter).toHaveText("tree");

  // Third guess
  await lWordEntry.fill("cherry");
  await lWordEntry.press("Enter");
  await page.waitForLoadState("load");
  await expect(lGuessBefore).toHaveText("apple cherry");
  await expect(lGuessAfter).toHaveText("tree");

  // Fourth guess
  await lWordEntry.fill("trunk");
  await lWordEntry.press("Enter");
  await page.waitForLoadState("load");
  await expect(lGuessBefore).toHaveText("apple cherry");
  await expect(lGuessAfter).toHaveText("tree trunk");

  // Correct guess
  await lWordEntry.fill(hardToday);
  await lWordEntry.press("Enter");
  await expect(page.locator("#guess-result").first()).toContainText(
    'You guessed "' + hardToday + '" correctly',
  );
  await expect(lGuessBefore).toHaveText("apple cherry");
  await expect(lGuessAfter).toHaveText("tree trunk");
});

test("hides HTMX spinner and preserves input focus across valid and invalid guesses", async ({
  page,
}) => {
  await page.goto("/api/seed");
  await page.waitForLoadState("load");

  await page.goto("/");

  const lWordEntry = page.locator("#guess-input input");
  const lSpinner = page.locator("wa-spinner.htmx-indicator");
  const lInvalidHelper = page.locator("#invalid-helper");
  const lGuessBefore = page.locator(".before");
  const lGuessAfter = page.locator(".after");

  // Spinner is hidden initially
  await expect(lSpinner).toBeHidden();

  // Valid guess hides spinner and refocuses the input
  await lWordEntry.fill("apple");
  await lWordEntry.press("Enter");
  await expect(lGuessBefore).toHaveText("apple");
  await expect(lSpinner).toBeHidden();
  await expect(lWordEntry).toBeFocused();

  // Typing immediately without re-clicking submits the next guess
  await page.keyboard.type("yam");
  await page.keyboard.press("Enter");
  await expect(lGuessAfter).toHaveText("yam");
  await expect(lSpinner).toBeHidden();
  await expect(lWordEntry).toBeFocused();

  // Invalid guess displays error, hides spinner, and keeps input focused
  await page.keyboard.type("notawordxyz");
  await page.keyboard.press("Enter");
  await expect(lInvalidHelper).toBeVisible();
  await expect(lInvalidHelper).toContainText("valid Scrabble word");
  await expect(lSpinner).toBeHidden();
  await expect(lWordEntry).toBeFocused();

  // Typing clears the validation error
  await page.keyboard.press("Backspace");
  await expect(lInvalidHelper).toBeHidden();
});
