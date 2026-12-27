'use strict';
// New words for Blomkampen from drafts/vocabulary/(sv|en)/<package>: check, read, add.
//   --plan <directory>                    write granska.txt and plan.json
//   --apply <directory> --reviewer <who>  add the accepted ones; underkanda.json lists { "<number>": "<reason>" }
// A new word joins the meaning of a word that the game already has in another language, so its
// categories and the clues in other languages follow. added-words.cjs has the final rules.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const intake = require('./exercise-intake.cjs');
const { apply: join } = require('./added-words.cjs');

const root = path.resolve(__dirname, '..');
const ADDED = 'content/source/added-words.json', LEVELS = 'src/content/word-levels.json', LIMIT = 100;
const demand = (ok, message) => { if (!ok) throw Error(message); };
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

function toRow(entry, language) {
  const peer = entry.peerEntryId ?? entry[(language === 'en' ? 'sv' : 'en') + 'EntryId'], word = entry.displayWord;
  if (typeof peer !== 'string' || typeof word !== 'string' || entry.language !== language || ![entry.hint, entry.vagueHint].every(text => typeof text === 'string' && text.trim())) return null;
  const other = language === 'en' ? 'sv' : 'en';
  const also = (entry.acceptedAnswers ?? []).filter(answer => answer !== word);
  return { entryId: peer.endsWith('.' + other) ? peer.slice(0, -other.length) + language : peer + '.' + language, peer, language, word, hint: entry.hint.trim(), vagueHint: entry.vagueHint.trim(),
    level: ['easy', 'medium', 'hard'].includes(entry.difficulty) ? entry.difficulty : 'medium', ...(also.length ? { alsoAccepted: also } : {}) };
}

// bank: the published words. Every row is tried with the same rules as the build.
function select({ drafts, bank, ledger, limit = LIMIT }) {
  const seen = new Set(ledger.packages.map(row => row.blob)), copy = { entries: [...bank.entries] }, words = [], stopped = [];
  for (const draft of drafts) {
    if (seen.has(draft.blob)) continue;
    let entries;
    try { entries = JSON.parse(draft.text).entries; } catch { entries = null; }
    if (!Array.isArray(entries)) { stopped.push({ ref: draft.ref, blob: draft.blob, language: draft.language, word: 'paketet', why: 'går inte att läsa' }); continue; }
    if (words.length && words.length + entries.length > limit) break;
    for (const entry of entries) {
      const row = toRow(entry ?? {}, draft.language), item = { ref: draft.ref, blob: draft.blob, language: draft.language };
      if (!row) { stopped.push({ ...item, word: entry?.displayWord ?? '?', why: 'okänt format' }); continue; }
      if (copy.entries.some(known => known.language === row.language && known.reviewStatus === 'published' && known.exerciseType === 'vocabulary' && known.displayWord === row.word)) {
        stopped.push({ ...item, word: row.word, why: 'ordet finns redan' }); continue;
      }
      try { join(copy, [row]); words.push({ ...item, row }); } catch (error) { stopped.push({ ...item, word: row.word, why: error.message }); }
    }
  }
  return { words, stopped };
}

function apply({ words, stopped, refused, reviewer, date, added, levels, ledger }) {
  demand(['claude', 'joakim'].includes(reviewer), 'The reviewer must be claude or joakim');
  const result = { added: [...added], levels: structuredClone(levels), ledger: structuredClone(ledger), count: 0 }, numbers = new Set(Object.keys(refused)), packages = new Map();
  const rowFor = item => {
    if (!packages.has(item.blob)) packages.set(item.blob, { package: item.ref.split('/').at(-1), kind: 'words', ref: item.ref, blob: item.blob, language: item.language, reviewer, reviewedAt: date, accepted: [], rejected: {} });
    return packages.get(item.blob);
  };
  stopped.forEach(item => { rowFor(item).rejected[item.word] = item.why; });
  words.forEach((item, index) => {
    const number = String(index + 1), record = rowFor(item);
    if (numbers.delete(number)) { demand(refused[number], 'A refusal needs a reason: ' + number); record.rejected[item.row.word] = refused[number]; return; }
    demand(!result.levels[item.language][item.row.entryId], 'The word already has a level: ' + item.row.entryId);
    result.added.push(item.row);
    result.levels[item.language][item.row.entryId] = { word: item.row.word, level: item.row.level };
    record.accepted.push(item.row.entryId); result.count++;
  });
  demand(!numbers.size, 'Unknown word number: ' + [...numbers].join(', '));
  result.ledger.packages.push(...packages.values());
  return result;
}
const spaced = row => '{' + Object.entries(row).map(([key, value]) => JSON.stringify(key) + ': ' + (Array.isArray(value) ? '[' + value.map(item => JSON.stringify(item)).join(', ') + ']' : JSON.stringify(value))).join(', ') + '}';
const serializeAdded = rows => '[\n' + rows.map(row => ' ' + spaced(row)).join(',\n') + '\n]\n';

const readJson = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
// Made by npm run content:build. It holds every published word, the added ones too.
function readBank() {
  const file = path.join(root, 'src/content/published.json');
  demand(fs.existsSync(file), 'Run npm run content:build first');
  const value = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { entries: Array.isArray(value) ? value : value.entries };
}
function readDrafts() {
  git(['fetch', '-q', '--no-tags', '--prune', 'origin', '+refs/heads/drafts/vocabulary/*:refs/remotes/origin/drafts/vocabulary/*']);
  return git(['for-each-ref', '--sort=committerdate', '--format=%(refname:short)', 'refs/remotes/origin/drafts/vocabulary/sv', 'refs/remotes/origin/drafts/vocabulary/en']).trim().split('\n').filter(Boolean).flatMap(name => {
    const ref = name.replace(/^origin\//, ''), language = ref.split('/')[2], date = ref.match(/(20\d{6})/)?.[1];
    const line = git(['ls-tree', name, '--', `docs/content-review/drafts/vocabulary/${language}/${ref.split('/').at(-1)}.json`]).trim();
    if (!line || !date || Number(date) < 20261226) return [];
    const blob = line.split(/\s+/)[2], text = git(['cat-file', 'blob', blob]);
    return Array.isArray(JSON.parse(text).entries) ? [{ ref, language, blob, text }] : []; // inventories have no entries
  });
}

function main(args) {
  const value = name => args.includes(name) ? args[args.indexOf(name) + 1] : undefined;
  if (value('--plan')) {
    const directory = path.resolve(value('--plan')), result = select({ drafts: readDrafts(), bank: readBank(), ledger: readJson(intake.LEDGER) });
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'plan.json'), JSON.stringify(result));
    fs.writeFileSync(path.join(directory, 'granska.txt'), result.words.map(({ row }, index) => `${index + 1} ${row.language} ${[row.word, ...(row.alsoAccepted ?? [])].join(' / ')} (${row.level}) hör till ${row.peer}\n   direkt: ${row.hint}\n   vag: ${row.vagueHint}`).join('\n') +
      result.stopped.map(item => `\n  stoppad: ${item.word} – ${item.why}`).join('') + '\n');
    console.log(result.words.length + ' ord att läsa, ' + result.stopped.length + ' stoppade');
  } else if (value('--apply')) {
    const directory = path.resolve(value('--apply')), file = path.join(directory, 'underkanda.json');
    demand(fs.existsSync(file), 'Read granska.txt first and write underkanda.json, {} if everything is good');
    const result = apply({ ...JSON.parse(fs.readFileSync(path.join(directory, 'plan.json'), 'utf8')), refused: JSON.parse(fs.readFileSync(file, 'utf8')), reviewer: value('--reviewer'),
      date: new Date().toISOString().slice(0, 10), added: readJson(ADDED), levels: readJson(LEVELS), ledger: readJson(intake.LEDGER) });
    fs.writeFileSync(path.join(root, ADDED), serializeAdded(result.added));
    fs.writeFileSync(path.join(root, LEVELS), JSON.stringify(result.levels, null, 2) + '\n');
    fs.writeFileSync(path.join(root, intake.LEDGER), intake.serializeLedger(result.ledger));
    console.log(result.count + ' ord tillagda');
  } else throw Error('Usage: --plan <directory> | --apply <directory> --reviewer <who>');
}
if (require.main === module) { try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; } }
module.exports = { apply, select, serializeAdded, toRow };
