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
  await page
    .getByLabel("Klistra in glosor", { exact: true })
    .fill("KATT\nHUND");
  await page
    .getByRole("button", { name: "Lägg in glosorna", exact: true })
    .click();
  await expect(
    page.getByLabel("Lätta ledtrådar", { exact: true }).first(),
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
  page.once("dialog",dialog=>dialog.accept());
  await back.click();
  await expect(page).toHaveURL(/lang=sv$/);
  await openSettings(page);
  await expect(page.getByRole("button",{name:/Ändra svårighetsgrad/})).toBeVisible();
});


for (const lang of ["sv", "en"] as const) {
  for (const viewport of [{width:390,height:844},{width:820,height:1180},{width:1180,height:820},{width:1280,height:720}]) {
    test("teacher guide "+lang+" "+viewport.width, async ({page}) => {
      await page.setViewportSize(viewport);
      await page.goto("/larare?lang="+lang);
      const trigger=page.getByRole("button",{name:lang==="sv"?"Lärarhandledning":"Teacher guide",exact:true});
      await trigger.click();
      const dlg=page.getByRole("dialog",{name:lang==="sv"?"Om lärarläget":"About teacher mode"});
      await expect(dlg).toBeVisible();
      await expect(dlg).toHaveAttribute("lang",lang);
      await expect(dlg.locator("section")).toHaveCount(12);
      const last=dlg.getByRole("heading",{name:lang==="sv"?"Dela och följ upp":"Sharing and follow-up",exact:true});
      await last.scrollIntoViewIfNeeded();
      await expect(last).toBeInViewport();
      await expect(dlg.getByRole("button",{name:lang==="sv"?"Tillbaka till lärarläget":"Back to teacher mode"}).last()).toBeInViewport();
      expect(await dlg.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
      await page.keyboard.press("Escape");
      await expect(dlg).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await trigger.click();
      await dlg.getByRole("button",{name:lang==="sv"?"Tillbaka till lärarläget":"Back to teacher mode"}).last().click();
      await expect(dlg).toHaveCount(0);
    });
  }
}
for (const lang of ["sv", "en"] as const) {
  for (const shared of [false, true]) {
    test("language play guide "+lang+" "+(shared?"shared":"main"), async ({page})=>{
      await page.addInitScript(()=>localStorage.setItem("blomkampen.audioIntroSeen","1"));
      await page.goto((shared?"/dela/spraklekar":"/")+"?lang="+lang);
      if(!shared) await page.locator('[data-start-game="sound"]').click();
      await expect(page.locator("[data-sound-play]")).toBeVisible();
      const settings=page.getByRole("button",{name:lang==="sv"?"Spelinställningar":"Game settings",exact:true});
      if(await settings.getAttribute("aria-expanded")!=="true") await settings.click();
      const overlay=page.locator("[data-game-settings-overlay]");
      await overlay.getByRole("button",{name:lang==="sv"?"Om spelet":"About the game",exact:true}).click();
      const teacherRead=overlay.getByRole("button",{name:(lang==="sv"?"Läs ":"Read ")+teacherText(lang,"title"),exact:true});
      // Both routes are full editions; only a specific pupil assignment hides teacher controls.
      // Actual recipient QR/link exclusions remain covered by startChoice.spec.ts.
      await expect(teacherRead).toHaveCount(1);
      await overlay.locator('[data-guide-index="3"]').click();
      const dialog=page.getByRole("dialog",{name:lang==="sv"?"Om Språklekar":"About Language Play"});
      await expect(dialog).toHaveAttribute("lang",lang);
      await expect(dialog.locator("section")).toHaveCount(lang==="sv"?14:16);
      await expect(dialog.getByRole("heading",{name:lang==="sv"?"Blomkampen nybörjare":"Blomkampen beginner"})).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
    });
  }
}
