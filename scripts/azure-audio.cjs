'use strict';
// The only way to make Azure speech for Blomkampen.
//   --check <orderId>   read-only: validate the order and show characters and cost
//   --run <orderId>     make the clips and save them in the private audio repository
// Owner decisions: at most 300 SEK a month (26 December 2026), 1 400 000 characters (27 December), and 600 SEK
// in December 2026 only, for every clue in Swedish and English (27 December, 14.31). Azure has no hard stop
// of its own for pay-as-you-go, so characters are counted and reserved here, in the
// private ledger, BEFORE anything is sent. A reservation is never given back.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const MONTHLY_CHARACTERS = 1400000; // about 280 SEK with VAT at 15 USD per million
const RAISED_MONTHS = { '2026-12': 2900000 }; // about 580 SEK, never more than 600
const limitFor = month => Object.hasOwn(RAISED_MONTHS, month) ? RAISED_MONTHS[month] : MONTHLY_CHARACTERS;
const TRIAL = 10, BATCH = 25, MAX_ORDER = 1000, MAX_TEXT = 300;
const PRIVATE = 'JGrunander/blomkampen-audio', BRANCH = 'audio/azure';
const FORMAT = 'audio-24khz-96kbitrate-mono-mp3';
const VOICES = {
  sofie: { locale: 'sv-SE', name: 'sv-SE-SofieNeural', rate: '-10%' },
  mattias: { locale: 'sv-SE', name: 'sv-SE-MattiasNeural', rate: '-10%' },
  // Azure's third Swedish voice, for comparing words that Sofie reads wrongly (owner's request 1 January 2027).
  hillevi: { locale: 'sv-SE', name: 'sv-SE-HilleviNeural', rate: '-10%' },
  sonia: { locale: 'en-GB', name: 'en-GB-SoniaNeural', rate: '-35%' },
  // Trial voices for the next languages (owner's request 29 December 2026), each at two tempos.
  elvira: { locale: 'es-ES', name: 'es-ES-ElviraNeural', rate: '-10%' },
  'elvira-lugn': { locale: 'es-ES', name: 'es-ES-ElviraNeural', rate: '-20%' },
  denise: { locale: 'fr-FR', name: 'fr-FR-DeniseNeural', rate: '-10%' },
  'denise-lugn': { locale: 'fr-FR', name: 'fr-FR-DeniseNeural', rate: '-20%' },
  sophie: { locale: 'sr-RS', name: 'sr-RS-SophieNeural', rate: '-10%' },
  'sophie-lugn': { locale: 'sr-RS', name: 'sr-RS-SophieNeural', rate: '-20%' },
};
const demand = (ok, message) => { if (!ok) throw Error(message); };
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const serialize = value => JSON.stringify(value, null, 1) + '\n';

const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// "say" gives the pronunciation (IPA) of single words that are otherwise read
// wrongly, such as { "bow": "bəʊ" }. The text itself stays as the game writes it.
const speakWords = (text, say) => say
  ? text.split(/([\p{L}\p{M}'’-]+)/u).map(word => Object.hasOwn(say, word) ? `<phoneme alphabet="ipa" ph="${say[word]}">${escape(word)}</phoneme>` : escape(word)).join('')
  : escape(text);

function ssml({ voice, text, say }) {
  const { locale, name, rate } = VOICES[voice];
  const spoken = text.split(/\s*…\s*/).map(part => speakWords(part, say)).join('<break time="450ms"/>');
  return `<speak version="1.0" xml:lang="${locale}" xmlns="http://www.w3.org/2001/10/synthesis"><voice name="${name}"><prosody rate="${rate}">${spoken}</prosody></voice></speak>`;
}
// Azure bills the text and all markup except the <speak> and <voice> tags
// (learn.microsoft.com, Text to speech overview, Billable characters).
const cost = clip => [...ssml(clip).replace(/<\/?(?:speak|voice)\b[^>]*>/g, '')].length;

function readOrder(value, id) {
  demand(value?.orderId === id && Array.isArray(value.clips) && value.clips.length > 0 && value.clips.length <= MAX_ORDER, 'Invalid audio order');
  for (const clip of value.clips) {
    demand(['id,text,voice', 'id,say,text,voice'].includes(Object.keys(clip).sort().join()) && typeof clip.id === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(clip.id) &&
      Object.hasOwn(VOICES, clip.voice) && typeof clip.text === 'string' && clip.text.trim() === clip.text && clip.text.length > 0 &&
      clip.text.length <= MAX_TEXT && !/[\p{Cc}<>]/u.test(clip.text) && clip.text.split(/\s*…\s*/).every(Boolean), 'Invalid clip: ' + clip?.id);
    if (clip.say !== undefined) {
      const words = new Set(clip.text.match(/[\p{L}\p{M}'’-]+/gu)), given = Object.entries(clip.say ?? {});
      demand(given.length > 0 && given.every(([word, ipa]) => words.has(word) && typeof ipa === 'string' && /^[\p{Ll}\p{M}ˈˌː.]+$/u.test(ipa)), 'Invalid pronunciation: ' + clip.id);
    }
  }
  demand(new Set(value.clips.map(clip => clip.id)).size === value.clips.length, 'Duplicate clip id');
  demand(new Set(value.clips.map(clip => clip.voice + '\n' + clip.text)).size === value.clips.length, 'Same text and voice twice');
  return value.clips;
}

function readLedger(text) {
  const ledger = text === null ? { months: {} } : JSON.parse(text);
  demand(ledger && typeof ledger.months === 'object' && ledger.months && !Array.isArray(ledger.months) &&
    Object.entries(ledger.months).every(([month, used]) => /^\d{4}-\d{2}$/.test(month) && Number.isSafeInteger(used) && used >= 0), 'Unreadable cost ledger; nothing made');
  return ledger;
}
function reserve(ledger, month, clips, limit = limitFor(month)) {
  const used = ledger.months[month] ?? 0, next = used + clips.reduce((sum, clip) => sum + cost(clip), 0);
  demand(next <= limit, `Monthly cost stop: ${used} of ${limit} characters used, this would make ${next}`);
  return { ...ledger, months: { ...ledger.months, [month]: next } };
}

// MP3, constant 96 kbit/s: the length follows from the size.
function checkAudio(bytes, clip) {
  const start = bytes.subarray(0, 3).toString('latin1') === 'ID3' || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
  const seconds = bytes.length * 8 / 96000;
  demand(start && seconds >= 0.4 && seconds <= 5 + clip.text.length * 0.4, `Unexpected audio for ${clip.id}: ${bytes.length} bytes`);
  return Math.round(seconds * 1000) / 1000;
}

// store: { read(name) -> Buffer|null, save({name: Buffer}, message) }. save must be durable
// when it returns, and must fail if somebody else has changed the store.
async function run({ orderId, clips, store, speak, now = () => new Date(), limit, log = console.log }) {
  const folder = clip => 'azure/' + VOICES[clip.voice].locale + '/' + clip.id;
  const missing = clips.filter(clip => {
    const saved = store.read(folder(clip) + '.json');
    if (!saved) return true;
    const manifest = JSON.parse(saved);
    demand(manifest.ssml === ssml(clip), 'Same id already has another text or voice: ' + clip.id);
    return false;
  });
  const month = () => now().toISOString().slice(0, 7);
  reserve(readLedger(store.read('azure/ledger.json')?.toString() ?? null), month(), missing, limit); // the whole order must fit
  let made = 0;
  while (made < missing.length) {
    // A new order starts with a small group: a wrong key, voice or text stops there.
    const group = missing.slice(made, made + (made === 0 && missing.length === clips.length ? TRIAL : BATCH));
    const ledger = reserve(readLedger(store.read('azure/ledger.json')?.toString() ?? null), month(), group, limit);
    store.save({ 'azure/ledger.json': Buffer.from(serialize(ledger)) }, `Reserve ${group.length} clips for ${orderId}`);
    const files = {};
    for (const clip of group) {
      const bytes = await speak(ssml(clip));
      const seconds = checkAudio(bytes, clip);
      files[folder(clip) + '.mp3'] = bytes;
      files[folder(clip) + '.json'] = Buffer.from(serialize({ id: clip.id, orderId, text: clip.text, voice: VOICES[clip.voice].name, rate: VOICES[clip.voice].rate,
        ...(clip.say ? { say: clip.say } : {}), ssml: ssml(clip), format: FORMAT, tier: 'S0', bytes: bytes.length, seconds, sha256: sha256(bytes), createdAt: now().toISOString() }));
    }
    store.save(files, `Add ${group.length} clips from ${orderId}`);
    made += group.length;
    log(`${made} of ${missing.length} clips saved`);
  }
  return { made, already: clips.length - missing.length };
}

function gitStore(directory, token, url = 'https://github.com/' + PRIVATE + '.git') {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
    GIT_CONFIG_VALUE_0: 'AUTHORIZATION: basic ' + Buffer.from('x-access-token:' + token).toString('base64') };
  const git = (...args) => execFileSync('git', args, { cwd: directory, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  git('init', '-q'); git('remote', 'add', 'origin', url);
  const exists = git('ls-remote', '--heads', 'origin', BRANCH).trim() !== '';
  git('fetch', '-q', '--depth', '1', 'origin', exists ? BRANCH : 'main');
  git('checkout', '-q', '-B', BRANCH, 'FETCH_HEAD');
  git('config', 'user.name', 'Blomkampen audio'); git('config', 'user.email', 'audio@blomkampen.invalid');
  return {
    read(name) { const file = path.join(directory, name); return fs.existsSync(file) ? fs.readFileSync(file) : null; },
    save(files, message) {
      for (const [name, bytes] of Object.entries(files)) {
        const file = path.join(directory, name);
        fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, bytes);
        git('add', '--', name);
      }
      git('commit', '-q', '-m', message);
      git('push', '-q', 'origin', 'HEAD:refs/heads/' + BRANCH);
    },
  };
}

function azure(key, region, fetcher = fetch) {
  demand(key && /^[a-z0-9]{2,30}$/.test(region), 'Missing or invalid Azure settings');
  return async body => {
    // Never repeated: a request that was carried out has already cost money.
    const response = await fetcher(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, { method: 'POST', body, redirect: 'error',
      headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': FORMAT, 'User-Agent': 'Blomkampen' },
      signal: AbortSignal.timeout(60000) });
    demand(response.ok, 'Azure returned HTTP ' + response.status);
    return Buffer.from(await response.arrayBuffer());
  };
}

async function main([mode, orderId], env = process.env) {
  demand(['--check', '--run'].includes(mode) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(orderId ?? ''), 'Usage: --check|--run <orderId>');
  const file = path.resolve(__dirname, '../content/audio-orders', orderId + '.json');
  const clips = readOrder(JSON.parse(fs.readFileSync(file, 'utf8')), orderId);
  const characters = clips.reduce((sum, clip) => sum + cost(clip), 0);
  console.log(JSON.stringify({ orderId, clips: clips.length, characters, monthlyLimit: limitFor(new Date().toISOString().slice(0, 7)) }));
  if (mode === '--check') return;
  demand(env.GITHUB_REPOSITORY === 'JGrunander/blomkampen' && env.GITHUB_REF === 'refs/heads/main', 'Audio is made only by the workflow on main');
  demand(env.AUDIO_TOKEN, 'Missing private storage access');
  const speak = azure(env.AZURE_KEY, (env.AZURE_REGION ?? '').trim());
  // Every order fetches the whole archive, and a merge checks every order: without this the disk was full before the last one.
  const directory = fs.mkdtempSync(path.join(env.RUNNER_TEMP, 'audio-'));
  try { console.log(JSON.stringify(await run({ orderId, clips, store: gitStore(directory, env.AUDIO_TOKEN), speak }))); }
  finally { fs.rmSync(directory, { recursive: true, force: true }); }
}
if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { MONTHLY_CHARACTERS, limitFor, TRIAL, VOICES, azure, checkAudio, cost, gitStore, readLedger, readOrder, reserve, run, ssml };
