import { test, expect, type Page } from "@playwright/test";
import { teacherText } from "../src/content/teacherLocale";
import type { ContentLanguage } from "../src/content/validation";

const samples: Record<ContentLanguage, string> = {
  sv: "ÄPPLE",
  en: "APPLE",
  sr: "ЈАБУКА",
  de: "ÄPFEL",
  es: "ÁRBOL",
  fr: "ŒUF",
  "zh-Hans": "苹果",
  ja: "ねこ",
  ko: "사과",
};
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
for (const lang of Object.keys(samples) as ContentLanguage[]) {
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
      await pupil.goto(link);
      await expect(
        pupil.getByText("Teacher clue " + lang, { exact: true }),
      ).toBeVisible();
      await expect(
        pupil.getByText("📚 Class " + lang, { exact: true }).first(),
      ).toBeVisible();
      for (const c of new Set(samples[lang])) await guess(pupil, c);
      await expect(pupil.getByRole("heading", { level: 2 })).toBeVisible();
      await expect(
        pupil.getByText(samples[lang], { exact: true }).first(),
      ).toBeVisible();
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
  await expect(
    page.getByLabel("Ledtråd", { exact: true }).first(),
  ).not.toHaveValue("");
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
