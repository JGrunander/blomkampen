'use strict';
// Pictures for Språklekar from drafts/images/shared/<package>: check, look, add.
//   --plan <directory>                    check the files, copy them there and write granska.txt and ord.json
//   --apply <directory> --reviewer <who>  add the accepted ones; underkanda.json lists { "<number>": "<reason>" }
// ord.json says which word a picture belongs to: { "<number>": { "en": "surfboard" } }. An empty
// object is a picture for a sound effect with the same name. A picture never replaces another.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const intake = require('./exercise-intake.cjs');

const root = path.resolve(__dirname, '..');
const BANK = 'src/assets/bornholmslek/bildbank', WORDS = 'src/content/addedPictureWords.json', LINKS = 'src/content/soundPlayWordPictureIds.ts';
const LIMIT = 25, MAX_BYTES = 170000, SIZE = 384;
const demand = (ok, message) => { if (!ok) throw Error(message); };
const git = (args, encoding = 'utf8') => execFileSync('git', args, { cwd: root, encoding, maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

// Width and height of a WebP file, or null.
function webpSize(bytes) {
  if (bytes.length < 30 || bytes.toString('latin1', 0, 4) !== 'RIFF' || bytes.toString('latin1', 8, 12) !== 'WEBP') return null;
  const kind = bytes.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
  if (kind === 'VP8 ') return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') { const bits = bytes.readUInt32LE(21); return [1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff)]; }
  return null;
}
const idOf = name => /^spraklekar-([a-z0-9]+(?:-[a-z0-9]+)*)\.webp$/.exec(name)?.[1];

function problem({ name, bytes, expected }, taken) {
  const id = idOf(name), size = webpSize(bytes);
  if (!id) return 'fel filnamn';
  if (taken.has(id)) return 'bilden finns redan';
  if (!size) return 'inte en webp-bild';
  if (size[0] !== size[1] || size[0] < SIZE) return 'fel storlek: ' + size.join(' x ');
  if (bytes.length > MAX_BYTES) return 'för stor fil: ' + bytes.length;
  if (!expected) return 'saknas i manifestet';
  return createHash('sha256').update(bytes).digest('hex') === expected ? null : 'filen är inte den i manifestet';
}

// drafts: [{ ref, commit, files: [{ name, bytes, expected }] }]
function select({ drafts, bank, ledger }) {
  const seen = new Set(ledger.packages.filter(row => row.kind === 'pictures').map(row => row.commit)), taken = new Set(bank);
  const pictures = [], stopped = [];
  for (const draft of drafts) {
    if (seen.has(draft.commit)) continue;
    const rows = draft.files.map(file => ({ file, why: problem(file, taken) }));
    // A whole package at a time, so that the ledger can say that the package is finished.
    if (pictures.length && pictures.length + rows.filter(row => !row.why).length > LIMIT) break;
    for (const { file, why } of rows) {
      if (why) stopped.push({ ref: draft.ref, commit: draft.commit, name: file.name, why });
      else { taken.add(idOf(file.name)); pictures.push({ ref: draft.ref, commit: draft.commit, name: file.name, id: idOf(file.name), bytes: file.bytes }); }
    }
  }
  return { pictures, stopped };
}

function apply({ pictures, stopped, refused, words, bankWords, links, reviewer, date, ledger }) {
  demand(['claude', 'joakim', 'automatisk'].includes(reviewer), 'The reviewer must be claude, joakim or automatisk');
  const result = { files: [], words: structuredClone(links), ledger: structuredClone(ledger) }, numbers = new Set(Object.keys(refused)), packages = new Map();
  const rowFor = item => {
    if (!packages.has(item.commit)) packages.set(item.commit, { package: item.ref.split('/').at(-1), kind: 'pictures', ref: item.ref, commit: item.commit, reviewer, reviewedAt: date, accepted: [], rejected: {} });
    return packages.get(item.commit);
  };
  stopped.forEach(item => { rowFor(item).rejected[item.name] = item.why; });
  pictures.forEach((item, index) => {
    const number = String(index + 1), row = rowFor(item);
    if (numbers.delete(number)) { demand(refused[number], 'A refusal needs a reason: ' + number); row.rejected[item.name] = refused[number]; return; }
    demand(words[number] && typeof words[number] === 'object', 'Say in ord.json what the picture belongs to: ' + number + ' ' + item.id);
    for (const [language, word] of Object.entries(words[number])) {
      demand(['sv', 'en'].includes(language) && /^\p{Ll}[\p{Ll} -]*$/u.test(word), 'Invalid word for picture ' + number);
      demand(!Object.hasOwn(result.words[language], word) && !bankWords[language].has(word), 'The word already has a picture: ' + word);
      result.words[language][word] = item.id;
    }
    result.files.push(item);
    row.accepted.push(item.name);
  });
  demand(!numbers.size, 'Unknown picture number: ' + [...numbers].join(', '));
  result.ledger.packages.push(...packages.values());
  return result;
}

const readJson = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const bankIds = () => fs.readdirSync(path.join(root, BANK)).map(idOf).filter(Boolean);
function reviewedWords() {
  const text = fs.readFileSync(path.join(root, LINKS), 'utf8'), words = { sv: new Set(), en: new Set() };
  let language;
  for (const line of text.split('\n')) {
    language = /^ {2}"(sv|en)": \{/.exec(line)?.[1] ?? language;
    const word = /^ {4}"([^"]+)": "/.exec(line)?.[1];
    if (language && word) words[language].add(word);
  }
  return words;
}
function readDrafts() {
  git(['fetch', '-q', '--no-tags', '--prune', 'origin', '+refs/heads/drafts/images/shared/*:refs/remotes/origin/drafts/images/shared/*']);
  return git(['for-each-ref', '--sort=committerdate', '--format=%(refname:short)', 'refs/remotes/origin/drafts/images/shared']).trim().split('\n').filter(Boolean).map(name => {
    const ref = name.replace(/^origin\//, ''), home = 'docs/content-review/drafts/images/', own = ref.split('/').at(-1) + '/';
    const list = folder => git(['ls-tree', '--name-only', name, '--', folder]).trim().split('\n').filter(Boolean).map(file => file.slice(folder.length));
    // The deliveries use both places: with and without shared/.
    const folder = [home + 'shared/' + own, home + own].find(place => list(place).length) ?? home + 'shared/' + own, names = list(folder);
    let expected = new Map();
    try { const manifest = JSON.parse(git(['show', name + ':' + folder + 'manifest.json'])); expected = new Map((manifest.files ?? manifest.images).map(row => [row.filename, row.sha256])); } catch { /* every picture is then stopped as missing in the manifest */ }
    return { ref, commit: git(['rev-parse', name]).trim(), files: names.filter(file => file.endsWith('.webp')).map(file => ({ name: file, expected: expected.get(file), bytes: git(['show', name + ':' + folder + file], 'buffer') })) };
  });
}

const readState = () => ({ bank: bankIds(), ledger: readJson(intake.LEDGER), links: readJson(WORDS), bankWords: reviewedWords() });
/** Writes what apply() has decided. A picture never replaces another. */
function save(result) {
  for (const item of result.files) fs.writeFileSync(path.join(root, BANK, item.name), item.bytes, { flag: 'wx' });
  fs.writeFileSync(path.join(root, WORDS), JSON.stringify(result.words, null, 1) + '\n');
  fs.writeFileSync(path.join(root, intake.LEDGER), intake.serializeLedger(result.ledger));
}

function main(args) {
  const value = name => args.includes(name) ? args[args.indexOf(name) + 1] : undefined;
  if (value('--plan')) {
    const directory = path.resolve(value('--plan')), result = select({ drafts: readDrafts(), bank: bankIds(), ledger: readJson(intake.LEDGER) });
    fs.mkdirSync(path.join(directory, 'bilder'), { recursive: true });
    result.pictures.forEach((item, index) => fs.writeFileSync(path.join(directory, 'bilder', String(index + 1).padStart(2, '0') + '-' + item.name), item.bytes));
    fs.writeFileSync(path.join(directory, 'plan.json'), JSON.stringify({ pictures: result.pictures.map(({ bytes: _bytes, ...item }) => item), stopped: result.stopped }));
    fs.writeFileSync(path.join(directory, 'granska.txt'), result.pictures.map((item, index) => (index + 1) + ' ' + item.id + ' (' + item.ref + ')').join('\n') +
      result.stopped.map(item => '\n  stoppad: ' + item.name + ' – ' + item.why).join('') + '\n');
    console.log(result.pictures.length + ' bilder att titta på, ' + result.stopped.length + ' stoppade');
  } else if (value('--apply')) {
    const directory = path.resolve(value('--apply')), json = name => { const file = path.join(directory, name); demand(fs.existsSync(file), 'Look at every picture first and write ' + name); return JSON.parse(fs.readFileSync(file, 'utf8')); };
    const plan = json('plan.json'), bank = new Set(bankIds());
    const result = apply({ ...plan, refused: json('underkanda.json'), words: json('ord.json'), bankWords: reviewedWords(), links: readJson(WORDS), reviewer: value('--reviewer'),
      date: new Date().toISOString().slice(0, 10), ledger: readJson(intake.LEDGER) });
    for (const item of result.files) {
      demand(!bank.has(item.id), 'The picture already exists: ' + item.name);
      const number = String(plan.pictures.findIndex(row => row.id === item.id) + 1).padStart(2, '0');
      fs.copyFileSync(path.join(directory, 'bilder', number + '-' + item.name), path.join(root, BANK, item.name));
    }
    fs.writeFileSync(path.join(root, WORDS), JSON.stringify(result.words, null, 1) + '\n');
    fs.writeFileSync(path.join(root, intake.LEDGER), intake.serializeLedger(result.ledger));
    console.log(result.files.length + ' bilder tillagda');
  } else throw Error('Usage: --plan <directory> | --apply <directory> --reviewer <who>');
}
if (require.main === module) { try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; } }
module.exports = { apply, problem, readDrafts, readState, save, select, webpSize };
