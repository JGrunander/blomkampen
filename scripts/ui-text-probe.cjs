'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawn, spawnSync} = require('node:child_process');
const {createServer} = require('node:net');
const policy = require('./ui-text-policy.cjs');

const root = path.resolve(__dirname, '..');
const DATA_FILE = policy.DATA_PATH;
const BOOTSTRAP_FILES = new Set([
  'qa/ui-text-policy/probe.json',
  'scripts/ui-text-policy.cjs',
  'scripts/ui-text-policy.test.cjs',
  'scripts/ui-text-probe.cjs',
  'src/components/ShareCategories.tsx',
  'src/content/shareCategoryCopy.json',
]);
const PROBE_ELEMENTS = Object.freeze({
  difficultyChangeLabel: 'difficulty-checkbox-label',
  difficultyHelp: 'difficulty-help-paragraph',
});

function command(args, cwd = root, env = process.env) {
  const result = spawnSync('git', args, {cwd, env, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024});
  if (result.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${(result.stderr || '').trim()}`);
  return result.stdout.trim();
}

function gitBlob(sha, file) {
  const result = spawnSync('git', ['show', `${sha}:${file}`], {
    cwd: root,
    encoding: 'buffer',
    maxBuffer: policy.MAX_FILE_BYTES + 1,
  });
  if (result.status !== 0) return null;
  if (result.stdout.length > policy.MAX_FILE_BYTES) throw new Error(`oversized ${file} at ${sha}`);
  const decoded = result.stdout.toString('utf8');
  if (!Buffer.from(decoded, 'utf8').equals(result.stdout)) throw new Error(`invalid UTF-8 ${file} at ${sha}`);
  return decoded;
}

function gitText(sha, file) {
  const result = spawnSync('git', ['show', `${sha}:${file}`], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });
  if (result.status !== 0) return null;
  return result.stdout;
}

function changedPaths(base, head) {
  const rows = command(['diff', '--name-status', '--no-renames', '-z', base, head])
    .split('\0').filter(Boolean);
  if (rows.length % 2 !== 0) throw new Error('incomplete git diff');
  const result = [];
  for (let i = 0; i < rows.length; i += 2) {
    result.push({status: rows[i], path: rows[i + 1]});
  }
  return result;
}

function verifyBootstrapDiff(base, head) {
  const changes = changedPaths(base, head);
  const expectedStatuses = new Map([
    ['qa/ui-text-policy/probe.json', 'D'],
    ['scripts/ui-text-policy.cjs', 'A'],
    ['scripts/ui-text-policy.test.cjs', 'A'],
    ['scripts/ui-text-probe.cjs', 'A'],
    ['src/components/ShareCategories.tsx', 'M'],
    ['src/content/shareCategoryCopy.json', 'A'],
  ]);
  if (!changes.length || changes.some(item =>
    !BOOTSTRAP_FILES.has(item.path) || expectedStatuses.get(item.path) !== item.status)) {
    throw new Error('bootstrap includes a file outside the reviewed implementation scope');
  }
  for (const {status, path: file} of changes) {
    if (status === 'D') {
      if (treeMode(base, file) !== '100644') throw new Error(`unexpected bootstrap file mode: ${file}`);
    } else if (treeMode(head, file) !== '100644' ||
        (status === 'M' && treeMode(base, file) !== '100644')) {
      throw new Error(`unexpected bootstrap file mode: ${file}`);
    }
  }
  const packageJson = gitText(base, 'package.json');
  const packageLock = gitText(base, 'package-lock.json');
  if (!packageJson || packageJson !== gitText(head, 'package.json') ||
      !packageLock || packageLock !== gitText(head, 'package-lock.json')) {
    throw new Error('bootstrap cannot change dependency manifests or build commands');
  }
  for (const file of [
    'vite.config.ts',
    'scripts/check-progress-history.cjs',
    'scripts/build-content.cjs',
    'scripts/export-wordlists.cjs',
  ]) {
    if (gitText(base, file) !== gitText(head, file)) {
      throw new Error(`bootstrap cannot change trusted build configuration: ${file}`);
    }
  }
}

function checkReferences(base, head, expectedBase, expectedHead, bootstrap) {
  policy.verifyExactRefs(root, base, head, expectedBase, expectedHead);
  verifyLiveRefs(base, head);
  if (bootstrap) verifyBootstrapDiff(base, head);
  else policy.runDataPolicy(root, base, head, expectedBase, expectedHead);
}

function verifyLiveRefs(base, head) {
  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (!eventPath) return false;
  let event;
  try {
    const bytes = fs.readFileSync(eventPath);
    if (bytes.length > 1024 * 1024) throw new Error();
    event = JSON.parse(bytes.toString('utf8'));
  } catch {
    throw new Error('trusted GitHub event is unreadable');
  }
  const pull = event.pull_request;
  const number = pull?.number;
  const baseRef = pull?.base?.ref;
  const repository = process.env.GITHUB_REPOSITORY;
  if (!Number.isSafeInteger(number) || number < 1 ||
      typeof baseRef !== 'string' || !/^[A-Za-z0-9._/-]+$/u.test(baseRef) ||
      typeof repository !== 'string' || pull?.base?.repo?.full_name !== repository ||
      typeof pull?.head?.sha !== 'string') {
    throw new Error('trusted GitHub event does not describe this repository PR');
  }
  if (pull.base.sha !== base || pull.head.sha !== head) {
    throw new Error('GitHub event refs do not match tested base/head');
  }
  let output;
  try {
    output = command([
      'ls-remote',
      'origin',
      `refs/heads/${baseRef}`,
      `refs/pull/${number}/head`,
    ]);
  } catch {
    throw new Error('could not revalidate live GitHub PR refs');
  }
  const refs = new Map(output.split('\n').filter(Boolean).map(line => {
    const [sha, ref] = line.split(/\s+/u);
    return [ref, sha];
  }));
  if (refs.get(`refs/heads/${baseRef}`) !== base ||
      refs.get(`refs/pull/${number}/head`) !== head) {
    throw new Error('live GitHub PR base/head changed during probe');
  }
  return true;
}

function treeMode(ref, file) {
  const entries = command(['--literal-pathspecs', 'ls-tree', '-z', ref, '--', file])
    .split('\0').filter(Boolean);
  if (entries.length !== 1) throw new Error(`missing or ambiguous tree file: ${file}`);
  const [metadata, treePath] = entries[0].split('\t');
  if (treePath !== file) throw new Error(`tree path mismatch: ${file}`);
  return metadata.split(' ')[0];
}

function safeEnvironment(tempRoot) {
  return {
    PATH: process.env.PATH || '/usr/bin:/bin',
    HOME: tempRoot,
    TMPDIR: tempRoot,
    CI: '1',
  };
}

function runBuild(worktree, sha, env) {
  if (command(['rev-parse', 'HEAD'], worktree, env) !== sha) {
    throw new Error(`worktree SHA mismatch for ${sha}`);
  }
  if (!fs.existsSync(path.join(worktree, 'node_modules'))) {
    fs.symlinkSync(path.join(root, 'node_modules'), path.join(worktree, 'node_modules'), 'dir');
  }
  const result = spawnSync('npm', ['run', 'build'], {
    cwd: worktree,
    env,
    encoding: 'utf8',
    timeout: 240_000,
    maxBuffer: 8 * 1024 * 1024,
  });
  if (result.error || result.status !== 0) {
    const detail = `${result.stdout || ''}\n${result.stderr || ''}`.trim().slice(-8000);
    throw new Error(`exact commit build failed at ${sha}: ${result.error?.message || detail}`);
  }
  return `${result.stdout || ''}${result.stderr || ''}`.trim().split('\n').slice(-2).join(' | ');
}

function allocatePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        server.close();
        reject(new Error('could not allocate a local preview port'));
      } else {
        server.close(() => resolve(address.port));
      }
    });
  });
}

async function startPreview(worktree, env) {
  const port = await allocatePort();
  const viteCli = path.join(worktree, 'node_modules/vite/bin/vite.js');
  const child = spawn(process.execPath, [viteCli, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: worktree,
    env,
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let errors = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', chunk => { errors = (errors + chunk).slice(-4000); });
  const origin = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`preview exited: ${errors}`);
    try {
      const response = await fetch(origin, {signal: AbortSignal.timeout(1000)});
      if (response.ok) return {child, origin};
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  child.kill('SIGTERM');
  throw new Error(`preview did not become ready: ${errors}`);
}

async function waitForVisible(locator, expected, label) {
  await locator.waitFor({state: 'visible', timeout: 10_000});
  const actual = (await locator.innerText()).trim();
  if (actual !== expected) throw new Error(`${label}: visible text did not match exactly`);
}

async function openShareDialog(page, origin, route, language) {
  await page.setDefaultTimeout(10_000);
  await page.setViewportSize(route === '/' ? {width: 1024, height: 768} : {width: 390, height: 844});
  await page.addInitScript(() => {
    localStorage.setItem('blomkampen.audioIntroSeen', '1');
    localStorage.setItem('blomkampen.audioMuted', '1');
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async payload => { window.__sharePayload = payload; },
    });
  });
  const allowedOrigin = new URL(origin).origin;
  await page.route('**/*', request => {
    const url = new URL(request.request().url());
    if (url.origin === allowedOrigin || ['data:', 'blob:'].includes(url.protocol)) return request.continue();
    return request.abort();
  });
  await page.goto(`${origin}${route}?lang=${language}`, {waitUntil: 'domcontentloaded'});
  await page.locator('[data-start-game="word"]').click();
  const category = page.getByRole('button', {name: language === 'sv' ? 'Alla ord' : 'All words', exact: true});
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
  return dialog;
}

async function assertVisibleValue(dialog, key, value, language, ref) {
  if (PROBE_ELEMENTS[key] === 'difficulty-checkbox-label') {
    const checkbox = dialog.locator('fieldset input[type="checkbox"]').nth(2);
    await checkbox.waitFor({state: 'visible'});
    const label = checkbox.locator('xpath=..');
    await waitForVisible(label, value, `${ref} ${language} ${key}`);
    return;
  }
  if (PROBE_ELEMENTS[key] === 'difficulty-help-paragraph') {
    await waitForVisible(dialog.locator('fieldset > p'), value, `${ref} ${language} ${key}`);
    return;
  }
  throw new Error(`unmapped approved text key: ${key}`);
}

async function assertShareFunctionality(dialog, language, ref) {
  const checkboxes = dialog.locator('fieldset input[type="checkbox"]');
  const difficulty = checkboxes.nth(2);
  await difficulty.check();
  if (!(await difficulty.isChecked())) throw new Error(`${ref} ${language}: difficulty did not unlock`);
  const share = dialog.getByRole('button', {
    name: language === 'sv' ? 'Dela valda kategorier' : 'Share selected categories',
    exact: true,
  });
  const qrButton = dialog.getByRole('button', {
    name: language === 'sv' ? 'Visa QR-kod' : 'Show QR code',
    exact: true,
  });
  if (!(await share.isEnabled()) || !(await qrButton.isEnabled())) {
    throw new Error(`${ref} ${language}: sharing controls are not enabled`);
  }
  await share.click();
  const linkField = dialog.getByRole('textbox', {
    name: language === 'sv' ? 'Kopiera länk' : 'Copy link',
  });
  await linkField.waitFor({state: 'visible'});
  const unlocked = new URL(await linkField.inputValue());
  if (unlocked.searchParams.get('lang') !== language ||
      unlocked.searchParams.get('changeDifficulty') !== '1' ||
      !unlocked.searchParams.has('category')) {
    throw new Error(`${ref} ${language}: unlocked share link parameters are incorrect`);
  }

  await difficulty.uncheck();
  if (await difficulty.isChecked()) throw new Error(`${ref} ${language}: difficulty did not lock`);
  await share.click();
  const locked = new URL(await linkField.inputValue());
  if (locked.searchParams.get('lang') !== language ||
      locked.searchParams.has('changeDifficulty') ||
      !locked.searchParams.has('category')) {
    throw new Error(`${ref} ${language}: locked share link parameters are incorrect`);
  }
  await share.click();
  const sharedUrl = await dialog.page().evaluate(() => window.__sharePayload?.url);
  if (sharedUrl !== locked.toString()) throw new Error(`${ref} ${language}: native share URL did not match the visible link`);
  await qrButton.click();
  const image = dialog.getByRole('img', {
    name: new RegExp(language === 'sv' ? 'Visa QR-kod' : 'Show QR code'),
  });
  await image.waitFor({state: 'visible', timeout: 10_000});
  if (!/^data:image\/png;base64,/u.test(await image.getAttribute('src') || '')) {
    throw new Error(`${ref} ${language}: QR output is not a generated PNG`);
  }
  const copied = dialog.getByRole('button', {
    name: language === 'sv' ? 'Kopiera länk' : 'Copy link',
  });
  if (!(await copied.isVisible())) throw new Error(`${ref} ${language}: copy-link control is missing`);
}

async function runRoute(browser, preview, route, language, baseData, candidateData, changes) {
  const basePage = await browser.newPage({locale: language === 'sv' ? 'sv-SE' : 'en-US'});
  const candidatePage = await browser.newPage({locale: language === 'sv' ? 'sv-SE' : 'en-US'});
  try {
    const baseDialog = await openShareDialog(basePage, preview.base.origin, route, language);
    for (const [key, supportedLanguages] of Object.entries(policy.TEXT_KEYS)) {
      if (!supportedLanguages.includes(language)) continue;
      const before = baseData.texts[key][language];
      const after = candidateData.texts[key][language];
      await assertVisibleValue(baseDialog, key, before, language, 'base');
      const exactDelta = changes.find(item => item.key === key && item.language === language &&
        item.before === before && item.after === after);
      if (before !== after && !exactDelta) {
        throw new Error(`unbound base text delta for ${key}.${language}`);
      }
    }
    await assertShareFunctionality(baseDialog, language, 'base');

    const candidateDialog = await openShareDialog(candidatePage, preview.candidate.origin, route, language);
    for (const [key, supportedLanguages] of Object.entries(policy.TEXT_KEYS)) {
      if (!supportedLanguages.includes(language)) continue;
      const before = baseData.texts[key][language];
      const after = candidateData.texts[key][language];
      await assertVisibleValue(candidateDialog, key, after, language, 'candidate');
      const changed = changes.some(item => item.key === key && item.language === language);
      if (changed) {
        const exactDelta = changes.find(item => item.key === key && item.language === language &&
          item.before === before && item.after === after);
        if (!exactDelta) throw new Error(`unbound candidate text delta for ${key}.${language}`);
      }
    }
    await assertShareFunctionality(candidateDialog, language, 'candidate');
  } finally {
    await Promise.all([basePage.close(), candidatePage.close()]);
  }
}

async function buildAndProbe(base, head, expectedBase, expectedHead, bootstrap) {
  checkReferences(base, head, expectedBase, expectedHead, bootstrap);
  const baseRaw = gitBlob(base, DATA_FILE);
  const headRaw = gitBlob(head, DATA_FILE);
  if (!headRaw) throw new Error('candidate is missing the approved text data file');
  const candidateData = policy.parseTextData(headRaw, 'candidate text data');
  const baseData = baseRaw ? policy.parseTextData(baseRaw, 'base text data') : candidateData;
  const changes = baseRaw ? policy.compareTextData(baseRaw, headRaw) : [];
  if (bootstrap && baseRaw) throw new Error('bootstrap expects the initial approved JSON file to be absent on base');
  if (!bootstrap && !baseRaw) throw new Error('text package base is missing the approved text file');

  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'blomkampen-ui-text-'));
  const env = safeEnvironment(tempRoot);
  const worktrees = [];
  let basePreview;
  let candidatePreview;
  let browser;
  try {
    for (const [name, sha] of [['base', base], ['candidate', head]]) {
      const directory = path.join(tempRoot, name);
      const result = spawnSync('git', ['worktree', 'add', '--quiet', '--detach', directory, sha], {
        cwd: root,
        env,
        encoding: 'utf8',
        maxBuffer: 2 * 1024 * 1024,
      });
      if (result.status !== 0) throw new Error(`could not create exact ${name} worktree: ${result.stderr}`);
      worktrees.push(directory);
    }
    const buildBase = runBuild(worktrees[0], base, env);
    const buildCandidate = runBuild(worktrees[1], head, env);
    basePreview = await startPreview(worktrees[0], env);
    candidatePreview = await startPreview(worktrees[1], env);
    const {chromium} = require('playwright');
    const browserPath = '/usr/bin/chromium';
    browser = await chromium.launch({
      ...(fs.existsSync(browserPath) ? {executablePath: browserPath} : {}),
      env,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });
    const previews = {base: basePreview, candidate: candidatePreview};
    for (const route of policy.ROUTES) {
      for (const language of ['sv', 'en']) {
        await runRoute(browser, previews, route, language, baseData, candidateData, changes);
      }
    }
    const liveRefsVerified = verifyLiveRefs(base, head);
    return {changes, buildBase, buildCandidate, liveRefsVerified};
  } finally {
    if (browser) await browser.close();
    for (const preview of [candidatePreview, basePreview]) {
      if (preview?.child.exitCode === null) preview.child.kill('SIGTERM');
    }
    for (const directory of worktrees.reverse()) {
      spawnSync('git', ['worktree', 'remove', '--force', directory], {
        cwd: root,
        env: safeEnvironment(tempRoot),
        encoding: 'utf8',
      });
    }
    fs.rmSync(tempRoot, {recursive: true, force: true});
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const bootstrap = args[0] === '--bootstrap';
  const refs = bootstrap ? args.slice(1) : args;
  try {
    if (refs.length !== 4) {
      throw new Error('usage: node scripts/ui-text-probe.cjs [--bootstrap] <base> <head> <expected-base> <expected-head>');
    }
    const [base, head, expectedBase, expectedHead] = refs;
    buildAndProbe(base, head, expectedBase, expectedHead, bootstrap).then(result => {
      process.stdout.write(
        `Built-probe PASS: base=${base} head=${head} routes=${policy.ROUTES.join(',')} languages=sv,en values=${result.changes.length} difficulty=locked/unlocked QR=PNG link=checked liveRefs=${result.liveRefsVerified ? 'verified' : 'local-exact-SHA-only'}\n`,
      );
    }).catch(error => {
      process.stderr.write(`Built-probe BLOCK: ${error.message}\n`);
      process.exitCode = 1;
    });
  } catch (error) {
    process.stderr.write(`Built-probe BLOCK: ${error.message}\n`);
    process.exitCode = 1;
  }
}

module.exports = {buildAndProbe};
