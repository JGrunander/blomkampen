'use strict';

const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const policy = require('./ui-text-policy.cjs');

const initial = fs.readFileSync(
  path.join(__dirname, '../src/content/shareCategoryCopy.json'),
  'utf8',
);
const base = policy.parseTextData(initial, 'trusted base fixture');

function packageText(changes) {
  const texts = structuredClone(base.texts);
  for (const [key, values] of Object.entries(changes)) {
    Object.assign(texts[key], values);
  }
  return `${JSON.stringify({schemaVersion: 1, texts}, null, 2)}\n`;
}

const textPackageA = packageText({
  difficultyChangeLabel: {
    sv: 'Tillåt ändring av svårighetsgrad',
    en: 'Allow difficulty changes',
  },
  difficultyHelp: {
    sv: 'Om rutan inte är ikryssad är svårighetsgraden låst för den som spelar. Övning, språk och de här inställningarna följer med i både länken och QR-koden.',
    en: 'If the box is not checked, the difficulty level is locked for the player. The exercise, languages and these settings are included in both the link and QR code.',
  },
});
const textPackageB = packageText({
  difficultyHelp: {
    sv: 'Kryssa i rutan för att låta spelaren ändra svårighetsgraden.',
    en: 'Check the box to let players change the difficulty.',
  },
});
const missingKey = structuredClone(base);
delete missingKey.texts.difficultyHelp;
const missingKeyText = `${JSON.stringify(missingKey, null, 2)}\n`;

test('accepts two distinct text-only packages with the same unchanged policy', () => {
  const packageA = policy.validateDataDiff([
    {path: policy.DATA_PATH, status: 'modified', before: initial, after: textPackageA},
  ]);
  const packageB = policy.validateDataDiff([
    {path: policy.DATA_PATH, status: 'modified', before: initial, after: textPackageB},
  ]);
  assert.deepEqual(packageA.map(item => item.key), [
    'difficultyChangeLabel',
    'difficultyChangeLabel',
    'difficultyHelp',
    'difficultyHelp',
  ]);
  assert.deepEqual(packageB.map(item => item.key), ['difficultyHelp', 'difficultyHelp']);
  assert.ok(packageA[2].after.includes(packageA[2].before));
  assert.ok(packageA[3].after.includes(packageA[3].before));
  assert.notDeepEqual(packageA, packageB);
});

test('keeps the post-bootstrap component wired to the exact text keys', () => {
  const mainComponent = require('node:child_process').execFileSync(
    'git',
    ['show', '926a941c5dca7e6db64e20cd5622f6227baf073b:src/components/ShareCategories.tsx'],
    {cwd: path.resolve(__dirname, '..'), encoding: 'utf8'},
  );
  for (const [key, texts] of Object.entries(base.texts)) {
    for (const [language, value] of Object.entries(texts)) {
      assert.ok(
        mainComponent.includes(`shareCategoryCopy.texts.${key}.${language}`),
        `${key}.${language} should remain wired in the main component`,
      );
      assert.equal(typeof value, 'string');
    }
  }
});

for (const [label, invalid] of [
  ['empty text', textPackageA.replace('Tillåt ändring av svårighetsgrad', '')],
  ['URL', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'https://example.com')],
  ['email address', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'help@example.com')],
  ['domain address', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'visit example.com now')],
  ['password prompt', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'Ange ditt lösenord')],
  ['password word', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'Password required')],
  ['secret prompt', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'Write the secret here')],
  ['token prompt', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'Enter your access token')],
  ['markup', textPackageA.replace('Tillåt ändring av svårighetsgrad', '<script>alert(1)</script>')],
  ['code braces', textPackageA.replace('Tillåt ändring av svårighetsgrad', '{window.location}')],
  ['script expression', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'alert(1)')],
  ['style assignment', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'style=color')],
  ['option assignment', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'option=value')],
  ['control characters', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'New\ntext')],
  ['oversized text', textPackageA.replace('Tillåt ändring av svårighetsgrad', 'x'.repeat(241))],
  ['unknown key', textPackageA.replace('"difficultyHelp": {', '"script": {"sv": "x", "en": "x"},\n    "difficultyHelp": {')],
  ['removed key', missingKeyText],
  ['wrong language key', initial.replace(
    '"sv": "Låt spelaren öppna svårighetsinställningarna"',
    '"fr": "Texte"',
  )],
  ['unsupported schema', textPackageA.replace('"schemaVersion": 1', '"schemaVersion": 2')],
  ['duplicate key', textPackageA.replace('"difficultyChangeLabel": {', '"difficultyChangeLabel": {"sv":"dup","en":"dup"},\n    "difficultyChangeLabel": {')],
  ['non-canonical JSON', textPackageA.replaceAll('  ', ' ')],
  ['invalid JSON', textPackageA.slice(0, -2)],
]) {
  test(`rejects ${label}`, () => {
    assert.throws(() => policy.parseTextData(invalid));
  });
}

test('rejects invalid UTF-8, invalid Unicode and files over the fixed size limit', () => {
  assert.throws(() => policy.parseTextData('{"x":"\ufffd"}'));
  assert.throws(() => policy.parseTextData('x'.repeat(policy.MAX_FILE_BYTES + 1)));
  const invalidUtf8 = Buffer.from([0x7b, 0x22, 0x78, 0x22, 0x3a, 0x22, 0xff, 0x22, 0x7d]).toString('utf8');
  assert.throws(() => policy.parseTextData(invalidUtf8));
});

for (const file of [
  {path: 'src/components/ShareCategories.tsx', status: 'modified', before: 'old', after: 'style={{color:"red"}}'},
  {path: 'src/components/ShareCategories.tsx', status: 'modified', before: 'old', after: '<script>code</script>'},
  {path: 'src/components/ShareCategories.tsx', status: 'modified', before: 'old', after: '<option value="x">y</option>'},
  {path: 'src/index.css', status: 'modified', before: 'old', after: 'style'},
  {path: '.github/workflows/release.yml', status: 'modified', before: 'old', after: 'script'},
  {path: 'package.json', status: 'modified', before: 'old', after: 'new'},
  {path: 'package-lock.json', status: 'modified', before: 'old', after: 'new'},
  {path: 'scripts/test.cjs', status: 'modified', before: 'old', after: 'new'},
  {path: 'src/content/published.json', status: 'modified', before: 'old', after: 'new'},
  {path: 'src/content/shareCategoryCopy.json', status: 'added', before: initial, after: textPackageA},
  {path: 'src/content/shareCategoryCopy.json', status: 'deleted', before: initial, after: textPackageA},
  {path: 'src/content/shareCategoryCopy.js', status: 'modified', before: initial, after: textPackageA},
]) {
  test(`rejects code/config/file-type change ${file.path} (${file.status})`, () => {
    assert.throws(() => policy.validateDataDiff([file]));
  });
}

test('rejects missing, duplicate and extra diff entries', () => {
  const valid = {path: policy.DATA_PATH, status: 'modified', before: initial, after: textPackageA};
  assert.throws(() => policy.validateDataDiff([]));
  assert.throws(() => policy.validateDataDiff([valid, valid]));
  assert.throws(() => policy.validateDataDiff([valid, {path: 'src/App.tsx', status: 'modified'}]));
});

test('rejects stale exact refs and non-ancestor base', () => {
  const root = path.resolve(__dirname, '..');
  const baseSha = '926a941c5dca7e6db64e20cd5622f6227baf073b';
  const headSha = require('node:child_process').execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: root,
    encoding: 'utf8',
  }).trim();
  assert.throws(
    () => policy.verifyExactRefs(root, baseSha, headSha, '4a6dbc08e8b7932710a2f8400154ea70a8277d7b', headSha),
    /stale or unexpected/,
  );
  assert.throws(
    () => policy.verifyExactRefs(root, headSha, baseSha, headSha, baseSha),
    /base is not an ancestor/,
  );
});

test('binds a real git text-only candidate to exact refs and trusted base tools', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-text-policy-git-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, 'scripts'), {recursive: true});
  fs.mkdirSync(path.join(root, 'src/content'), {recursive: true});
  for (const file of ['scripts/ui-text-policy.cjs', 'scripts/ui-text-probe.cjs']) {
    fs.copyFileSync(path.resolve(__dirname, '..', file), path.join(root, file));
  }
  fs.writeFileSync(path.join(root, policy.DATA_PATH), initial);
  const git = (...args) => execFileSync('git', args, {cwd: root, stdio: 'ignore'});
  git('init', '--quiet');
  git('config', 'user.name', 'Policy test');
  git('config', 'user.email', 'policy-test@example.invalid');
  git('add', '.');
  git('commit', '--quiet', '-m', 'trusted base');
  const baseSha = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();

  fs.writeFileSync(path.join(root, policy.DATA_PATH), textPackageA);
  git('add', '.');
  git('commit', '--quiet', '-m', 'text-only candidate');
  const headSha = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
  const result = policy.runDataPolicy(root, baseSha, headSha, baseSha, headSha);
  assert.equal(result.changes.length, 4);
  assert.throws(
    () => policy.runDataPolicy(root, baseSha, headSha, baseSha, baseSha),
    /stale or unexpected/,
  );

  fs.writeFileSync(path.join(root, 'src/content/other.json'), '{}\n');
  git('add', '.');
  git('commit', '--quiet', '-m', 'unrelated candidate file');
  const unsafeHead = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
  assert.throws(
    () => policy.runDataPolicy(root, baseSha, unsafeHead, baseSha, unsafeHead),
    /only the approved UI text JSON file/,
  );

  fs.rmSync(path.join(root, 'src/content/other.json'));
  fs.chmodSync(path.join(root, policy.DATA_PATH), 0o755);
  git('add', '.');
  git('commit', '--quiet', '-m', 'executable text file');
  const executableHead = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
  assert.throws(
    () => policy.runDataPolicy(root, baseSha, executableHead, baseSha, executableHead),
    /regular non-executable file/,
  );
});
