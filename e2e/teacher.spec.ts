import { test, expect, type Page } from "@playwright/test";
import { teacherText } from "../src/content/teacherLocale";
import { encodeWordlist, type Wordlist } from "../src/utils/teacherWordlists";
import type { ContentLanguage } from "../src/content/validation";
import { openSettings, shownClue } from "./helpers/game";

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
      await page.locator(".teacher-card .teacher-row button").nth(1).click();
      await page
        .getByLabel(t("paste"), { exact: true })
        .fill(samples[lang] + " = Teacher clue " + lang);
      await page
        .getByRole("button", { name: t("import"), exact: true })
        .click();
      // The list is saved when the teacher goes on to the rules.
      await page.getByTestId("teacher-next").click();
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
        pupil.getByText(shownClue("Teacher clue " + lang, lang), { exact: true }),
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
  await page.getByRole("button", { name: "Klistra in en lista" }).click();
  await page
    .getByLabel("Klistra in glosor", { exact: true })
    .fill("KATT\nHUND");
  await page
    .getByRole("button", { name: "Lägg in glosorna", exact: true })
    .click();
  await expect(page.getByRole("radiogroup").first().getByRole("radio", { name: "Lätt" })).toBeChecked();
  await expect(page.locator(".teacher-clue p").first()).not.toBeEmpty();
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

test("teacher game locks word/clue difficulty and moves the return icon above keyboard", async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  // A mixed-level list must include BOTH selected words without pupil-side filtering.
  const list:Wordlist={
    id:"teacher-lock",name:"Veckans ord",lang:"sv",hintLang:"sv",
    maxWrongGuesses:4,hintDifficulty:"hard",createdAt:1,
    words:[
      {word:"KATT",hint:"Ett husdjur med päls.",vagueHint:"Djur som ofta spinner.",difficulty:"easy"},
      {word:"HUND",hint:"Ett husdjur som skäller.",vagueHint:"Djur som gärna går i koppel.",difficulty:"hard"},
    ],
  };
  await page.addInitScript(()=>{Math.random=()=>0;sessionStorage.setItem("blomkampen.startChoice.v1","word");});
  await page.goto("/spela?lang=sv#lista="+encodeWordlist(list));
  const locked=page.getByTestId("teacher-locked-difficulty");
  await openSettings(page);
  await expect(locked).toBeVisible();
  await expect(locked).toContainText("Låst av läraren");
  await expect(locked).toContainText("Vaga");
  await expect(locked).toContainText("4 felgissningar tillåtna");
  await expect(page.getByText("Djur som ofta spinner.",{exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:/Ändra svårighetsgrad/})).toHaveCount(0);
  await expect(page.getByRole("button",{name:"Tydliga",exact:true})).toHaveCount(0);
  await expect(page.getByRole("button",{name:"Vaga",exact:true})).toHaveCount(0);
  const back=page.locator("[data-game-settings-overlay]").getByText("Tillbaka till huvudspelet",{exact:true});
  await expect(back).toBeVisible();
  const box=await back.boundingBox(),lockedBox=await locked.boundingBox();
  expect(box).toBeTruthy();expect(lockedBox).toBeTruthy();
  expect(box!.y+box!.height).toBeLessThanOrEqual(lockedBox!.y);
  const keyA=page.getByRole("button",{name:"A",exact:true});
  await expect(keyA).toBeVisible();
  const keyBox=await keyA.boundingBox();
  expect(keyBox).toBeTruthy();
  expect(box!.y+box!.height).toBeLessThan(keyBox!.y);
  await page.getByRole("button",{name:"Spelinställningar",exact:true}).click();
  await expect(locked).toBeHidden();
  // Teacher-assigned hard words remain reachable through New word.
  await page.getByRole("button",{name:/Nytt ord/}).click();
  await expect(page.getByText("Djur som gärna går i koppel.",{exact:true})).toBeVisible();
  await openSettings(page);
  await expect(locked).toContainText("Vaga");
  // Leaving a shared exercise asks first; confirm it.
  await back.click();
  await page.getByRole("button",{name:"Lämna",exact:true}).click();
  await expect(page).toHaveURL(/lang=sv$/);
  await openSettings(page);
  await expect(page.getByRole("button",{name:/Ändra svårighetsgrad/})).toBeVisible();
});

test("a pupil who may change switches between clear and vague clues, and only when every word has both", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { Math.random = () => 0; sessionStorage.setItem("blomkampen.startChoice.v1", "word"); });
  const list: Wordlist = {
    id: "pupil-change", name: "Veckans ord", lang: "sv", hintLang: "sv", hintDifficulty: "easy",
    allowDifficultyChange: true, mistakeSettingsLocked: false, createdAt: 1,
    words: [{ word: "KATT", hint: "Ett husdjur med päls.", vagueHint: "Djur som ofta spinner.", difficulty: "easy" }],
  };
  const panel = async () => {
    await openSettings(page);
    await page.getByRole("button", { name: /Ändra svårighetsgrad/ }).click();
  };
  await page.goto("/spela?lang=sv#lista=" + encodeWordlist(list));
  await expect(page.getByText("Ett husdjur med päls.", { exact: true })).toBeVisible();
  await panel();
  const vague = page.getByRole("button", { name: "Vaga", exact: true });
  await vague.click();
  await expect(vague).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "test-results/pupil-vague.png" });
  await page.getByRole("button", { name: "Spela", exact: true }).click();
  await expect(page.getByText("Djur som ofta spinner.", { exact: true })).toBeVisible();

  list.words.push({ word: "SOL", hint: "Lyser på dagen.", difficulty: "easy" });
  await page.goto("about:blank");
  await page.goto("/spela?lang=sv#lista=" + encodeWordlist(list));
  await panel();
  await expect(page.getByText("Visa ledtråd", { exact: true })).toBeVisible();
  await expect(vague).toHaveCount(0);
  await page.screenshot({ path: "test-results/pupil-one-clue.png" });
});
