'use strict';

const path = require('node:path');
const {execFileSync} = require('node:child_process');

const TRUSTED_REPOSITORY = 'JGrunander/blomkampen';
const DATA_PATH = 'src/content/shareCategoryCopy.json';
const MAX_FILE_BYTES = 4096;
const MAX_TEXT_LENGTH = 240;
const TEXT_KEYS = Object.freeze({
  difficultyChangeLabel: ['sv', 'en'],
  difficultyHelp: ['sv', 'en'],
});
const ROUTES = Object.freeze(['/', '/dela/alla-ord']);

function fail(message) {
  throw new Error(message);
}

function exactKeys(value, keys, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).sort().join(',') !== [...keys].sort().join(',')) {
    fail(`${label} has an invalid shape`);
  }
}

function isCanonicalJson(text, data) {
  return `${JSON.stringify(data, null, 2)}\n` === text;
}

function validatePlainText(value, label) {
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_TEXT_LENGTH ||
      value.trim() !== value || /[\p{Cc}\p{Cf}\p{Cs}\ufffd]/u.test(value) ||
      /[<>{}]/u.test(value) ||
      /(?:`|=>|\/\*|\*\/|\/\/|;)/u.test(value) ||
      /\b(?:alert|eval|function|window|document|import|export)\s*(?:\(|\.|=)/iu.test(value) ||
      /\b(?:style|script|option|href|src|on[a-z]+)\s*=/iu.test(value) ||
      /(?:https?:\/\/|ftp:\/\/|www\.|mailto:|data:|javascript:)/iu.test(value) ||
      /[\w.+-]+@[\w.-]+\.[a-z]{2,}/iu.test(value) ||
      /\b(?:\d{1,3}\.){3}\d{1,3}\b/u.test(value) ||
      /\b(?:localhost|127\.0\.0\.1)(?::\d+)?\b/iu.test(value) ||
      /\b(?:lösenord|password|passphrase|secret|api[-\s]?key|access[-\s]?token|credential|hemlighet)\b/iu.test(value) ||
      /\b(?:ange|skriv|mata|inmatning av)\b.{0,20}\b(?:lösenord|password|passphrase|secret|hemlighet|token)\b/iu.test(value) ||
      /(?:^|\s)[\p{L}\d-]+(?:\.[\p{L}\d-]+)+(?:\/\S*)?(?=$|[\s,!?])/iu.test(value)) {
    fail(`${label} must be bounded plain display text`);
  }
}

function parseTextData(text, label = 'text data') {
  if (typeof text !== 'string' || Buffer.byteLength(text, 'utf8') > MAX_FILE_BYTES ||
      text.includes('\ufffd')) {
    fail(`${label} is oversized or invalid UTF-8`);
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    fail(`${label} is invalid JSON`);
  }
  if (!isCanonicalJson(text, data)) fail(`${label} is not canonical JSON or contains duplicate keys`);
  exactKeys(data, ['schemaVersion', 'texts'], label);
  if (data.schemaVersion !== 1) fail(`${label} has an unsupported schema version`);
  exactKeys(data.texts, Object.keys(TEXT_KEYS), `${label}.texts`);

  for (const [key, languages] of Object.entries(TEXT_KEYS)) {
    exactKeys(data.texts[key], languages, `${label}.texts.${key}`);
    for (const language of languages) {
      validatePlainText(data.texts[key][language], `${label}.texts.${key}.${language}`);
    }
  }
  return data;
}

function compareTextData(baseText, headText) {
  const base = parseTextData(baseText, 'base text data');
  const head = parseTextData(headText, 'candidate text data');
  const changes = [];
  for (const [key, languages] of Object.entries(TEXT_KEYS)) {
    for (const language of languages) {
      const before = base.texts[key][language];
      const after = head.texts[key][language];
      if (before !== after) changes.push({key, language, before, after});
    }
  }
  if (!changes.length) fail('candidate contains no approved text change');
  return changes;
}

function runGit(root, args, options = {}) {
  return execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 2 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  });
}

function verifyRefIdentity(root, base, head, expectedBase, expectedHead) {
  const shaPattern = /^[0-9a-f]{40}$/u;
  if (![base, head, expectedBase, expectedHead].every(sha => shaPattern.test(sha)) ||
      base === head || base !== expectedBase || head !== expectedHead) {
    fail('stale or unexpected base/head; create a fresh review');
  }
  for (const sha of [base, head]) {
    if (runGit(root, ['rev-parse', `${sha}^{commit}`]).trim() !== sha) {
      fail(`exact commit unavailable: ${sha}`);
    }
  }
}

function verifyExactRefs(root, base, head, expectedBase, expectedHead) {
  verifyRefIdentity(root, base, head, expectedBase, expectedHead);
  try {
    runGit(root, ['merge-base', '--is-ancestor', base, head], {stdio: 'ignore'});
  } catch {
    fail('base is not an ancestor of candidate head');
  }
}

function readBlob(root, ref, file) {
  const output = execFileSync('git', ['show', `${ref}:${file}`], {
    cwd: root,
    encoding: 'buffer',
    maxBuffer: MAX_FILE_BYTES + 1,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (output.length > MAX_FILE_BYTES) fail(`oversized git blob: ${file}`);
  const decoded = output.toString('utf8');
  if (!Buffer.from(decoded, 'utf8').equals(output)) fail(`invalid UTF-8 git blob: ${file}`);
  return decoded;
}

function fileMode(root, ref, file) {
  const rows = runGit(root, ['--literal-pathspecs', 'ls-tree', '-z', ref, '--', file])
    .split('\0').filter(Boolean);
  if (rows.length !== 1) fail(`missing or ambiguous tree entry: ${file}`);
  const [metadata, treePath] = rows[0].split('\t');
  if (treePath !== file) fail(`tree path mismatch: ${file}`);
  return metadata.split(' ')[0];
}

function readTextDiff(root, base, head) {
  const rows = runGit(root, [
    'diff', '--name-status', '--no-renames', '-z', base, head,
  ]).split('\0').filter(Boolean);
  if (rows.length !== 2 || rows[0] !== 'M' || rows[1] !== DATA_PATH) {
    fail('candidate diff must modify only the approved UI text JSON file');
  }
  if (fileMode(root, base, DATA_PATH) !== '100644' ||
      fileMode(root, head, DATA_PATH) !== '100644') {
    fail('approved UI text file must remain a regular non-executable file');
  }
  const baseText = readBlob(root, base, DATA_PATH);
  const headText = readBlob(root, head, DATA_PATH);
  return {baseText, headText, changes: compareTextData(baseText, headText)};
}

function classifyDiff(root, base, head, expectedBase, expectedHead) {
  verifyRefIdentity(root, base, head, expectedBase, expectedHead);
  const rows = runGit(root, [
    'diff', '--name-status', '--no-renames', '-z', base, head,
  ]).split('\0').filter(Boolean);
  if (rows.length % 2 !== 0) fail('incomplete git diff');
  const files = [];
  for (let index = 0; index < rows.length; index += 2) {
    files.push({status: rows[index], path: rows[index + 1]});
  }
  const textPackage = files.length === 1 &&
    files[0].status === 'M' && files[0].path === DATA_PATH;
  if (textPackage) verifyExactRefs(root, base, head, expectedBase, expectedHead);
  return {
    classification: textPackage ? 'text-package' : 'not-text-package',
    files,
  };
}

function assertTrustedRunner(root, base) {
  for (const file of ['scripts/ui-text-policy.cjs', 'scripts/ui-text-probe.cjs']) {
    const trusted = execFileSync('git', ['show', `${base}:${file}`], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const local = require('node:fs').readFileSync(path.resolve(root, file), 'utf8');
    if (trusted !== local) fail(`runner is not identical to trusted base: ${file}`);
  }
}

function runDataPolicy(root, base, head, expectedBase, expectedHead) {
  verifyExactRefs(root, base, head, expectedBase, expectedHead);
  assertTrustedRunner(root, base);
  return {base, head, ...readTextDiff(root, base, head)};
}

function validateDataDiff(files) {
  if (!Array.isArray(files) || files.length !== 1) fail('expected one approved data file');
  const [file] = files;
  if (!file || file.path !== DATA_PATH || file.status !== 'modified' ||
      typeof file.before !== 'string' || typeof file.after !== 'string') {
    fail('only a modification to the approved UI text JSON file is allowed');
  }
  return compareTextData(file.before, file.after);
}

function validateDispatchPull(pull, expected) {
  const {number, repository, base, head} = expected;
  const shaPattern = /^[0-9a-f]{40}$/u;
  if (!Number.isSafeInteger(number) || number < 1 ||
      repository !== TRUSTED_REPOSITORY ||
      !shaPattern.test(base) || !shaPattern.test(head) || base === head ||
      pull?.number !== number || pull?.state !== 'open' || pull?.merged_at ||
      pull.base?.ref !== 'main' || pull.base?.sha !== base ||
      pull.base?.repo?.full_name !== repository ||
      pull.head?.sha !== head || pull.head?.repo?.full_name !== repository) {
    fail('dispatch must identify the exact open same-repository PR targeting current main');
  }
  return {
    number,
    base: {ref: 'main', sha: base, repo: {full_name: repository}},
    head: {sha: head, repo: {full_name: repository}},
  };
}

function validateDispatchRefs(output, number, base, head) {
  const expectedRefs = new Map([
    ['refs/heads/main', base],
    [`refs/pull/${number}/head`, head],
  ]);
  if (typeof output !== 'string' || !Number.isSafeInteger(number) || number < 1 ||
      !/^[0-9a-f]{40}$/u.test(base) || !/^[0-9a-f]{40}$/u.test(head)) {
    fail('invalid exact refs supplied to dispatch verifier');
  }
  const liveRefs = new Map();
  for (const row of output.split('\n').filter(Boolean)) {
    const match = row.match(/^([0-9a-f]{40})\t(refs\/heads\/main|refs\/pull\/[1-9][0-9]*\/head)$/u);
    if (!match || liveRefs.has(match[2])) fail('malformed or duplicate live dispatch ref');
    liveRefs.set(match[2], match[1]);
  }
  if (liveRefs.size !== expectedRefs.size) fail('incomplete live dispatch refs');
  if (liveRefs.get('refs/heads/main') !== base ||
      liveRefs.get(`refs/pull/${number}/head`) !== head) {
    fail('dispatch PR refs changed or do not match the requested exact SHAs');
  }
}

async function createDispatchEvent(root, numberInput, base, head, repository) {
  if (typeof numberInput !== 'string' || !/^[1-9][0-9]*$/u.test(numberInput)) {
    fail('invalid pull request number');
  }
  const number = Number(numberInput);
  if (!Number.isSafeInteger(number)) fail('invalid pull request number');
  const token = process.env.UI_TEXT_API_TOKEN;
  if (!token) fail('missing dispatch API token');
  const url = `https://api.github.com/repos/${TRUSTED_REPOSITORY}/pulls/${number}`;
  let response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'blomkampen-b1-text-policy',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    fail('could not verify dispatch PR');
  }
  if (!response.ok) fail(`could not verify dispatch PR (HTTP ${response.status})`);
  const pull = validateDispatchPull(await response.json(), {number, repository, base, head});
  const gitEnv = dispatchGitEnv(process.env);
  const output = runGit(root, [
    'ls-remote', 'origin', 'refs/heads/main', `refs/pull/${number}/head`,
  ], {env: gitEnv});
  validateDispatchRefs(output, number, base, head);
  return {pull_request: pull};
}

function dispatchGitEnv(processEnv) {
  const {UI_TEXT_API_TOKEN: unusedToken, ...gitEnv} = processEnv;
  return gitEnv;
}

module.exports = {
  DATA_PATH,
  MAX_FILE_BYTES,
  TRUSTED_REPOSITORY,
  ROUTES,
  TEXT_KEYS,
  assertTrustedRunner,
  compareTextData,
  classifyDiff,
  createDispatchEvent,
  dispatchGitEnv,
  parseTextData,
  runDataPolicy,
  validateDataDiff,
  validateDispatchPull,
  validateDispatchRefs,
  validatePlainText,
  verifyExactRefs,
};

if (require.main === module) {
  (async () => {
    try {
    const args = process.argv.slice(2);
    if (args[0] === '--verify-dispatch') {
      const [, number, base, head, repository] = args;
      const event = await createDispatchEvent(
        path.resolve(__dirname, '..'), number, base, head, repository,
      );
      process.stdout.write(`${JSON.stringify(event)}\n`);
      return;
    }
    const classify = args[0] === '--classify';
    const [base, head, expectedBase, expectedHead] = classify ? args.slice(1) : args;
    const root = path.resolve(__dirname, '..');
    if (classify) {
      const result = classifyDiff(root, base, head, expectedBase, expectedHead);
      process.stdout.write(`classification=${result.classification}\n`);
    } else {
      const result = runDataPolicy(root, base, head, expectedBase, expectedHead);
      process.stdout.write(
        `UI text data PASS: base=${base} head=${head} file=${DATA_PATH} changedValues=${result.changes.length}\n`,
      );
    }
  } catch (error) {
    process.stderr.write(`UI text data BLOCK: ${error.message}\n`);
    process.exitCode = 1;
  }
  })();
}
