'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const a = require('./azure-audio.cjs');
const root = path.resolve(__dirname, '..');
const clips = n => Array.from({ length: n }, (_, i) => ({ id: 'sv-ord-' + (i + 1), voice: 'sofie', text: 'Ord ' + (i + 1) }));
const mp3 = Buffer.concat([Buffer.from('ID3'), Buffer.alloc(20000)]);
function memory(files = {}) {
  const saves = [];
  return { files, saves, read: name => files[name] ?? null, save(next, message) { Object.assign(files, next); saves.push([message, Object.keys(next)]); } };
}
const quiet = { log() {}, now: () => new Date('2026-12-26T12:00:00Z') };
const used = store => JSON.parse(store.files['azure/ledger.json']).months['2026-12'];

test('every order file is valid and fits within one month', () => {
  for (const name of fs.readdirSync(path.join(root, 'content/audio-orders'))) {
    const list = a.readOrder(JSON.parse(fs.readFileSync(path.join(root, 'content/audio-orders', name), 'utf8')), name.replace('.json', ''));
    assert(list.reduce((sum, clip) => sum + a.cost(clip), 0) < a.MONTHLY_CHARACTERS);
  }
});
test('voices, speed and pauses are fixed by the code', () => {
  assert.equal(a.ssml({ voice: 'sofie', text: 'Hur många ord hör du? … Hunden sover.' }),
    '<speak version="1.0" xml:lang="sv-SE" xmlns="http://www.w3.org/2001/10/synthesis"><voice name="sv-SE-SofieNeural"><prosody rate="-10%">Hur många ord hör du?<break time="450ms"/>Hunden sover.</prosody></voice></speak>');
  assert.match(a.ssml({ voice: 'sonia', text: 'Dogs bark.' }), /en-GB-SoniaNeural"><prosody rate="-35%"/);
  assert.match(a.ssml({ voice: 'mattias', text: 'brygga' }), /sv-SE-MattiasNeural/);
});
for (const [name, clip] of [['markup', { text: '<break/>' }], ['an unknown voice', { voice: 'annan' }], ['an inherited voice', { voice: 'constructor' }], ['a path as id', { id: '../x' }], ['an extra field', { rate: '0%' }], ['an empty part', { text: 'a … ' }]])
  test('an order with ' + name + ' is refused', () => assert.throws(() => a.readOrder({ orderId: 'x', clips: [{ ...clips(1)[0], ...clip }] }, 'x')));
test('the same id or the same text twice is refused', () => {
  const [one] = clips(1);
  assert.throws(() => a.readOrder({ orderId: 'x', clips: [one, { ...one, text: 'Annat' }] }, 'x'));
  assert.throws(() => a.readOrder({ orderId: 'x', clips: [one, { ...one, id: 'annat' }] }, 'x'));
});
test('characters are reserved before anything is sent', async () => {
  const store = memory(), list = clips(40);
  let sent = 0;
  const result = await a.run({ orderId: 'x', clips: list, store, ...quiet, speak: async body => { sent += [...body.replace(/<\/?(?:speak|voice)\b[^>]*>/g, '')].length; assert(used(store) >= sent); return mp3; } });
  assert.deepEqual(result, { made: 40, already: 0 });
  assert.equal(used(store), sent);
  assert.deepEqual(store.saves.map(([message]) => message.split(' ').slice(0, 2).join(' ')), ['Reserve 10', 'Add 10', 'Reserve 25', 'Add 25', 'Reserve 5', 'Add 5']);
});
test('an order that does not fit the month sends nothing', async () => {
  const list = clips(40), total = list.reduce((sum, clip) => sum + a.cost(clip), 0), store = memory();
  await assert.rejects(a.run({ orderId: 'x', clips: list, store, ...quiet, limit: total - 1, speak: () => assert.fail('sent') }), /Monthly cost stop/);
  assert.equal(store.saves.length, 0);
});
test('earlier use in the month counts, another month does not', () => {
  const list = clips(1), size = a.cost(list[0]);
  assert.throws(() => a.reserve({ months: { '2026-12': 10 } }, '2026-12', list, size), /Monthly cost stop/);
  assert.equal(a.reserve({ months: { '2026-11': 999 } }, '2026-12', list, size).months['2026-12'], size);
});
for (const text of ['{}', '{"months":{"2026-12":-5}}', '{"months":{"2026-12":"0"}}', 'trasig']) test('a damaged ledger stops everything: ' + text, () => assert.throws(() => a.readLedger(text)));
test('a failure stops the order after the first small group and keeps the reservation', async () => {
  const store = memory(); let calls = 0;
  await assert.rejects(a.run({ orderId: 'x', clips: clips(100), store, ...quiet, speak: async () => { calls++; throw Error('Azure returned HTTP 401'); } }), /401/);
  assert.equal(calls, 1);
  assert(used(store) > 0);
});
test('a failed save stops before the next clip is sent', async () => {
  const store = memory(); store.save = () => { throw Error('rejected'); };
  await assert.rejects(a.run({ orderId: 'x', clips: clips(3), store, ...quiet, speak: () => assert.fail('sent') }), /rejected/);
});
test('a second run makes only what is missing, and an id never changes text', async () => {
  const store = memory(), list = clips(12); let calls = 0;
  const speak = async () => { calls++; return mp3; };
  await a.run({ orderId: 'x', clips: list.slice(0, 5), store, ...quiet, speak });
  assert.deepEqual(await a.run({ orderId: 'x', clips: list, store, ...quiet, speak }), { made: 7, already: 5 });
  assert.equal(calls, 12);
  await assert.rejects(a.run({ orderId: 'x', clips: [{ ...list[0], text: 'Nytt' }], store, ...quiet, speak }), /another text/);
});
test('clips are saved on their own branch of a real git repository, and a competing change stops', async () => {
  const os = require('node:os'), { execFileSync } = require('node:child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'azure-audio-')), remote = path.join(dir, 'remote.git');
  const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const folder = name => { const target = path.join(dir, name); fs.mkdirSync(target); return target; };
  try {
    git(dir, 'init', '-q', '--bare', '-b', 'main', remote);
    const seed = folder('seed');
    git(seed, 'init', '-q', '-b', 'main'); fs.writeFileSync(path.join(seed, 'README.md'), 'privat');
    git(seed, 'add', '.'); git(seed, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'start'); git(seed, 'push', '-q', remote, 'main');
    const main = git(remote, 'rev-parse', 'main'), url = 'file://' + remote, speak = async () => mp3;
    const first = a.gitStore(folder('one'), 'hemlig', url), stale = a.gitStore(folder('two'), 'hemlig', url);
    await a.run({ orderId: 'x', clips: clips(12), store: first, ...quiet, speak });
    assert.equal(git(remote, 'rev-parse', 'main'), main);
    assert.equal(git(remote, 'ls-tree', '-r', '--name-only', 'audio/azure', 'azure/').split('\n').length, 25);
    await assert.rejects(a.run({ orderId: 'x', clips: clips(3), store: stale, ...quiet, speak: () => assert.fail('sent') }));
    const again = a.gitStore(folder('three'), 'hemlig', url);
    assert.deepEqual(await a.run({ orderId: 'x', clips: clips(12), store: again, ...quiet, speak: () => assert.fail('sent') }), { made: 0, already: 12 });
    assert.doesNotMatch(fs.readFileSync(path.join(dir, 'one/.git/config'), 'utf8'), /hemlig|AUTHORIZATION/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
test('an answer that is not plausible audio is refused', () => {
  const [clip] = clips(1);
  assert.throws(() => a.checkAudio(Buffer.from('<html>'.repeat(3000)), clip));
  assert.throws(() => a.checkAudio(Buffer.from('ID3'), clip));
  assert.throws(() => a.checkAudio(Buffer.concat([mp3, Buffer.alloc(500000)]), clip));
});
test('a request is sent once, without following redirects, and hides the answer', async () => {
  let calls = 0;
  const speak = a.azure('k', 'swedencentral', async (url, options) => { calls++; assert.equal(options.redirect, 'error'); return { ok: false, status: 500 }; });
  await assert.rejects(speak('x'), /^Error: Azure returned HTTP 500$/);
  assert.equal(calls, 1);
});
test('no other workflow can use the Azure key', () => {
  const folder = path.join(root, '.github/workflows');
  assert.deepEqual(fs.readdirSync(folder).filter(name => /AZURE_SPEECH_KEY/.test(fs.readFileSync(path.join(folder, name), 'utf8'))), ['azure-audio.yml']);
});
test('the workflow runs only trusted main code, one order at a time, with least access', () => {
  const text = fs.readFileSync(path.join(root, '.github/workflows/azure-audio.yml'), 'utf8');
  assert.match(text, /github\.ref == 'refs\/heads\/main'/);
  assert.match(text, /^permissions:\n  contents: read\n/m);
  assert.match(text, /group: azure-audio\n  cancel-in-progress: false/);
  assert.match(text, /persist-credentials: false/);
  assert.doesNotMatch(text, /pull_request|run:.*\$\{\{|schedule:/);
});

test('single words can be given a pronunciation, and other recordings keep exactly the same request', () => {
  const plain = { id: 'a-1', voice: 'sonia', text: 'bow … arrow' }, said = { ...plain, id: 'a-2', say: { bow: 'bəʊ' } };
  assert(!a.ssml(plain).includes('phoneme'));
  assert(a.ssml(said).includes('<phoneme alphabet="ipa" ph="bəʊ">bow</phoneme><break time="450ms"/>arrow'));
  assert(a.cost(said) > a.cost(plain));
  assert.equal(a.readOrder({ orderId: 'x', clips: [said] }, 'x').length, 1);
  for (const say of [{}, null, { boat: 'bəʊt' }, { bow: '"/><x' }, { bow: '' }, { bow: 'BOW' }]) {
    assert.throws(() => a.readOrder({ orderId: 'x', clips: [{ ...plain, say }] }, 'x'), /Invalid pronunciation/, JSON.stringify(say));
  }
});
test('counts what Azure bills, and allows more only in December 2026', () => {
  assert.equal(a.cost({ text: 'sol', voice: 'sofie' }), '<prosody rate="-10%">sol</prosody>'.length);
  assert.deepEqual(['2026-11', '2026-12', '2027-01', '2027-12'].map(a.limitFor), [a.MONTHLY_CHARACTERS, 2900000, a.MONTHLY_CHARACTERS, a.MONTHLY_CHARACTERS]);
});
