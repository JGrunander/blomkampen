import { expect, test } from "@playwright/test";

/** Standing tablets (owner's decision 2 January 2027): the keys fill the width and the whole round still fits. */
for (const [width, height] of [[768, 1024], [820, 1180], [1024, 1366]] as const) {
  test(`standing tablet ${width}x${height}: wide keys and no scrolling`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
    await context.addInitScript(() => localStorage.setItem("blomkampen.audioIntroSeen", "1"));
    const page = await context.newPage();
    await page.goto("/?lang=sv&entry=legacy.sv.0024");
    const rows = page.locator('[data-game-keyboard] [data-testid="letter-row"] > div > button:first-child');
    await expect(rows.first()).toBeVisible();
    await expect.poll(async () => {
      const boxes = await rows.evaluateAll(keys => keys.map(key => key.getBoundingClientRect()).map(box => [box.left, box.right, box.bottom]));
      return (Math.max(...boxes.map(box => box[1])) - Math.min(...boxes.map(box => box[0]))) / width;
    }).toBeGreaterThan(.8);
    const page_ = await page.evaluate(() => ({ height: document.documentElement.scrollHeight, width: document.documentElement.scrollWidth }));
    expect(page_.height).toBeLessThanOrEqual(height + 1);
    expect(page_.width).toBeLessThanOrEqual(width);
    await context.close();
  });
}
