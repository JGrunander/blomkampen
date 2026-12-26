'use strict';
// Review numbered clue packages (B001 and on) the same way every time.
//   --plan <directory>                    write granska.txt with every clue that needs a reader
//   --apply <directory> --reviewer <who>  approve what was read; underkanda.json lists { "<number>": "<reason>" }
// Approved rows are inserted by the existing clue receiver, never by this script.
const fs = require('node:fs');
const path = require('node:path');
const receiver = require('./clue-draft-receiver.cjs');
const live = require('./clue-draft-receiver-live.cjs');
const intake = require('./exercise-intake.cjs');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const LIMIT = 6;
const PRODUCER_STATUS = 'package: draft-awaiting-Claude';
const demand = (ok, message) => { if (!ok) throw Error(message); };
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const numbered = ref => /^drafts\/clues\/(sv|en)\/B\d{3}$/.test(ref);

// Only an ordinary waiting draft is offered. Every other hold needs a decision of its own.
function readableRows(held, ledger) {
  const done = new Set(ledger.packages.filter(row => row.kind === 'clues').map(row => row.blob));
  const rows = held.filter(row => numbered(row.ref ?? '') && !done.has(row.blob) && row.reason === 'missing-independent-approval' &&
    row.holds.every(hold => hold === PRODUCER_STATUS));
  const blobs = [...new Set(rows.map(row => row.blob))].slice(0, LIMIT);
  return rows.filter(row => blobs.includes(row.blob));
}

function approve({ rows, refused, reviewer, date, register, ledger }) {
  demand(['claude', 'joakim'].includes(reviewer), 'The reviewer must be claude or joakim');
  const result = { register: structuredClone(register), ledger: structuredClone(ledger), approved: 0 }, numbers = new Set(Object.keys(refused)), packages = new Map();
  rows.forEach((row, index) => {
    const id = String(index + 1), item = packages.get(row.blob) ?? { package: row.ref.split('/').at(-1) + '-' + row.language, kind: 'clues', ref: row.ref, blob: row.blob,
      language: row.language, reviewer, reviewedAt: date, accepted: [], rejected: {} };
    packages.set(row.blob, item);
    if (numbers.delete(id)) { demand(refused[id], 'A refusal needs a reason: ' + id); item.rejected[row.id] = refused[id]; return; }
    (result.register.clueApprovals ??= []).push({ draftRef: row.ref, draftBlob: row.blob, entryId: row.entryId, field: row.field, previous: row.previous, next: row.next,
      approved: true, reviewer, reviewedAt: date, decision: 'Tydligare för barn på 7–9 år, rätt betydelse och avslöjar inte svaret.', acknowledgedHolds: row.holds });
    result.approved++;
  });
  demand(!numbers.size, 'Unknown clue number: ' + [...numbers].join(', '));
  result.ledger.packages.push(...packages.values());
  return result;
}

function inventory() {
  execFileSync('git', ['fetch', '-q', '--no-tags', '--prune', 'origin', '+refs/heads/drafts/clues/*:refs/remotes/origin/drafts/clues/*'], { cwd: root });
  const catalog = live.readCatalog(root);
  const { held } = receiver.selectClues({ drafts: live.readDrafts(), catalog, approvals: read(receiver.APPROVALS).clueApprovals ?? [], launch: read(receiver.LAUNCH),
    reviews: Object.fromEntries(receiver.LANGUAGES.map(language => [language, read(receiver.reviewPath(language))])) });
  const words = new Map(catalog.map(entry => [entry.entryId, entry.displayWord]));
  return readableRows(held, read(intake.LEDGER)).map(row => ({ ...row, word: words.get(row.entryId) }));
}

function main(args) {
  const value = name => args.includes(name) ? args[args.indexOf(name) + 1] : undefined;
  if (value('--plan')) {
    const directory = path.resolve(value('--plan')), rows = inventory();
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'plan.json'), JSON.stringify(rows));
    fs.writeFileSync(path.join(directory, 'granska.txt'), rows.map((row, index) => (index + 1) + ' ' + row.language + ' ' + row.word + ' ' + (row.field === 'hint' ? 'direkt' : 'vag') +
      '\n   nu: ' + row.previous + '\n   ny: ' + row.next).join('\n') + '\n');
    console.log(rows.length + ' ledtrådar att läsa');
  } else if (value('--apply')) {
    const directory = path.resolve(value('--apply')), file = path.join(directory, 'underkanda.json');
    demand(fs.existsSync(file), 'Read granska.txt first and write underkanda.json, {} if everything is good');
    const registerText = fs.readFileSync(path.join(root, receiver.APPROVALS), 'utf8');
    const result = approve({ rows: JSON.parse(fs.readFileSync(path.join(directory, 'plan.json'), 'utf8')), refused: JSON.parse(fs.readFileSync(file, 'utf8')),
      reviewer: value('--reviewer'), date: new Date().toISOString().slice(0, 10), register: JSON.parse(registerText), ledger: read(intake.LEDGER) });
    fs.writeFileSync(path.join(root, receiver.APPROVALS), JSON.stringify(result.register, null, 2) + '\n');
    fs.writeFileSync(path.join(root, intake.LEDGER), intake.serializeLedger(result.ledger));
    console.log(result.approved + ' ledtrådar godkända');
  } else throw Error('Usage: --plan <directory> | --apply <directory> --reviewer <who>');
}

if (require.main === module) { try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; } }
module.exports = { PRODUCER_STATUS, approve, numbered, readableRows };
