'use strict';
// Sound effects that the owner has approved (docs/content-review/godkanda-ljud.json).
//   --list <checkout of the private audio/spel branch>
// A sound enters the game when it has a yes, a recording and a picture. The rest wait.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { readList } = require('./fetch-private-audio.cjs');
const intake = require('./exercise-intake.cjs');

const root = path.resolve(__dirname, '..');
const APPROVED = 'docs/content-review/godkanda-ljud.json', GAME = 'src/content/objectSoundAdditions.json', LIST = 'content/audio/private-audio.json';
const FIELDS = ['clip', 'symbol', 'sv', 'en', 'distractors', 'alike'];
const demand = (ok, message) => { if (!ok) throw Error(message); };
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

// recording(path) -> Buffer|null, hasPicture(clip) -> boolean
function add({ approved, game, audio, recording, hasPicture, commit }) {
  const inGame = new Set(readList(audio).filter(file => file.effect).map(file => file.effect)), rows = [], waiting = [];
  for (const row of approved) {
    demand(/^[a-z][a-z-]*$/.test(row.clip) && row.approved && FIELDS.every(field => row[field]?.length) && row.distractors.length === 2, 'Incomplete sound: ' + row.clip);
    if (inGame.has(row.clip)) continue;
    const file = `spel/effekter/${row.clip}.mp3`, bytes = recording(file), missing = [!bytes && 'inspelning', !hasPicture(row.clip) && 'bild'].filter(Boolean);
    if (missing.length) waiting.push(row.clip + ' saknar ' + missing.join(' och '));
    else rows.push({ row: Object.fromEntries(FIELDS.map(field => [field, row[field]])), file: { effect: row.clip, path: file, sha256: sha256(bytes) } });
  }
  const next = structuredClone(audio), source = next.sources.find(item => item.files.some(file => file.effect));
  if (rows.length) {
    for (const file of source.files) demand(sha256(recording(file.path) ?? '') === file.sha256, 'A sound in use has changed: ' + file.path);
    source.commit = commit;
    source.files = [...source.files, ...rows.map(item => item.file)].sort((a, b) => a.effect < b.effect ? -1 : 1);
    readList(next);
  }
  return { added: rows.map(item => item.row.clip), waiting, game: [...game, ...rows.map(item => item.row)], audio: next };
}
const serializeAudio = value => '{\n  "sources": [\n' + value.sources.map(source => `    {\n      "commit": ${JSON.stringify(source.commit)},\n      "files": [\n` +
  source.files.map(file => '        ' + JSON.stringify(file)).join(',\n') + '\n      ]\n    }').join(',\n') + '\n  ]\n}\n';

function main([mode, checkout]) {
  demand(mode === '--list' && checkout, 'Usage: --list <checkout of audio/spel>');
  const readJson = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')), git = (...args) => execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8' }).trim();
  const commit = git('rev-parse', 'HEAD');
  demand(git('ls-remote', 'origin', 'refs/heads/audio/spel').split(/\s/)[0] === commit, 'Fetch the newest audio/spel first: the build must be able to find the commit');
  const result = add({ approved: readJson(APPROVED).sounds, game: readJson(GAME), audio: readJson(LIST), commit,
    recording: file => { const name = path.join(checkout, file); return fs.existsSync(name) ? fs.readFileSync(name) : null; },
    hasPicture: clip => fs.existsSync(path.join(root, `src/assets/bornholmslek/bildbank/spraklekar-${clip}.webp`)) });
  if (result.added.length) {
    fs.writeFileSync(path.join(root, GAME), '[\n' + result.game.map(row => ' ' + JSON.stringify(row)).join(',\n') + '\n]\n');
    fs.writeFileSync(path.join(root, LIST), serializeAudio(result.audio));
    const ledger = readJson(intake.LEDGER);
    ledger.packages.push({ package: 'ljud-' + result.added.join('+'), kind: 'effects', accepted: result.added, reviewer: 'joakim', reviewedAt: new Date().toISOString().slice(0, 10) });
    fs.writeFileSync(path.join(root, intake.LEDGER), intake.serializeLedger(ledger));
  }
  console.log((result.added.join(', ') || 'Inga ljud') + ' tillagda. Väntar: ' + (result.waiting.join('; ') || 'inget'));
}
if (require.main === module) { try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; } }
module.exports = { add, serializeAudio };
