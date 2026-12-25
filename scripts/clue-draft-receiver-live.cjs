'use strict';
// Runner for clue-draft-receiver.cjs.
//   --plan <file>   read-only: inventory drafts, probe the content build, save a plan
//   --open <file>   requires the enabled switch and publication identity: open one draft PR
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const receiver = require('./clue-draft-receiver.cjs');

const repository = 'JGrunander/blomkampen';
const root = path.resolve(__dirname, '..');
const demand = (ok, message) => { if (!ok) throw Error(message); };

function git(args, directory = root) {
  return execFileSync('git', args, { cwd: directory, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
}

// A build or browser check blocks this process for minutes. The server closes the
// idle connection meanwhile, and Node only notices once it handles events again:
// without the short pause the next request goes out on a dead connection.
// Reads are retried. A write is never repeated, since it may have been carried out.
async function request(url, options = {}, { fetcher = fetch, timeout = 20000, pause = 1000 } = {}) {
  const attempts = (options.method ?? 'GET') === 'GET' ? 4 : 1;
  for (let attempt = 1; ; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 50));
    try {
      return await fetcher(url, { ...options, signal: AbortSignal.timeout(timeout) });
    } catch (error) {
      if (attempt < attempts) { await new Promise(resolve => setTimeout(resolve, pause * attempt)); continue; }
      throw Error((options.method ?? 'GET') + ' ' + new URL(url).origin + new URL(url).pathname + ': ' + error.message +
        (error.cause ? ' (' + (error.cause.code ?? error.cause.message) + ')' : ''), { cause: error });
    }
  }
}

function api(token, fetcher = fetch) {
  return async (route, method = 'GET', body, allowMissing = false) => {
    const response = await request('https://api.github.com/repos/' + repository + route, {
      method, headers: { authorization: 'Bearer ' + token, accept: 'application/vnd.github+json', 'content-type': 'application/json' },
      ...(body && { body: JSON.stringify(body) }),
    }, { fetcher });
    if (allowMissing && response.status === 404) return null;
    demand(response.ok, 'GitHub ' + method + ' ' + route + ' returned HTTP ' + response.status + '; re-read state before retry');
    return response.json();
  };
}

function readDrafts(directory = root) {
  const refs = git(['for-each-ref', '--format=%(refname)', 'refs/remotes/origin/' + receiver.REF_PREFIX], directory).trim().split('\n').filter(Boolean);
  return refs.flatMap(full => {
    const ref = full.replace('refs/remotes/origin/', '');
    return git(['ls-tree', '-r', '-z', full, '--', receiver.DRAFT_PREFIX], directory).split('\0').filter(Boolean).map(line => {
      const [meta, file] = line.split('\t');
      const blob = meta.split(' ')[2];
      return { ref, path: file, blob, text: git(['cat-file', 'blob', blob], directory) };
    });
  });
}

function readCatalog(directory) {
  const folder = path.join(directory, 'src/content/catalog');
  return fs.readdirSync(folder).filter(name => /^entries-\d+\.json$/.test(name)).sort()
    .flatMap(name => JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8')));
}

// Which editorial entries does each open PR already change? Compared with that
// PR's own merge base, so ordinary progress on main is not mistaken for a change.
function openReservations(pulls, directory = root) {
  const paths = [...receiver.LANGUAGES.map(receiver.reviewPath), receiver.LAUNCH];
  const rows = [];
  const load = (commit, file) => new Map(JSON.parse(git(['show', commit + ':' + file], directory)).map(row => [row.entryId, JSON.stringify(row)]));
  for (const pull of pulls) {
    if (pull.head.ref.startsWith(receiver.BRANCH_PREFIX)) continue;
    const head = 'refs/clue-receiver/pull/' + pull.number;
    demand(git(['rev-parse', head], directory).trim() === pull.head.sha, 'Open PR moved during inventory: #' + pull.number);
    const base = git(['merge-base', 'HEAD', head], directory).trim();
    const changed = git(['diff', '--name-only', '--no-renames', '--diff-filter=M', base, head, '--', ...paths], directory).trim().split('\n').filter(Boolean);
    for (const file of changed) {
      const before = load(base, file), after = load(head, file);
      for (const id of new Set([...before.keys(), ...after.keys()])) if (before.get(id) !== after.get(id)) rows.push({ entryId: id, pr: pull.number });
    }
  }
  return rows;
}

// The first check builds the bank that the others read. The language sync is by
// far the slowest, so it judges the whole package and only repeats on failure.
const QUICK = [
  ['scripts/build-content.cjs'],
  ['scripts/check-workstream-content.cjs'],
  ['--test', 'scripts/audit-cross-language-clue-leaks.test.cjs', 'scripts/ordinary-cross-language-clue-fixes.test.cjs',
    'scripts/icelandic-03-sv-clues.test.cjs', 'scripts/icelandic-reviewed-sv-clues-remaining.test.cjs'],
];
const CHECKS = [...QUICK, ['scripts/check-language-sync.cjs']];

function prober({ directory, language, approvals }) {
  const { entrySignature } = require(path.join(directory, 'scripts/audit-existing-content.cjs'));
  const file = name => path.join(directory, name);
  const json = name => JSON.parse(fs.readFileSync(file(name), 'utf8'));
  // Do not let a child process see tokens, even though it runs trusted main code.
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, CI: 'true' };
  const run = args => spawnSync(process.execPath, args, { cwd: directory, encoding: 'utf8', env, timeout: 5 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 });
  const reset = () => { git(['checkout', '-q', '-f', 'HEAD', '--', '.'], directory); };
  const bank = () => new Map(json('src/content/published.json').entries.map(entry => [entry.entryId, entry]));
  const reviewFile = receiver.reviewPath(language);
  reset();
  for (const check of CHECKS) {
    const result = run(check);
    demand(result.status === 0, 'Unchanged main fails ' + check.at(-1) + '; no package prepared');
  }
  const before = bank();
  reset();
  const reviewText = fs.readFileSync(file(reviewFile), 'utf8'), ledgerText = fs.readFileSync(file(receiver.SUCCESSORS), 'utf8');
  const baseline = json('content/source/existing-review-decisions.json'), expansion = json('content/source/expansion-review-signatures.json');
  const catalog = readCatalog(directory);
  const copies = Object.fromEntries(git(['ls-files', '-z', '--', 'content/source'], directory).split('\0')
    .filter(name => receiver.MIRROR.test(name)).map(name => [name, fs.readFileSync(file(name), 'utf8')]));
  const state = { files: null, mirrored: [] };
  // Isolation tests a suspect alone last, so its latest failure is its reason.
  const details = new Map();
  const probe = (rows, checks) => {
    const refuse = detail => { details.set(rows.at(-1).id, detail); return false; };
    const failure = result => (result.stdout + '\n' + result.stderr).split('\n').map(line => line.trim())
      .filter(line => /Error|^\+ |^- /.test(line) && !/^at /.test(line)).slice(0, 4).join(' | ').slice(0, 400) || 'exit ' + result.status;
    try {
      const mirror = receiver.mirrorCopies({ sources: copies, rows, catalog });
      const candidate = { [reviewFile]: receiver.applyRows(reviewText, rows), ...mirror.files };
      for (const [name, text] of Object.entries(candidate)) fs.writeFileSync(file(name), text);
      const build = run(checks[0]);
      if (build.status !== 0) return refuse(failure(build));
      const after = bank();
      if (!rows.every(row => after.get(row.entryId)?.[row.field] === row.next)) return refuse('text did not reach the built game bank');
      let ledger;
      try {
        ledger = receiver.appendSuccessors({ text: ledgerText, rows, before, after, baseline, expansion, approvals, signature: entrySignature });
      } catch (error) { return refuse(error.message); }
      if (ledger) { candidate[receiver.SUCCESSORS] = ledger; fs.writeFileSync(file(receiver.SUCCESSORS), ledger); }
      for (const check of checks.slice(1)) {
        const result = run(check);
        if (result.status !== 0) return refuse(failure(result));
      }
      Object.assign(state, { files: candidate, mirrored: mirror.mirrored });
      return true;
    } finally { reset(); }
  };
  const isolate = rows => {
    const quick = receiver.isolate(rows, part => probe(part, QUICK));
    if (!quick.good.length || probe(quick.good, CHECKS)) return { ...quick, ...state, details };
    const full = receiver.isolate(quick.good, part => probe(part, CHECKS));
    return { good: full.good, bad: [...quick.bad, ...full.bad], ...state, details };
  };
  return { isolate };
}

function withWorktree(base, action) {
  const directory = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'clue-receiver-')), 'candidate');
  git(['worktree', 'add', '-q', '--detach', directory, base]);
  try {
    fs.symlinkSync(path.join(root, 'node_modules'), path.join(directory, 'node_modules'));
    return action(directory);
  } finally { git(['worktree', 'remove', '--force', directory]); }
}

async function openPulls(request) {
  const pulls = [];
  for (let page = 1; ; page++) {
    const rows = await request('/pulls?state=open&per_page=100&page=' + page);
    demand(Array.isArray(rows), 'Open pull request inventory failed');
    pulls.push(...rows);
    if (rows.length < 100) return pulls;
  }
}

// Read drafts, approvals and open PRs against one exact main revision.
async function inventory({ request, base = git(['rev-parse', 'HEAD']).trim() }) {
  demand(git(['rev-parse', 'HEAD']).trim() === base && (await request('/git/ref/heads/main')).object.sha === base, 'Start from the exact current main');
  const pulls = await openPulls(request);
  // Fetch without a stored credential; the repository is public. Use exact head
  // commits: GitHub's own refs/pull/N/head can lag behind the branch.
  git(['fetch', '-q', '--no-tags', '--prune', 'origin', '+refs/heads/' + receiver.REF_PREFIX + '*:refs/remotes/origin/' + receiver.REF_PREFIX + '*']);
  if (pulls.length) git(['fetch', '-q', '--no-tags', 'origin', ...pulls.map(pull => '+' + pull.head.sha + ':refs/clue-receiver/pull/' + pull.number)]);
  const show = file => git(['show', base + ':' + file]);
  const approvals = receiver.readApprovals(show(receiver.APPROVALS));
  const selection = receiver.selectClues({
    drafts: readDrafts(), catalog: readCatalog(root), approvals, reservations: openReservations(pulls),
    reviews: Object.fromEntries(receiver.LANGUAGES.map(language => [language, JSON.parse(show(receiver.reviewPath(language)))])),
    launch: JSON.parse(show(receiver.LAUNCH)), successors: JSON.parse(show(receiver.SUCCESSORS)),
  });
  return { base, pulls, approvals, selection };
}

async function plan(output, env = process.env) {
  demand(env.GH_TOKEN, 'Missing read token');
  const { base, pulls, approvals, selection } = await inventory({ request: api(env.GH_TOKEN) });
  let prepared = null;
  const active = pulls.find(pull => pull.head.ref.startsWith(receiver.BRANCH_PREFIX));
  let refresh = null, chosen;
  if (active) {
    const manifest = receiver.readManifest(active);
    if (manifest.base !== base || manifest.head !== active.head.sha) {
      refresh = { pr: active.number, head: active.head.sha };
      const rows = selection.ready.filter(row => manifest.changes.some(change => change.id === row.id && change.draft.blob === row.blob));
      demand(rows.length, 'No row in the open clue package is ready any more: #' + active.number);
      chosen = { language: manifest.language, rows };
    }
  } else chosen = receiver.choosePackage(selection.ready);
  if (chosen) {
    withWorktree(base, directory => {
      const { good, bad, files, mirrored, details } = prober({ directory, language: chosen.language, approvals }).isolate(chosen.rows);
      selection.ready = selection.ready.filter(row => !bad.includes(row));
      selection.held.push(...bad.map(row => ({ ...row, reason: 'fails-content-build', detail: details.get(row.id) })));
      if (good.length) prepared = receiver.buildPlan({ base, language: chosen.language, rows: good, files, mirrored });
      if (prepared && refresh) prepared.refresh = refresh;
    });
  }
  const report = {
    state: active && !refresh ? 'open-clue-pr-exists' : refresh && prepared ? 'package-needs-current-main' : prepared ? 'package-prepared' : 'nothing-ready', base, ...(active && { pr: active.number }),
    ...receiver.summarize(selection), prepared: prepared?.changes.length ?? 0,
    // Exact values that an independent reviewer has to repeat in clueApprovals.
    heldRows: selection.held.map(({ ref, blob, entryId, field, reason, detail, holds }) => ({ ref, blob, entryId, field, reason, detail, holds })),
  };
  fs.writeFileSync(output, JSON.stringify({ report, plan: prepared }, null, 2) + '\n');
  const { heldRows, ...short } = report;
  console.log(JSON.stringify(short, null, 2));
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, 'prepared=' + (prepared ? 'true' : 'false') + '\n');
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, '### Ledtrådsmottagare\n\n```json\n' + JSON.stringify(short, null, 2) + '\n```\n');
  return report;
}

async function open(input, env = process.env) {
  if (env.GITHUB_REPOSITORY !== repository || env.GITHUB_REF !== 'refs/heads/main' || env.BLOMKAMPEN_CLUE_RECEIVER_ENABLED !== 'true') {
    console.log(JSON.stringify({ state: 'disabled', wrote: false }));
    return { state: 'disabled', wrote: false };
  }
  demand(env.BLOMKAMPEN_PUBLICATION_TOKEN, 'Missing scoped publication identity');
  const saved = JSON.parse(fs.readFileSync(input, 'utf8'));
  if (!saved.plan) return { state: 'nothing-ready', wrote: false };
  demand(saved.plan.base === env.GITHUB_SHA, 'Plan was not prepared from this exact main revision');
  const result = await receiver.openPullRequest({ plan: saved.plan, request: api(env.BLOMKAMPEN_PUBLICATION_TOKEN) });
  console.log(JSON.stringify(result));
  return result;
}

if (require.main === module) {
  const [mode, file] = process.argv.slice(2);
  const action = file && { '--plan': plan, '--open': open }[mode];
  if (!action) { console.error('Usage: --plan <file> | --open <file>'); process.exitCode = 2; }
  else action(file).catch(error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = { request, CHECKS, api, inventory, open, openReservations, prober, readCatalog, readDrafts, withWorktree };
