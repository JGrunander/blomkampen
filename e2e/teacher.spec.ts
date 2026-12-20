import { test, expect, type Page } from "@playwright/test";
import { teacherText } from "../src/content/teacherLocale";
import { encodeWordlist, type Wordlist } from "../src/utils/teacherWordlists";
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
  await page.addInitScript(()=>{Math.random=()=>0;});
  await page.goto("/spela?lang=sv#lista="+encodeWordlist(list));
  const locked=page.getByTestId("teacher-locked-difficulty");
  await expect(locked).toBeVisible();
  await expect(locked).toContainText("Låst av läraren");
  await expect(locked).toContainText("Vaga");
  await expect(locked).toContainText("4 felgissningar tillåtna");
  await expect(page.getByText("Djur som ofta spinner.",{exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:/Ändra svårighetsgrad/})).toHaveCount(0);
  await expect(page.getByRole("button",{name:"Tydliga",exact:true})).toHaveCount(0);
  await expect(page.getByRole("button",{name:"Vaga",exact:true})).toHaveCount(0);
  const back=page.getByRole("link",{name:"Tillbaka till huvudspelet"});
  await expect(back.getByText("Tillbaka till huvudspelet",{exact:true})).toBeVisible();
  await expect(back).toBeVisible();
  const box=await back.boundingBox(),lockedBox=await locked.boundingBox();
  expect(box).toBeTruthy();expect(lockedBox).toBeTruthy();
  expect(box!.x+box!.width).toBeLessThanOrEqual(lockedBox!.x);
  const keyA=page.getByRole("button",{name:"A",exact:true});
  await expect(keyA).toBeVisible();
  const keyBox=await keyA.boundingBox();
  expect(keyBox).toBeTruthy();
  expect(box!.y+box!.height).toBeLessThan(keyBox!.y);
  // Teacher-assigned hard words remain reachable through New word.
  await page.getByRole("button",{name:/Nytt ord/}).click();
  await expect(locked).toContainText("Svåra ord");
  await expect(page.getByText("Djur som gärna går i koppel.",{exact:true})).toBeVisible();
  await expect(locked).toContainText("Vaga");
  await back.click();
  await expect(page).toHaveURL(/lang=sv$/);
  await expect(page.getByRole("button",{name:/Ändra svårighetsgrad/})).toBeVisible();
});

// #762: cover the actual teacher workflow, not only the initial screen.
for (const viewport of [
  {width:1920,height:1080}, {width:1366,height:768},
  {width:1024,height:768}, {width:768,height:1024},
  {width:1180,height:820}, {width:820,height:1180},
  {width:390,height:844}, {width:844,height:390}, {width:320,height:568},
]) {
  test("teacher responsive workspace and QR dialog " + viewport.width + "x" + viewport.height, async ({page}) => {
    await page.setViewportSize(viewport);
    const t = (key: Parameters<typeof teacherText>[1]) => teacherText("sv",key);
    const noOverflow = async () => {
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    };
    const name = "En mycket lång ordlista för klassens gemensamma språklektion och lästräning";
    await page.goto("/larare?lang=sv");
    const workspace = page.locator("[data-teacher-workspace]");
    await expect(workspace).toBeVisible();
    await noOverflow();
    await page.getByRole("button",{name:t("new"),exact:true}).click();
    await page.getByLabel(t("name"),{exact:true}).fill(name);
    await page.getByLabel(t("paste"),{exact:true}).fill("KATT = Ett djur som jamar");
    await page.getByRole("button",{name:t("import"),exact:true}).click();
    await noOverflow();
    await page.getByRole("button",{name:t("save"),exact:true}).click();
    await page.reload();
    await expect(page.getByText(name,{exact:true})).toBeVisible();
    await noOverflow();
    await page.getByRole("button",{name:t("edit"),exact:true}).click();
    await expect(page.getByLabel(t("name"),{exact:true})).toHaveValue(name);
    const revisedName = name + " – redigerad";
    await page.getByLabel(t("name"),{exact:true}).fill(revisedName);
    await page.getByRole("button",{name:t("save"),exact:true}).click();
    await page.reload();
    await expect(page.getByText(revisedName,{exact:true})).toBeVisible();
    await noOverflow();
    await page.getByRole("button",{name:t("share"),exact:true}).click();
    const qr = page.getByRole("img",{name:t("qr"),exact:true});
    await expect(qr).toBeVisible();
    const box = await qr.boundingBox();
    expect(box).toBeTruthy();
    expect(box!.width).toBeGreaterThan(150);
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width+1);
    expect(Math.abs(box!.width-box!.height)).toBeLessThan(2);
    await noOverflow();
    const link = await page.getByRole("textbox").inputValue();
    expect(link).toContain("#lista=");
    const trigger = page.getByRole("button",{name:t("qr"),exact:true});
    await trigger.click();
    const dialog = page.getByRole("dialog",{name:t("qr"),exact:true});
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(revisedName,{exact:true})).toBeVisible();
    const close = dialog.getByRole("button",{name:t("cancel"),exact:true});
    await expect(close).toBeVisible();
    await page.keyboard.press("Tab");
    await expect.poll(() => dialog.evaluate(e => e.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await trigger.click();
    await close.click();
    await expect(trigger).toBeFocused();
    await expect(page.getByRole("textbox")).toHaveValue(link);
    await noOverflow();
  });
}
