'use strict';

const fs = require('node:fs');
const path = require('node:path');
const policy = require('./ui-text-policy.cjs');

const root = path.resolve(__dirname, '..');
const probePath = path.join(root, 'qa/ui-text-policy/probe.json');
const probe = policy.validateProbeData(JSON.parse(fs.readFileSync(probePath, 'utf8')));
const REFERENCE_BASE = '7fafd11270142c790cbd1cd1bc2ba3e56b4dac23';
const REFERENCE_HEAD = '9c521e73401135788db7af9648df8e0b6b0a91f8';

function sourceAt(sha, file) {
  const {execFileSync} = require('node:child_process');
  return execFileSync('git', ['show', `${sha}:${file}`], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 2 * 1024 * 1024,
  });
}

async function startApp(source, instance) {
  const {createServer} = require('vite');
  const sourceFile = path.resolve(root, probe.sourcePath);
  const server = await createServer({
    configFile: path.join(root, 'vite.config.ts'),
    envPrefix: '__BLOMKAMPEN_UI_TEXT_PROBE_',
    plugins: [{
      name: `trusted-ui-text-probe-${instance}`,
      enforce: 'pre',
      load(id) {
        if (path.resolve(id.split('?')[0]) === sourceFile) return source;
      },
    }],
    server: {host: '127.0.0.1', port: 0, strictPort: false},
  });
  await server.listen();
  const address = server.httpServer.address();
  if (!address || typeof address === 'string') {
    await server.close();
    throw new Error('test server did not bind a local port');
  }
  return {server, origin: `http://127.0.0.1:${address.port}`};
}

async function checkFlow(browser, origin, route, item, expectedText) {
  const language = item.language;
  const page = await browser.newPage({locale: language === 'sv' ? 'sv-SE' : 'en-US'});
  const allowedOrigin = new URL(origin).origin;
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === allowedOrigin || url.protocol === 'data:' || url.protocol === 'blob:') {
      return route.continue();
    }
    return route.abort();
  });
  await page.addInitScript(() => {
    localStorage.setItem('blomkampen.audioIntroSeen', '1');
    localStorage.setItem('blomkampen.audioMuted', '1');
  });
  try {
    const routePath = route === 'main-game' ? '/' : '/dela/alla-ord';
    const viewport = route === 'main-game' ? {width: 1024, height: 768} : {width: 390, height: 844};
    await page.setViewportSize(viewport);
    await page.goto(`${origin}${routePath}?lang=${language}`, {waitUntil: 'domcontentloaded'});
    await page.locator('[data-start-game="word"]').click({timeout: 20000});
    const categoryName = language === 'sv' ? 'Alla ord' : 'All words';
    const category = page.getByRole('button', {name: categoryName, exact: true});
    if (!(await category.isVisible())) {
      await page.getByRole('button', {
        name: language === 'sv' ? 'Spelinställningar' : 'Game settings',
        exact: true,
      }).click();
    }
    await category.click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', {
      name: language === 'sv' ? 'Dela övningen' : 'Share the exercise',
      exact: true,
    }).click();

    for (const change of item.textChanges) {
      const expected = expectedText === 'before' ? change.before : change.after;
      const unexpected = expectedText === 'before' ? change.after : change.before;
      if (!(await dialog.getByText(expected, {exact: true}).count())) {
        throw new Error(`${expectedText} did not render expected text for ${language}`);
      }
      if (await dialog.getByText(unexpected, {exact: true}).count()) {
        throw new Error(`${expectedText} unexpectedly rendered the opposite text for ${language}`);
      }
    }

    const difficultyCopy = expectedText === 'before' ?
      item.textChanges[0].before : item.textChanges[0].after;
    const difficulty = dialog.getByRole('checkbox', {name: difficultyCopy, exact: true});
    if (!(await difficulty.count())) throw new Error(`difficulty control missing for ${language}`);
    await difficulty.click();
    if (!(await difficulty.isChecked())) throw new Error(`difficulty control did not change for ${language}`);

    const share = dialog.getByRole('button', {
      name: language === 'sv' ? 'Dela valda kategorier' : 'Share selected categories',
      exact: true,
    });
    const qr = dialog.getByRole('button', {
      name: language === 'sv' ? 'Visa QR-kod' : 'Show QR code',
      exact: true,
    });
    if (!(await share.isEnabled()) || !(await qr.isEnabled())) {
      throw new Error(`share controls are disabled for ${language}`);
    }
    await qr.click();
    const image = dialog.getByRole('img', {name: new RegExp(language === 'sv' ? 'Visa QR-kod' : 'Show QR code')});
    await image.waitFor({state: 'visible', timeout: 10000});
    const input = dialog.getByRole('textbox', {
      name: language === 'sv' ? 'Kopiera länk' : 'Copy link',
    });
    await input.waitFor({state: 'visible'});
    if (!(await input.inputValue()).includes(`lang=${language}`)) {
      throw new Error(`share link lost its language for ${language}`);
    }
  } finally {
    await page.close();
  }
}

async function run(base, head) {
  policy.verifyExactRefs(root, base, head, REFERENCE_BASE, REFERENCE_HEAD);
  const before = sourceAt(base, probe.sourcePath);
  const after = sourceAt(head, probe.sourcePath);
  const deltas = policy.normalizeTextOnlyChange(before, after, probe.sourcePath);
  policy.compareTextChanges(deltas, probe.cases.flatMap(item => item.textChanges));

  const {chromium} = require('playwright');
  let baseApp;
  let candidateApp;
  let browser;
  try {
    baseApp = await startApp(before, 'base');
    candidateApp = await startApp(after, 'candidate');
    const browserPath = '/usr/bin/chromium';
    browser = await chromium.launch({
      ...(fs.existsSync(browserPath) ? {executablePath: browserPath} : {}),
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });
    for (const item of probe.cases) {
      for (const route of probe.routes) {
        await checkFlow(browser, baseApp.origin, route, item, 'before');
        await checkFlow(browser, candidateApp.origin, route, item, 'after');
      }
    }
  } finally {
    if (browser) await browser.close();
    await Promise.all([baseApp?.server.close(), candidateApp?.server.close()]);
  }
  process.stdout.write(
    `Probe PASS: base=${base} head=${head} file=${probe.sourcePath} fixture=${path.relative(root, probePath)} routes=/,/dela/alla-ord languages=sv,en preserved=difficulty,share,QR\n`,
  );
}

if (require.main === module) {
  try {
    const [base, head] = process.argv.slice(2);
    if (!base || !head) throw new Error('usage: node scripts/ui-text-probe.cjs <exact-base-sha> <exact-head-sha>');
    run(base, head).catch(error => {
      process.stderr.write(`Probe BLOCK: ${error.message}\n`);
      process.exitCode = 1;
    });
  } catch (error) {
    process.stderr.write(`Probe BLOCK: ${error.message}\n`);
    process.exitCode = 1;
  }
}

module.exports = {run};
