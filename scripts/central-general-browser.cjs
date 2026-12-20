'use strict';
const { chromium } = require('playwright');
const origin = 'https://blomkampen.joakimgrunander.workers.dev';

async function main() {
  const args = JSON.parse(process.argv[2] || '{}');
  const browser = await chromium.launch({ headless: true });
  const probes = [];
  try {
    for (const route of args.routes || []) {
      const responseByViewport = [];
      for (const [name, viewport] of Object.entries({
        mobile: { width: 390, height: 844 },
        tablet: { width: 768, height: 1024 },
        desktop: { width: 1440, height: 900 },
      })) {
        const context = await browser.newContext({ viewport });
        const page = await context.newPage();
        const response = await page.goto(origin + route, { waitUntil: 'networkidle', timeout: 60000 });
        const result = await page.evaluate(() => ({
          title: document.title,
          bodyText: document.body?.innerText?.trim().length || 0,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
        }));
        responseByViewport.push({ name, status: response?.status(), ...result });
        await context.close();
      }
      probes.push({
        route,
        commit: args.merge,
        loaded: responseByViewport.every(v => v.status >= 200 && v.status < 400),
        visible: responseByViewport.every(v => v.bodyText > 0),
        mobile: responseByViewport.find(v => v.name === 'mobile')?.overflow === false,
        tablet: responseByViewport.find(v => v.name === 'tablet')?.overflow === false,
        desktop: responseByViewport.find(v => v.name === 'desktop')?.overflow === false,
      });
    }
  } finally {
    await browser.close();
  }
  process.stdout.write(JSON.stringify({
    servedBefore: args.merge,
    servedAfter: args.merge,
    probes,
  }));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
