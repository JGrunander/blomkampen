'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const policy = require('./ui-text-policy.cjs');

const probe = JSON.parse(fs.readFileSync(
  path.join(__dirname, '../qa/ui-text-policy/probe.json'),
  'utf8',
));
const referenceBase = '7fafd11270142c790cbd1cd1bc2ba3e56b4dac23';
const referenceHead = '9c521e73401135788db7af9648df8e0b6b0a91f8';
const target = probe.sourcePath;
const before = `export function Copy({sv}: {sv: boolean}) {
  return <section><label>{sv ? 'Old Swedish' : 'Old English'}</label>
    <p>{sv ? 'Old Swedish detail' : 'Old English detail'}</p><button>Share</button></section>;
}`;
const after = `export function Copy({sv}: {sv: boolean}) {
  return <section><label>{sv ? 'New Swedish' : 'New English'}</label>
    <p>{sv ? 'New Swedish detail' : 'New English detail'}</p><button>Share</button></section>;
}`;
const simpleProbe = {
  ...probe,
  cases: [
    {language: 'sv', textChanges: [
      {before: 'Old Swedish', after: 'New Swedish'},
      {before: 'Old Swedish detail', after: 'New Swedish detail'},
    ]},
    {language: 'en', textChanges: [
      {before: 'Old English', after: 'New English'},
      {before: 'Old English detail', after: 'New English detail'},
    ]},
  ],
};

function validFiles(updated = after) {
  return [
    {path: target, status: 'modified', before, after: updated},
    {path: policy.DATA_PATH, status: 'added'},
  ];
}

test('allows rendered JSX text including unchanged-condition sv/en branches', () => {
  assert.deepEqual(policy.validateChangeSet(validFiles(), simpleProbe), {
    sourcePath: target,
    textChanges: 4,
  });
});

test('allows JSXText changes but rejects an otherwise unchanged source', () => {
  const a = 'export const Copy = () => <p>Old copy</p>;';
  const b = 'export const Copy = () => <p>New copy</p>;';
  assert.equal(policy.normalizeTextOnlyChange(a, b, target).length, 1);
  assert.throws(() => policy.normalizeTextOnlyChange(a, a, target), /no rendered text changed/);
});

for (const [label, changed] of [
  ['attributes and URLs', after.replace('<button>', '<button title="New">')],
  ['keys', after.replace('<button>', '<button key="new">')],
  ['condition and logic', after.replace('sv ?', 'sv &&')],
  ['imports', `import './changed';\n${after}`],
  ['function behavior', after.replace('<button>Share</button>', '<button onClick={() => alert(1)}>Share</button>')],
  ['element structure', after.replace('<button>Share</button>', '<button>Share</button><a>Extra</a>')],
  ['comments and formatting', after.replace('return <section>', 'return  <section>')],
]) {
  test(`rejects ${label}`, () => {
    assert.throws(() => policy.normalizeTextOnlyChange(before, changed, target));
  });
}

test('rejects JSX string literals outside rendered JSX branches', () => {
  assert.throws(() => policy.normalizeTextOnlyChange(
    `const copy = 'Old'; export const Copy = () => <p>{copy}</p>;`,
    `const copy = 'New'; export const Copy = () => <p>{copy}</p>;`,
    target,
  ), /non-text source changed/);
});

test('rejects source deltas not exactly covered by schema-bound test data', () => {
  const falseProof = {
    ...simpleProbe,
    cases: simpleProbe.cases.map(item => ({
      ...item,
      textChanges: item.textChanges.map(change => ({...change, after: 'Unrelated approved copy'})),
    })),
  };
  assert.throws(() => policy.validateChangeSet(validFiles(after), falseProof), /does not exactly match/);
  assert.throws(() => policy.validateChangeSet(validFiles(after), {
    ...simpleProbe,
    steps: ['run-arbitrary-command'],
  }), /fixed share-copy scenario/);
  assert.throws(() => policy.validateChangeSet(validFiles(after), {
    ...simpleProbe,
    routes: ['https://example.invalid/'],
  }), /fixed share-copy scenario/);
  assert.throws(() => policy.validateChangeSet(validFiles(after), {
    ...simpleProbe,
    command: 'node -e process.exit(0)',
  }), /invalid shape/);
  assert.throws(() => policy.validateProbeData({
    ...simpleProbe,
    headSha: referenceHead,
  }), /invalid shape/);
});

for (const file of [
  {path: target, status: 'deleted'},
  {path: 'src/test/unsafe.tsx', status: 'modified', before, after},
  {path: '.github/workflows/release.yml', status: 'modified', before, after},
  {path: 'src/content/catalog/entries-00.json', status: 'modified', before, after},
  {path: target.replace('.tsx', '.js'), status: 'modified', before, after},
]) {
  test(`rejects unsupported diff entry ${file.path}`, () => {
    assert.throws(() => policy.validateChangeSet([
      file,
      {path: policy.DATA_PATH, status: 'added'},
    ], simpleProbe));
  });
}

test('rejects extra, missing, or mismatched probe data files', () => {
  assert.throws(() => policy.validateChangeSet([validFiles()[0]], simpleProbe), /single fixed probe data/);
  assert.throws(() => policy.validateChangeSet([
    ...validFiles(),
    {path: 'qa/ui-text-policy/second.json', status: 'added'},
  ], simpleProbe));
  assert.throws(() => policy.validateChangeSet([
    ...validFiles(),
    {path: 'src/components/Other.tsx', status: 'modified', before, after},
  ], simpleProbe), /single tested TSX source/);
});

test('requires a new exact base and head for every probe', () => {
  assert.throws(() => policy.verifyExactRefs(
    process.cwd(), referenceBase, referenceHead, '4a6dbc08e8b7932710a2f8400154ea70a8277d7b', referenceHead,
  ), /stale or unexpected/);
});

test('requires ordinary non-executable git blobs for both source snapshots', () => {
  assert.equal(policy.gitMode(process.cwd(), referenceBase, target), '100644');
  assert.equal(policy.gitMode(process.cwd(), referenceHead, target), '100644');
});

test('requires actual before and after output for each language and preserved controls', () => {
  const goodBase = {
    sv: 'Old Swedish Old Swedish detail Dela valda kategorier Visa QR-kod',
    en: 'Old English Old English detail Share selected categories Show QR code',
  };
  const goodCandidate = {
    sv: 'New Swedish New Swedish detail Dela valda kategorier Visa QR-kod',
    en: 'New English New English detail Allow difficulty changes Share selected categories Show QR code',
  };
  assert.doesNotThrow(() => policy.verifyProbeOutput(goodBase, goodCandidate, simpleProbe));
  assert.throws(() => policy.verifyProbeOutput({en: goodBase.en}, goodCandidate, simpleProbe), /failed to render sv/);
  assert.throws(() => policy.verifyProbeOutput({sv: '', en: goodBase.en}, goodCandidate, simpleProbe), /before\/after text mismatch/);
  assert.throws(() => policy.verifyProbeOutput(goodBase, {sv: 'New Swedish', en: goodCandidate.en}, simpleProbe), /before\/after text mismatch/);
  assert.throws(() => policy.verifyProbeOutput(goodBase, {
    ...goodCandidate,
    en: 'New English New English detail Allow difficulty changes',
  }, simpleProbe), /sharing controls changed/);
});
