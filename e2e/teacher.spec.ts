import { test, expect, type Page } from "@playwright/test";
import { teacherText } from "../src/content/teacherLocale";
import { encodeWordlist, type Wordlist } from "../src/utils/teacherWordlists";
import type { ContentLanguage } from "../src/content/validation";

const samples = {
  sv: "ÄPPLE",
  en: "APPLE",
  sr: "ЈАБУКА",
  de: "ÄPFEL",
  es: "ÁRBOL",
  fr: "ŒUF",
  "zh-Hans": "苹果",
  ja: "ねこ",
  ko: "사과",
} satisfies Partial<Record<ContentLanguage, string>>;
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("blomkampen.audioIntroSeen", "1"),
  );
});
async function guess(page: Page, letter: string) {
  const keyboard = page.getByTestId("character-input");
  const nav = keyboard.getByTestId("character-pages");
  if (await nav.count()) {
    const prev = nav.getByRole("button").first(),
      next = nav.getByRole("button").last();
    while (await prev.isEnabled()) await prev.click();
    while (
      !(await keyboard
        .getByRole("button", { name: letter, exact: true })
        .count()) &&
      (await next.isEnabled())
    )
      await next.click();
  }
  await page.getByRole("button", { name: letter, exact: true }).click();
}
for (const lang of Object.keys(samples) as (keyof typeof samples)[]) {
  test(
    "teacher creates, reloads and shares a playable snapshot: " + lang,
    async ({ page, context }) => {
      const t = (key: Parameters<typeof teacherText>[1]) =>
        teacherText(lang, key);
      await page.goto("/larare?lang=" + lang);
      await expect(
        page.getByRole("heading", { name: t("title"), exact: true }),
      ).toBeVisible();
      await page.getByRole("button", { name: t("new"), exact: true }).click();
      await page.getByLabel(t("name"), { exact: true }).fill("Class " + lang);
      await page
        .getByLabel(t("paste"), { exact: true })
        .fill(samples[lang] + " = Teacher clue " + lang);
      await page
        .getByRole("button", { name: t("import"), exact: true })
        .click();
      await page.getByRole("button", { name: t("save"), exact: true }).click();
      await page.reload();
      await expect(
        page.getByText("Class " + lang, { exact: true }),
      ).toBeVisible();
      await page.getByRole("button", { name: t("share"), exact: true }).click();
      await expect(
        page.getByRole("img", { name: t("qr"), exact: true }),
      ).toBeVisible();
      const link = await page.getByRole("textbox").inputValue();
      expect(link).toContain("#lista=");
      expect(link).not.toContain("?lista=");
      expect(
        await page
          .locator("body")
          .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
      ).toBe(true);
      if (lang === "sv")
        await page.screenshot({
          path: "test-results/teacher-qr.png",
          fullPage: true,
        });
      // An anonymous pupil in a separate browser context does not need the teacher's storage.
      const pupilContext = await context.browser()!.newContext();
      const pupil = await pupilContext.newPage();
      await pupil.addInitScript(() =>
        localStorage.setItem("blomkampen.audioIntroSeen", "1"),
      );
      await pupil.goto(link, { waitUntil: "domcontentloaded" });
      const clue = pupil.locator(".game-hint-card p");
      await expect(clue).toContainText("📚 Class " + lang);
      await expect(clue).toContainText("Teacher clue " + lang);
      for (const c of new Set(samples[lang])) await guess(pupil, c);
      const result = pupil.getByRole("dialog");
      await expect(result.getByRole("heading", { level: 2 })).toBeVisible();
      await expect(result.getByText(samples[lang], { exact: true })).toBeVisible();
      await pupilContext.close();
    },
  );
}
test("mobile teacher editor fits and invalid pupil links stay out of the normal word bank", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/larare?lang=sv");
  await page
    .getByRole("button", { name: "Skapa ordlista", exact: true })
    .click();
  await page
    .getByLabel("Ordlistans namn", { exact: true })
    .fill("Veckans glosor");
  await page
    .getByLabel("Klistra in glosor", { exact: true })
    .fill("KATT\nHUND");
  await page
    .getByRole("button", { name: "Lägg in glosorna", exact: true })
    .click();
  const clues = page.getByRole("textbox", { name: "Lätta ledtrådar", exact: true });
  await expect(clues).toHaveCount(2);
  await expect(clues.nth(0)).toHaveValue("Ett husdjur som jamar.");
  await expect(clues.nth(1)).toHaveValue("Ett husdjur som skäller.");
  expect(
    await page
      .locator("body")
      .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/teacher-mobile.png",
    fullPage: true,
  });
  await page.goto("/spela?lang=sv#lista=broken");
  await expect(page.getByRole("status")).toHaveText(
    teacherText("sv", "invalid"),
  );
  await expect(
    page.getByRole("button", { name: "A", exact: true }),
  ).toHaveCount(0);
});

test("teacher game keeps assigned levels and confirms before leaving the QR exercise", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const list: Wordlist = {
    id: "teacher-lock",
    name: "Veckans ord",
    lang: "sv",
    hintLang: "sv",
    maxWrongGuesses: 4,
    hintDifficulty: "hard",
    createdAt: 1,
    words: [
      { word: "KATT", hint: "Ett husdjur med päls.", vagueHint: "Djur som ofta spinner.", difficulty: "easy" },
      { word: "HUND", hint: "Ett husdjur som skäller.", vagueHint: "Djur som gärna går i koppel.", difficulty: "hard" },
    ],
  };
  await page.addInitScript(() => { Math.random = () => 0; });
  const sharedUrl = "/spela?lang=sv#lista=" + encodeWordlist(list);
  await page.goto(sharedUrl, { waitUntil: "domcontentloaded" });
  const clue = page.locator(".game-hint-card p");
  const settings = page.getByRole("button", { name: "Spelinställningar", exact: true });
  const locked = page.getByRole("status", { name: "Låst av läraren" });
  const leave = page.getByRole("button", { name: "Tillbaka till huvudspelet", exact: true });
  await expect(clue).toContainText("Djur som ofta spinner.");
  await expect(leave).toBeHidden();
  await settings.click();
  await expect(locked).toBeVisible();
  await expect(locked).toContainText("Vaga");
  await expect(locked).toContainText("4 felgissningar tillåtna");
  await expect(page.getByRole("button", { name: /Ändra svårighetsgrad/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Tydliga", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Vaga", exact: true })).toHaveCount(0);
  const cancel = page.waitForEvent("dialog").then(async dialog => {
    expect(dialog.message()).toContain("QR-koden");
    await dialog.dismiss();
  });
  await Promise.all([cancel, leave.click()]);
  await expect(page).toHaveURL(sharedUrl);
  if (await locked.isVisible()) await settings.click();

  await page.getByRole("button", { name: "Nytt ord", exact: true }).click();
  await expect(clue).toContainText("Djur som gärna går i koppel.");
  for (const letter of "HUND") await guess(page, letter);
  const result = page.getByRole("dialog");
  await expect(result.getByText("HUND", { exact: true })).toBeVisible();
  await result.getByRole("button", { name: "Nästa", exact: true }).click();
  if (!(await locked.isVisible())) await settings.click();
  await expect(locked).toContainText("Vaga");
  const accept = page.waitForEvent("dialog").then(dialog => dialog.accept());
  await Promise.all([accept, leave.click()]);
  await expect(page).toHaveURL("/?lang=sv");
  await page.locator('[data-start-game="word"]').click();
  await expect(page.locator('[data-game-mode="word"]')).toBeVisible();
  await settings.click();
  await expect(page.locator("[data-game-settings-overlay] .difficulty-settings-trigger")).toBeVisible();
});
