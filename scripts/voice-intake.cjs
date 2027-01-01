'use strict';
// The voice for new texts in Språklekar, without anybody having to ask for it.
//   --order <month budget in characters>   write content/audio-orders/azure-<language>-auto-<nnn>.json for texts without a recording
//   --list <checkout of the private audio/azure branch>   use the finished recordings in the game
// Making them is done only by azure-audio.yml, which counts every character and stops at the
// monthly limit. An order bigger than what is left is refused there, so the budget keeps it small.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { cost, readOrder } = require('./azure-audio.cjs');
const { readList, speechKey } = require('./fetch-private-audio.cjs');
const { list } = require('./list-private-audio.cjs');
const intake = require('./exercise-intake.cjs');

const root = path.resolve(__dirname, '..');
const ORDERS = 'content/audio-orders', LIST = 'content/audio/private-audio.json', AUTO = /^azure-(sv|en)-auto-(\d{3})$/;
const VOICE = { sv: 'sofie', en: 'sonia' };
const MAX_CLIPS = 1000;
// Words that the voice sometimes reads wrongly, with the sound the owner chose by listening (1 January 2027).
// "Den kör" was read like "en kör" in 10 of 36 recordings, so the choir keeps its own sound.
const SAY = { sv: [{ word: 'kör', ipa: 'ˈɕøːr', not: /(?<!\p{L})(?:en|vår|min|din|er|hans|hennes|deras|skolans|stor|liten) kör(?!\p{L})/iu }], en: [] };
function pronunciation(language, text) {
  const words = new Set(text.match(/[\p{L}\p{M}'’-]+/gu) ?? []);
  const say = SAY[language].filter(rule => !rule.not?.test(text))
    .flatMap(rule => [...words].filter(word => word.toLocaleLowerCase('sv') === rule.word).map(word => [word, rule.ipa]));
  return say.length ? { say: Object.fromEntries(say) } : {};
}
const demand = (ok, message) => { if (!ok) throw Error(message); };
const keyOf = (language, text) => language + ':' + speechKey(text);
// Only plain words and sentences. Digits, signs and markup need a person who decides how they are read.
const readable = text => text.length <= 300 && /^[\p{L}\p{M}][\p{L}\p{M}\s'’,.!?:;–-]*$/u.test(text);
// A clue has been read as a whole before it is published, so it may also have numbers, quotation marks and a pause for a gap.
// Only Latin letters: these voices cannot read a name in Cyrillic, Chinese, Japanese or Korean.
const readableClue = text => text.length <= 300 && /\p{Script=Latin}/u.test(text) && /^[\p{Script=Latin}\p{M}\p{N}\s'’‘,.!?:;–…«»“”"()/%-]*$/u.test(text) && text.split(/\s*…\s*/).every(Boolean);
// Cloudflare takes 20 000 files. Speech is stored about four recordings to a file (fetch-private-audio.cjs)
// and the rest of the game is about 1 500 files, so this leaves room for everything else.
const MAX_RECORDINGS = 50000;
const plain = text => text.trim().replace(/^([^\s.]+)\.$/, '$1');

// facts: { sv: [text], en: [text], clues: the same }; recorded and ordered: Set of keys.
function plan({ facts, recorded, ordered, budget, numbers = {}, room = Infinity }) {
  demand(Number.isSafeInteger(budget) && budget > 0, 'Give the characters this order may use');
  const orders = [], skipped = [];
  let left = budget;
  for (const language of ['sv', 'en']) {
    const taken = new Set(), clips = [], first = (numbers[language] ?? 0) + 1;
    // A beginner clue is often a clue in Blomkampen too, and then the rule for clues decides.
    const clueKeys = new Set((facts.clues?.[language] ?? []).map(text => keyOf(language, plain(text))));
    const texts = [...facts[language].map(text => [text, readable]), ...(facts.clues?.[language] ?? []).map(text => [text, readableClue])];
    for (const [source, allowed] of texts) {
      const text = plain(source), key = keyOf(language, text);
      if (recorded.has(key) || ordered.has(key) || taken.has(key)) continue;
      taken.add(key);
      if (!allowed(text) && !(clueKeys.has(key) && readableClue(text))) { skipped.push(language + ': ' + text); continue; }
      // As many orders as needed, each with at most MAX_CLIPS.
      const name = String(first + Math.floor(clips.length / MAX_CLIPS)).padStart(3, '0');
      const clip = { id: `${language}-auto-${name}-${String(clips.length % MAX_CLIPS + 1).padStart(4, '0')}`, text, voice: VOICE[language], ...pronunciation(language, text) };
      if (room < 1 || cost(clip) > left) continue;
      left -= cost(clip); room -= 1;
      clips.push(clip);
    }
    for (let at = 0; at < clips.length; at += MAX_CLIPS) {
      const part = clips.slice(at, at + MAX_CLIPS);
      orders.push({ orderId: 'azure-' + part[0].id.slice(0, -5), clips: part });
    }
  }
  orders.forEach(order => readOrder(order, order.orderId));
  return { orders, skipped, characters: budget - left };
}

const orderIds = () => fs.readdirSync(path.join(root, ORDERS)).filter(name => name.endsWith('.json')).map(name => name.slice(0, -5)).sort();
const readJson = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const recordedKeys = () => new Set(readList(readJson(LIST)).filter(file => file.text).map(file => keyOf(file.language, file.text)));
const orderedKeys = ids => new Set(ids.flatMap(id => readJson(`${ORDERS}/${id}.json`).clips.map(clip => keyOf(clip.voice === 'sonia' ? 'en' : 'sv', clip.text))));
function readFacts() {
  const output = path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'rost-')), 'facts.json');
  execFileSync('npx', ['--no-install', 'vitest', 'run', 'src/test/voiceIntakeFacts.test.ts', '--maxWorkers=1', '--minWorkers=1'],
    { cwd: root, env: { ...process.env, VOICE_FACTS: output }, stdio: ['ignore', 'ignore', 'inherit'] });
  return JSON.parse(fs.readFileSync(output, 'utf8'));
}
// The ledger row tells the publication who has reviewed the package.
function record(kind, name, details, reviewer = 'claude') {
  const ledger = readJson(intake.LEDGER);
  ledger.packages.push({ package: name, kind, ...details, accepted: [], rejected: {}, reviewer, reviewedAt: new Date().toISOString().slice(0, 10) });
  fs.writeFileSync(path.join(root, intake.LEDGER), intake.serializeLedger(ledger));
}

function main([mode, value, reviewer]) {
  demand([undefined, 'claude', 'automatisk'].includes(reviewer), 'Unknown reviewer');
  if (mode === '--order') {
    const ids = orderIds(), numbers = {};
    for (const id of ids) { const match = AUTO.exec(id); if (match) numbers[match[1]] = Math.max(numbers[match[1]] ?? 0, Number(match[2])); }
    const recorded = recordedKeys(), ordered = orderedKeys(ids), room = MAX_RECORDINGS - new Set([...recorded, ...ordered]).size;
    const result = plan({ facts: readFacts(), recorded, ordered, budget: Number(value), numbers, room });
    for (const order of result.orders) fs.writeFileSync(path.join(root, ORDERS, order.orderId + '.json'), JSON.stringify(order, null, 1) + '\n');
    if (result.orders.length) record('voice-order', result.orders.map(order => order.orderId).join('+'), { clips: result.orders.reduce((sum, order) => sum + order.clips.length, 0), characters: result.characters }, reviewer);
    console.log(result.orders.map(order => order.orderId + ': ' + order.clips.length + ' ljud').join('\n') || 'Alla texter har röst eller är beställda');
    console.log(result.characters + ' tecken. Hoppade över: ' + (result.skipped.join(' | ') || 'inget'));
  } else if (mode === '--list' && value) {
    const recorded = recordedKeys(), audio = path.resolve(value);
    // Only orders where every clip is finished, so that a half-made order waits for the next run.
    const ready = orderIds().filter(id => AUTO.test(id)).filter(id => {
      const clips = readJson(`${ORDERS}/${id}.json`).clips, folder = id.includes('-sv-') ? 'azure/sv-SE/' : 'azure/en-GB/';
      return clips.some(clip => !recorded.has(keyOf(clip.voice === 'sonia' ? 'en' : 'sv', clip.text))) && clips.every(clip => fs.existsSync(path.join(audio, folder + clip.id + '.json')));
    });
    if (!ready.length) { console.log('Inga nya färdiga inspelningar'); return; }
    const commit = execFileSync('git', ['-C', audio, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const published = execFileSync('git', ['-C', audio, 'ls-remote', 'origin', 'refs/heads/audio/azure'], { encoding: 'utf8' }).split(/\s/)[0];
    demand(commit === published, 'Fetch the newest audio/azure first: the build must be able to find the commit');
    const count = list({ root, audio, orders: ready, commit });
    record('voice', ready.join('+') + '-inlagd', { clips: count }, reviewer);
    console.log(count + ' inspelningar från ' + ready.join(', '));
  } else throw Error('Usage: --order <characters> | --list <checkout of audio/azure>');
}
if (require.main === module) { try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; } }
module.exports = { plan, pronunciation, readable, readableClue };
