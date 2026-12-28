'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { build, packName, readList, speechKey, unpack } = require('./fetch-private-audio.cjs');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const commit = 'a'.repeat(40), bytes = Buffer.from('ljud');
const effect = { effect: 'cow', path: 'spel/effekter/cow.mp3', sha256: sha(bytes) };
const speech = { language: 'sv', text: 'Hunden sover.', path: 'azure/sv-SE/sv-1.mp3', sha256: sha(Buffer.from('tal')) };
const { execFileSync } = require('node:child_process');
// A real package, packed like the one from GitHub.
const pack = files => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'package-'));
  try {
    for (const [name, content] of files) { const target = path.join(folder, 'owner-repo-abc', name); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, content); }
    return execFileSync('tar', ['--format=pax', '-cz', '-C', folder, 'owner-repo-abc'], { maxBuffer: 1e8 });
  } finally { fs.rmSync(folder, { recursive: true, force: true }); }
};
const archive = pack([[effect.path, bytes], [speech.path, 'tal'], ['another.zip', 'x']]);
const ok = async (url, options) => {
  assert(url.endsWith('/tarball/' + commit)); assert.equal(options.headers.authorization, 'Bearer nyckel');
  return { ok: true, status: 200, arrayBuffer: async () => archive };
};
function project(files, run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'private-audio-'));
  fs.mkdirSync(path.join(root, 'content/audio'), { recursive: true }); fs.mkdirSync(path.join(root, 'src/content'), { recursive: true });
  fs.writeFileSync(path.join(root, 'content/audio/private-audio.json'), JSON.stringify({ sources: [{ commit, files }] }));
  return Promise.resolve(run(root, options => build({ root, log() {}, ...options }))).finally(() => fs.rmSync(root, { recursive: true, force: true }));
}
const index = root => path.join(root, 'src/content/private-audio.generated.json');

test('the real list is valid', () => assert(readList(JSON.parse(fs.readFileSync(path.join(__dirname, '../content/audio/private-audio.json'), 'utf8'))).length > 0));
test('approved files are fetched, checked and listed for the game', () => project([effect, speech], async (root, run) => {
  assert.deepEqual(await run({ key: 'nyckel', fetcher: ok }), { state: 'fetched', files: 2 });
  const list = JSON.parse(fs.readFileSync(index(root), 'utf8'));
  assert.deepEqual(fs.readFileSync(path.join(root, 'public', list.effects.cow)), bytes);
  assert.match(list.speech.sv['hunden sover.'], /^\/ljud\/[a-f0-9]{20}\.mp3#0-3$/);
}));
test('speech is stored several to a file and each recording can be cut out unchanged', () => {
  const said = [1, 2, 3, 4, 9].map(number => ({ language: number % 2 ? 'sv' : 'en', text: 'ord ' + number, path: `azure/x/sv-1-000${number}.mp3`, body: 'ljud nummer ' + 'x'.repeat(number) + number }));
  const files = said.map(({ body, ...file }) => ({ ...file, sha256: sha(Buffer.from(body)) }));
  const fetcher = async () => ({ ok: true, status: 200, arrayBuffer: async () => pack(said.map(file => [file.path, file.body])) });
  const cut = (root, url) => { const [, name, start, end] = /^(\/ljud\/\w+\.mp3)#(\d+)-(\d+)$/.exec(url); return fs.readFileSync(path.join(root, 'public', name)).subarray(Number(start), Number(end)).toString(); };
  return project(files, async (root, run) => {
    await run({ key: 'nyckel', fetcher });
    const list = JSON.parse(fs.readFileSync(index(root), 'utf8'));
    for (const file of said) assert.equal(cut(root, list.speech[file.language][file.text]), file.body);
    assert.equal(fs.readdirSync(path.join(root, 'public/ljud')).length, 3);
  });
});
test('a new recording never moves the earlier ones to another file', () => {
  const name = path => packName({ path });
  assert.equal(name('azure/sv-SE/sv-auto-002-0444.mp3'), name('azure/sv-SE/sv-auto-002-0447.mp3'));
  assert.notEqual(name('azure/sv-SE/sv-auto-002-0444.mp3'), name('azure/sv-SE/sv-auto-002-0448.mp3'));
  assert.notEqual(name('azure/sv-SE/sv-auto-002-0444.mp3'), name('azure/sv-SE/sv-auto-003-0444.mp3'));
  assert.equal(name('azure/sv-SE/sv-listen-intro.mp3'), 'azure/sv-SE/sv-listen-intro.mp3');
});
test('without the key the game is built without recordings, also after an earlier fetch', () => project([effect], async (root, run) => {
  await run({ key: 'nyckel', fetcher: ok });
  assert.deepEqual(await run({ key: undefined, fetcher: () => assert.fail('fetched') }), { state: 'without-key' });
  assert(!fs.existsSync(index(root)) && !fs.existsSync(path.join(root, 'public/ljud')));
}));
test('the published game is never built without its recordings', () => project([effect], async (root, run) => {
  await assert.rejects(run({ key: undefined, production: true, fetcher: () => assert.fail('fetched') }), /READ_KEY is missing/);
  assert.equal((await run({ key: 'nyckel', production: true, fetcher: ok })).state, 'fetched');
}));
test('thousands of recordings are one request, also with long names', () => {
  const long = 'azure/' + 'mapp/'.repeat(30) + 'ljud.mp3';
  assert.equal(unpack(pack([[long, 'x'], ['tom.mp3', '']])).get(long).toString(), 'x');
  return project([effect, speech], async (root, run) => {
    let calls = 0;
    await run({ key: 'nyckel', fetcher: (...input) => { calls++; return ok(...input); } });
    assert.equal(calls, 1);
  });
});
test('a missing recording stops the build', () => project([{ ...effect, path: 'spel/effekter/horse.mp3' }], async (root, run) => {
  await assert.rejects(run({ key: 'nyckel', fetcher: ok }), /missing/);
}));
test('a full stop after one word is the same recording, in a sentence it is not', () => {
  assert.equal(speechKey(' Banan. '), 'banan');
  assert.equal(speechKey('Hunden sover.'), 'hunden sover.');
});
test('another file than the approved one stops the build', () => project([{ ...effect, sha256: 'b'.repeat(64) }], async (root, run) => {
  await assert.rejects(run({ key: 'nyckel', fetcher: ok }), /differs from the approved/);
  assert(!fs.existsSync(index(root)));
}));
test('a refused key stops at once and is never shown', () => project([effect], async (root, run) => {
  let calls = 0;
  await assert.rejects(run({ key: 'hemlig', fetcher: async () => { calls++; return { ok: false, status: 401 }; } }), error => /HTTP 401/.test(error.message) && !/hemlig/.test(error.message));
  assert.equal(calls, 1);
}));
test('a short network problem is retried', () => project([effect], async (root, run) => {
  let calls = 0;
  await run({ key: 'nyckel', fetcher: async (url, options) => { if (++calls === 1) throw new TypeError('fetch failed'); return ok(url, options); } });
  assert.equal(calls, 2);
}));
for (const [name, files] of [['a path outside', [{ ...effect, path: '../x.mp3' }]], ['a query in the path', [{ ...effect, path: 'a.mp3?ref=main' }]], ['the same effect twice', [effect, effect]],
  ['the same text twice', [speech, { ...speech, text: 'hunden sover. ' }]], ['an unknown field', [{ ...effect, extra: 1 }]]])
  test('a list with ' + name + ' is refused', () => assert.throws(() => readList({ sources: [{ commit, files }] })));
test('a branch name instead of an exact commit is refused', () => assert.throws(() => readList({ sources: [{ commit: 'main', files: [effect] }] })));
test('private recordings can not be committed', () => {
  const ignored = fs.readFileSync(path.join(__dirname, '../.gitignore'), 'utf8').split('\n');
  assert(ignored.includes('/public/ljud/') && ignored.includes('/src/content/private-audio.generated.json'));
});
