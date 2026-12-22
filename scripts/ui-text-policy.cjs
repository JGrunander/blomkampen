'use strict';

const path = require('node:path');
const ts = require('typescript');

const DATA_PATH = 'qa/ui-text-policy/probe.json';
const SHA = /^[0-9a-f]{40}$/;

function fail(message) {
  throw new Error(message);
}

function exactKeys(value, keys, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).sort().join(',') !== [...keys].sort().join(',')) {
    fail(`${label} has an invalid shape`);
  }
}

function validateProbeData(data) {
  exactKeys(data, ['version', 'id', 'baseSha', 'headSha', 'sourcePath', 'routes', 'steps', 'cases'], 'probe');
  if (data.version !== 1 || data.id !== 'share-difficulty-copy-v1' ||
      !SHA.test(data.baseSha) || !SHA.test(data.headSha) || data.baseSha === data.headSha ||
      data.sourcePath !== 'src/components/ShareCategories.tsx' ||
      JSON.stringify(data.routes) !== JSON.stringify(['main-game', 'share-edition']) ||
      JSON.stringify(data.steps) !== JSON.stringify([
        'start-word-game',
        'open-category-menu',
        'open-share-section',
        'verify-difficulty-and-sharing',
      ]) ||
      !Array.isArray(data.cases) || data.cases.length !== 2) {
    fail('probe does not match the fixed share-copy scenario');
  }

  const expectedLanguages = ['sv', 'en'];
  for (let index = 0; index < expectedLanguages.length; index++) {
    const item = data.cases[index];
    exactKeys(item, ['language', 'textChanges'], `probe case ${index}`);
    if (item.language !== expectedLanguages[index] ||
        !Array.isArray(item.textChanges) || item.textChanges.length !== 2) {
      fail(`probe case ${index} has an invalid language or text change list`);
    }
    for (const change of item.textChanges) {
      exactKeys(change, ['before', 'after'], `probe case ${index} text change`);
      if (typeof change.before !== 'string' || typeof change.after !== 'string' ||
          !change.before.trim() || !change.after.trim() ||
          change.before.length > 500 || change.after.length > 500 ||
          change.before === change.after) {
        fail(`probe case ${index} has an invalid text change`);
      }
    }
  }
  return data;
}

function isJsxChildContainer(node) {
  return ts.isJsxExpression(node) &&
    (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent));
}

function isRenderedStringLiteral(node) {
  let child = node;
  let parent = child.parent;
  while (parent && (
    ts.isParenthesizedExpression(parent) ||
    (ts.isConditionalExpression(parent) &&
      (parent.whenTrue === child || parent.whenFalse === child))
  )) {
    child = parent;
    parent = parent.parent;
  }
  return parent && isJsxChildContainer(parent) && parent.expression === child;
}

function parseTsx(source, fileName) {
  if (source.includes('\0') || source.includes('\uFFFD')) fail(`binary or invalid UTF-8 source in ${fileName}`);
  const tree = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  if (tree.parseDiagnostics.length) fail(`invalid TSX syntax in ${fileName}`);
  return tree;
}

function collectTextNodes(tree) {
  const nodes = [];
  function visit(node) {
    if (ts.isJsxText(node)) nodes.push({node, kind: 'jsx', value: node.getText(tree)});
    else if (ts.isStringLiteral(node) && isRenderedStringLiteral(node)) {
      nodes.push({node, kind: 'string', value: node.text});
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return nodes;
}

function normalizeTextOnlyChange(before, after, fileName) {
  if (typeof before !== 'string' || typeof after !== 'string') {
    fail(`missing complete text for ${fileName}`);
  }

  const beforeTree = parseTsx(before, fileName);
  const afterTree = parseTsx(after, fileName);
  const left = collectTextNodes(beforeTree);
  const right = collectTextNodes(afterTree);
  if (left.length !== right.length || left.some((entry, index) => entry.kind !== right[index].kind)) {
    fail(`rendered text node structure changed in ${fileName}`);
  }

  const deltas = [];
  const replacements = [[], []];
  for (let index = 0; index < left.length; index++) {
    const a = left[index];
    const b = right[index];
    if (a.kind === 'string') {
      const beforeRaw = a.node.getText(beforeTree);
      const afterRaw = b.node.getText(afterTree);
      if (beforeRaw[0] !== afterRaw[0] ||
          beforeRaw[beforeRaw.length - 1] !== afterRaw[afterRaw.length - 1]) {
        fail(`string literal quoting changed in ${fileName}`);
      }
    }
    replacements[0].push({start: a.node.getStart(beforeTree), end: a.node.end, marker: `__UI_TEXT_${index}__`});
    replacements[1].push({start: b.node.getStart(afterTree), end: b.node.end, marker: `__UI_TEXT_${index}__`});
    if (a.value !== b.value) deltas.push({before: a.value, after: b.value});
  }

  const mask = (source, spans) => {
    let result = source;
    for (const span of spans.reverse()) {
      result = result.slice(0, span.start) + span.marker + result.slice(span.end);
    }
    return result;
  };
  if (mask(before, replacements[0]) !== mask(after, replacements[1])) {
    fail(`non-text source changed in ${fileName}`);
  }
  if (!deltas.length) fail(`no rendered text changed in ${fileName}`);
  return deltas;
}

function compareTextChanges(actual, expected) {
  const key = item => JSON.stringify([item.before, item.after]);
  const left = actual.map(key).sort();
  const right = expected.map(key).sort();
  if (left.length !== right.length || left.some((value, index) => value !== right[index])) {
    fail('probe text does not exactly match the rendered text delta');
  }
}

function validateChangeSet(files, probe) {
  validateProbeData(probe);
  if (!Array.isArray(files) || !files.length) fail('empty or incomplete diff');

  const sourceFiles = [];
  let probeFileCount = 0;
  const seen = new Set();
  for (const file of files) {
    if (!file || typeof file.path !== 'string' || seen.has(file.path)) fail('invalid or duplicate diff path');
    seen.add(file.path);
    if (file.path === DATA_PATH) {
      if (file.status !== 'added' && file.status !== 'modified') fail('probe data must be a regular text file');
      probeFileCount++;
      continue;
    }
    if (file.status !== 'modified') fail(`added, removed, renamed or unverified file: ${file.path}`);
    if (!file.path.startsWith('src/') || !/\.tsx$/.test(file.path) ||
        /(^|\/)(test|tests|__tests__)(\/|$)|\.(test|spec)\.tsx$/.test(file.path)) {
      fail(`unsupported file type or location: ${file.path}`);
    }
    sourceFiles.push(file);
  }

  if (probeFileCount !== 1 || sourceFiles.length !== 1 ||
      sourceFiles[0].path !== probe.sourcePath ||
      sourceFiles[0].status !== 'modified') {
    fail('a single tested TSX source and the single fixed probe data file are required');
  }

  const deltas = normalizeTextOnlyChange(
    sourceFiles[0].before,
    sourceFiles[0].after,
    sourceFiles[0].path,
  );
  const expected = probe.cases.flatMap(item => item.textChanges);
  compareTextChanges(deltas, expected);
  return {sourcePath: sourceFiles[0].path, textChanges: deltas.length};
}

function gitText(root, ref, file) {
  const {execFileSync} = require('node:child_process');
  return execFileSync('git', ['show', `${ref}:${file}`], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 2 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function gitMode(root, ref, file) {
  const {execFileSync} = require('node:child_process');
  const raw = execFileSync('git', ['--literal-pathspecs', 'ls-tree', '-z', ref, '--', file], {
    cwd: root,
    encoding: 'utf8',
  });
  const entries = raw.split('\0').filter(Boolean);
  if (entries.length !== 1) fail(`missing or ambiguous tree entry for ${file}`);
  const [metadata, returnedPath] = entries[0].split('\t');
  if (returnedPath !== file) fail(`tree path mismatch for ${file}`);
  return metadata.split(' ')[0];
}

function readGitDiff(root, base, head) {
  const {execFileSync} = require('node:child_process');
  if (!SHA.test(base) || !SHA.test(head) || base === head) fail('invalid or stale base/head SHA');
  const raw = execFileSync('git', ['diff', '--name-status', '--no-renames', '-z', base, head], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 2 * 1024 * 1024,
  }).split('\0').filter(Boolean);
  const files = [];
  for (let index = 0; index < raw.length; index += 2) {
    const status = raw[index];
    const filePath = raw[index + 1];
    if (!filePath || !['M', 'A', 'D'].includes(status)) fail('incomplete or unsupported git diff');
    const item = {
      path: filePath,
      status: status === 'M' ? 'modified' : status === 'A' ? 'added' : 'deleted',
    };
    if (item.status === 'modified') {
      if (gitMode(root, base, filePath) !== '100644' ||
          gitMode(root, head, filePath) !== '100644') {
        fail(`file type or mode changed: ${filePath}`);
      }
    } else if (item.status === 'added' && gitMode(root, head, filePath) !== '100644') {
      fail(`added file type or mode is unsupported: ${filePath}`);
    }
    if (item.status === 'modified') {
      item.before = gitText(root, base, filePath);
      item.after = gitText(root, head, filePath);
    }
    files.push(item);
  }
  const probe = JSON.parse(gitText(root, head, DATA_PATH));
  if (probe.baseSha !== base || probe.headSha !== head) fail('probe references do not match exact tested refs');
  return {files, probe};
}

function verifyExactRefs(root, base, head, expectedBase, expectedHead) {
  if (![base, head, expectedBase, expectedHead].every(value => SHA.test(value)) ||
      base !== expectedBase || head !== expectedHead) {
    fail('stale or unexpected base/head; create a fresh policy and probe');
  }
  const {execFileSync} = require('node:child_process');
  for (const sha of [base, head]) {
    const actual = execFileSync('git', ['rev-parse', `${sha}^{commit}`], {
      cwd: root,
      encoding: 'utf8',
    }).trim();
    if (actual !== sha) fail(`exact commit unavailable: ${sha}`);
  }
}

function verifyProbeOutput(baseByLanguage, candidateByLanguage, probe) {
  validateProbeData(probe);
  for (const item of probe.cases) {
    const baseText = baseByLanguage[item.language];
    const candidateText = candidateByLanguage[item.language];
    if (typeof baseText !== 'string' || typeof candidateText !== 'string') {
      fail(`probe failed to render ${item.language}`);
    }
    for (const change of item.textChanges) {
      if (!baseText.includes(change.before) || baseText.includes(change.after) ||
          !candidateText.includes(change.after) || candidateText.includes(change.before)) {
        fail(`before/after text mismatch for ${item.language}`);
      }
    }
    const shareLabel = item.language === 'sv' ? 'Dela valda kategorier' : 'Share selected categories';
    const qrLabel = item.language === 'sv' ? 'Visa QR-kod' : 'Show QR code';
    if (!baseText.includes(shareLabel) || !candidateText.includes(shareLabel) ||
        !baseText.includes(qrLabel) || !candidateText.includes(qrLabel)) {
      fail(`sharing controls changed or missing for ${item.language}`);
    }
  }
}

module.exports = {
  DATA_PATH,
  compareTextChanges,
  gitMode,
  normalizeTextOnlyChange,
  validateChangeSet,
  validateProbeData,
  verifyExactRefs,
  verifyProbeOutput,
};

if (require.main === module) {
  try {
    const [base, head, expectedBase, expectedHead] = process.argv.slice(2);
    const root = path.resolve(__dirname, '..');
    verifyExactRefs(root, base, head, expectedBase, expectedHead);
    const {files, probe} = readGitDiff(root, base, head);
    const result = validateChangeSet(files, probe);
    process.stdout.write(`Policy PASS: base=${base} head=${head} source=${result.sourcePath} textChanges=${result.textChanges}\n`);
  } catch (error) {
    process.stderr.write(`Policy BLOCK: ${error.message}\n`);
    process.exitCode = 1;
  }
}
