'use strict';
// Prepares at most one content package without anybody having to start it (owner's yes 27 December 2026).
// It runs in the clock's own workflow and only makes a pull request: the full QA and the ordinary
// publication decide the rest. In this order:
//   1. pictures that are ordered in docs/BILDLISTA.md on nav/arbetslista and delivered by ChatGPT
//   2. sound effects that the owner has said yes to (godkanda-ljud.json), from ChatGPT's delivery in the private archive
//   3. finished Azure recordings
//   4. an order for texts that have no voice yet; azure-audio.cjs counts every character and stops at the monthly limit
// Exercises and clues are language and are still read by a reviewer.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync, spawnSync } = require('node:child_process');
const pictures = require('./picture-intake.cjs');
const { BRANCH_PREFIX, isPackage, pages } = require('./content-publication.cjs');

const root = path.resolve(__dirname, '..');
const REVIEWER = 'automatisk', LIST = 'docs/BILDLISTA.md', LIST_BRANCH = 'nav/arbetslista', VOICE_BUDGET = 60000;
const demand = (ok, message) => { if (!ok) throw Error(message); };

/** What is ordered: picture id -> the words it belongs to. A picture without a word belongs to a sound effect. */
function orderedPictures(markdown) {
  const ordered = new Map();
  for (const line of markdown.split('\n')) {
    const row = /^\| *\d+ *\| *spraklekar-([a-z0-9]+(?:-[a-z0-9]+)*) *\| *(.+?) *\| *(.*?) *\| *$/.exec(line);
    if (!row || !row[3].startsWith('BESTÄLLD')) continue;
    // "boll (svenska), ball (engelska): description": one picture may belong to a word in each language.
    const words = {};
    for (let rest = row[2], word; (word = /^(\p{Ll}[\p{Ll} -]*) \((engelska|svenska)[,)]/u.exec(rest)); rest = rest.slice(word[0].length).replace(/^,? /, '')) words[word[2] === 'svenska' ? 'sv' : 'en'] = word[1];
    ordered.set(row[1], words);
  }
  return ordered;
}

/** Nobody looks at these pictures first, so everything that a program can see is checked. */
function hasTransparency(bytes) {
  const kind = bytes.toString('latin1', 12, 16);
  if (kind === 'VP8L') return Boolean(bytes.readUInt32LE(21) & (1 << 28));
  return kind === 'VP8X' && Boolean(bytes[20] & 0x10);
}
function reviewPictures({ found, ordered, links, bankWords }) {
  const refused = {}, words = {}, used = new Set();
  found.forEach((item, index) => {
    const number = String(index + 1), order = ordered.get(item.id);
    const entries = Object.entries(order ?? {}).map(([language, word]) => ({ language, word, key: language + ':' + word }));
    if (!order) refused[number] = 'står inte på bildlistan';
    else if (!hasTransparency(item.bytes)) refused[number] = 'saknar genomskinlig bakgrund';
    else if (entries.some(({ language, word, key }) => used.has(key) || Object.hasOwn(links[language], word) || bankWords[language].has(word))) refused[number] = 'ordet har redan en bild';
    else { words[number] = order; for (const { key } of entries) used.add(key); }
  });
  return { refused, words };
}

function addPictures(git) {
  git('fetch', '-q', '--no-tags', 'origin', '+refs/heads/' + LIST_BRANCH + ':refs/remotes/origin/' + LIST_BRANCH);
  const ordered = orderedPictures(git('show', 'refs/remotes/origin/' + LIST_BRANCH + ':' + LIST));
  demand(ordered.size, 'The picture list could not be read');
  const state = pictures.readState(), found = pictures.select({ drafts: pictures.readDrafts(), bank: state.bank, ledger: state.ledger });
  if (!found.pictures.length) return null;
  const review = reviewPictures({ found: found.pictures, ordered, links: state.links, bankWords: state.bankWords });
  const result = pictures.apply({ ...found, ...review, links: state.links, bankWords: state.bankWords, ledger: state.ledger, reviewer: REVIEWER, date: new Date().toISOString().slice(0, 10) });
  pictures.save(result);
  const stopped = [...found.stopped.map(item => item.name + ': ' + item.why), ...Object.entries(review.refused).map(([number, why]) => found.pictures[number - 1].name + ': ' + why)];
  return { name: 'bilder', title: result.files.length + ' nya bilder till Språklekar', body: 'Bilder ur bildlistan: ' + result.files.map(item => item.id).join(', ') + (stopped.length ? '\n\nStoppade:\n- ' + stopped.join('\n- ') : '') };
}

const voice = (args, env) => execFileSync(process.execPath, ['scripts/voice-intake.cjs', ...args, REVIEWER], { cwd: root, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
// The order needs no key at all, so it gets none.
const withoutKeys = () => Object.fromEntries(Object.entries(process.env).filter(([name]) => !/TOKEN|SECRET|_KEY/.test(name)));
/** The owner's rules for a sound: about three seconds, even level, no peaks. A steady change of the volume is all a program may do. */
const SOUND = { shortest: 2, longest: 5, target: -20, lowest: -23, highest: -18, peak: -4 };
function soundPlan({ seconds, lufs, peak }) {
  if (!(seconds >= SOUND.shortest && seconds <= SOUND.longest)) return { problem: 'fel längd: ' + seconds + ' s' };
  if (!Number.isFinite(lufs) || !Number.isFinite(peak)) return { problem: 'går inte att mäta' };
  const gain = Math.min(SOUND.target - lufs, SOUND.peak - 0.5 - peak), level = lufs + gain;
  if (level < SOUND.lowest || level > SOUND.highest) return { problem: 'för ojämn: ' + lufs + ' LUFS med toppen ' + peak };
  return { gain: Math.abs(gain) < 0.5 && peak <= SOUND.peak ? 0 : Math.round(gain * 10) / 10 };
}
const ffmpeg = args => { const run = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-nostats', ...args], { encoding: 'utf8' }); demand(run.status === 0, 'The sound could not be read'); return run.stderr; };
function measure(file) {
  const text = ffmpeg(['-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-']), last = rule => Number([...text.matchAll(rule)].at(-1)?.[1] ?? NaN);
  const time = [...text.matchAll(/time=(\d+):(\d+):([\d.]+)/g)].at(-1), [, h, m, s] = time ?? /Duration: (\d+):(\d+):([\d.]+)/.exec(text) ?? [];
  return { seconds: h * 3600 + m * 60 + Number(s), lufs: last(/^\s+I:\s+(-?[\d.]+) LUFS/gm), peak: last(/^\s+Peak:\s+(-?[\d.]+) dBFS/gm) };
}

/** The newest delivery that has the sound, with the file its manifest promises. */
function delivered(archive, clip) {
  const run = (args, encoding = 'utf8') => execFileSync('git', ['-C', archive, ...args], { encoding, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  for (const ref of run(['for-each-ref', '--sort=-committerdate', '--format=%(refname)', 'refs/remotes/origin/drafts/elevenlabs/shared']).trim().split('\n').filter(Boolean)) {
    for (const name of [clip, clip.replaceAll('-', '_')]) {
      try {
        const bytes = run(['show', ref + ':elevenlabs/sv/' + name + '.mp3'], 'buffer'), manifest = JSON.parse(run(['show', ref + ':elevenlabs/sv/' + name + '.manifest.json']));
        return createHash('sha256').update(bytes).digest('hex') === manifest.sha256 ? { bytes } : { problem: 'filen är inte den i manifestet' };
      } catch { /* not in this delivery */ }
    }
  }
  return null;
}

/** Approved sounds that have a picture and are not in the game. */
function wantedSounds({ approved, audio, hasPicture }) {
  const inGame = new Set(audio.sources.flatMap(source => source.files.map(file => file.effect)).filter(Boolean));
  return approved.filter(row => row.approved && !inGame.has(row.clip) && hasPicture(row.clip)).map(row => row.clip);
}
function addEffects(io, git) {
  const json = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  const wanted = wantedSounds({ approved: json('docs/content-review/godkanda-ljud.json').sounds, audio: json('content/audio/private-audio.json'),
    hasPicture: clip => fs.existsSync(path.join(root, `src/assets/bornholmslek/bildbank/spraklekar-${clip}.webp`)) });
  if (!wanted.length) return null;
  const archive = io.cloneArchive('audio/spel', 'drafts/elevenlabs/shared/*'), waiting = [], fresh = [];
  for (const clip of wanted) {
    const target = path.join(archive, 'spel/effekter', clip + '.mp3');
    if (fs.existsSync(target)) continue;
    const found = delivered(archive, clip);
    if (!found?.bytes) { waiting.push(clip + ': ' + (found?.problem ?? 'inte inspelad än')); continue; }
    io.media();
    const source = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'effekt-')), 'original.mp3');
    fs.writeFileSync(source, found.bytes);
    const plan = soundPlan(measure(source));
    if (plan.problem) { waiting.push(clip + ': ' + plan.problem); continue; }
    if (plan.gain) ffmpeg(['-i', source, '-af', `volume=${plan.gain}dB`, '-codec:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', '-map_metadata', '-1', target]);
    else fs.copyFileSync(source, target);
    fresh.push(clip);
  }
  if (fresh.length) io.saveSounds(archive, 'Effektljud på samma nivå: ' + fresh.join(', '));
  if (waiting.length) console.log('Ljud som väntar: ' + waiting.join('; '));
  const text = execFileSync(process.execPath, ['scripts/effect-intake.cjs', '--list', archive], { cwd: root, env: io.archiveEnv(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
  return changed(git) ? { name: 'ljud', title: 'Nya ljud i Vad är det som låter?', body: text + (waiting.length ? '\n\nVäntar:\n- ' + waiting.join('\n- ') : '') } : null;
}

const changed = git => git('status', '--porcelain', '--', 'content', 'docs/content-review').trim() !== '';

/** An order is finished when its last clip exists; nothing big is fetched before that. */
async function finishedOrders(io, unlisted) {
  const ready = [];
  for (const order of unlisted) {
    const folder = order.clips[0].voice === 'sonia' ? 'azure/en-GB/' : 'azure/sv-SE/';
    if (await io.archiveHas(folder + order.clips.at(-1).id + '.json')) ready.push(order.orderId);
  }
  return ready;
}
function unlistedOrders() {
  const list = new Set(JSON.parse(fs.readFileSync(path.join(root, 'content/audio/private-audio.json'), 'utf8')).sources.flatMap(source => source.files.map(file => file.path)));
  const folder = path.join(root, 'content/audio-orders');
  return fs.readdirSync(folder).filter(name => /^azure-(sv|en)-auto-\d{3}\.json$/.test(name)).map(name => JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8')))
    .filter(order => !order.clips.some(clip => [...list].some(file => file.endsWith('/' + clip.id + '.mp3'))));
}

async function addVoice(io, git) {
  const waiting = unlistedOrders();
  if ((await finishedOrders(io, waiting)).length) {
    const text = voice(['--list', io.cloneArchive('audio/azure')], io.archiveEnv());
    if (changed(git)) return { name: 'rost', title: 'Ny röst i spelet', body: text };
  }
  // One order at a time: the next is made when the earlier ones are recorded.
  if (waiting.length) return null;
  io.install();
  const text = voice(['--order', String(VOICE_BUDGET)], withoutKeys());
  return changed(git) ? { name: 'rostbestallning', title: 'Beställ röst till nya texter', body: text } : null;
}

async function prepare(io, git) {
  const open = (await pages(io.read, '/pulls?state=open&base=main&sort=created&direction=asc')).filter(isPackage);
  if (open.length) return { state: 'a-package-is-already-waiting', pr: open[0].number };
  const made = addPictures(git) ?? addEffects(io, git) ?? await addVoice(io, git);
  if (!made) return { state: 'nothing-new' };
  const branch = BRANCH_PREFIX + 'auto-' + made.name + '-' + new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  git('checkout', '-q', '-b', branch);
  git('add', '--', 'src/content/addedPictureWords.json', 'src/content/objectSoundAdditions.json', 'src/assets/bornholmslek/bildbank', 'content/audio', 'content/audio-orders', 'docs/content-review/granskade-paket.json');
  git('-c', 'user.name=Blomkampen', '-c', 'user.email=blomkampen@users.noreply.github.com', 'commit', '-q', '-m', made.title);
  io.push(branch);
  const pull = await io.write('/pulls', 'POST', { title: made.title, head: branch, base: 'main', body: made.body + '\n\nGjort automatiskt av scripts/auto-intake.cjs. Går in av sig självt när alla tester är gröna.' });
  return { state: 'package-opened', pr: pull.number, branch };
}

async function main(env = process.env) {
  const live = require('./clue-draft-receiver-live.cjs'), { enabled } = require('./content-publication-live.cjs');
  if (!enabled(env)) { console.log(JSON.stringify({ state: 'disabled' })); return; }
  demand(env.GH_TOKEN && env.BLOMKAMPEN_PUBLICATION_TOKEN && env.BLOMKAMPEN_AUDIO_TOKEN && env.BLOMKAMPEN_CHECKPOINT_TOKEN, 'Missing identity');
  // The keys are given to git only for the command that needs them, and never as an argument.
  const withKey = token => ({ ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader', GIT_CONFIG_VALUE_0: 'AUTHORIZATION: basic ' + Buffer.from('x-access-token:' + token).toString('base64') });
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const archive = 'https://github.com/JGrunander/blomkampen-audio.git';
  const io = {
    read: live.api(env.GH_TOKEN), write: live.api(env.BLOMKAMPEN_PUBLICATION_TOKEN),
    push: branch => execFileSync('git', ['push', '-q', 'origin', 'HEAD:refs/heads/' + branch], { cwd: root, env: withKey(env.BLOMKAMPEN_PUBLICATION_TOKEN) }),
    archiveHas: async file => {
      const answer = await live.request('https://api.github.com/repos/JGrunander/blomkampen-audio/contents/' + file + '?ref=audio%2Fazure', { method: 'HEAD', headers: { authorization: 'Bearer ' + env.BLOMKAMPEN_AUDIO_TOKEN } });
      demand(answer.ok || answer.status === 404, 'The private archive answered HTTP ' + answer.status);
      return answer.ok;
    },
    cloneArchive: (branch, more) => {
      const target = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ljud-')), 'arkiv');
      execFileSync('git', ['clone', '-q', '--depth', '1', '--branch', branch, archive, target], { env: withKey(env.BLOMKAMPEN_AUDIO_TOKEN) });
      if (more) execFileSync('git', ['-C', target, 'fetch', '-q', '--depth', '1', 'origin', `+refs/heads/${more}:refs/remotes/origin/${more}`], { env: withKey(env.BLOMKAMPEN_AUDIO_TOKEN) });
      return target;
    },
    // The same private branch and key as before: originals stay in the delivery, the game's copy in audio/spel.
    saveSounds: (archive, message) => {
      const run = (args, options) => execFileSync('git', ['-C', archive, '-c', 'user.name=Blomkampen', '-c', 'user.email=blomkampen@users.noreply.github.com', ...args], options);
      run(['add', '--', 'spel/effekter']); run(['commit', '-q', '-m', message]);
      run(['push', '-q', 'origin', 'HEAD:refs/heads/audio/spel'], { env: withKey(env.BLOMKAMPEN_CHECKPOINT_TOKEN) });
    },
    media: () => {
      if (spawnSync('ffmpeg', ['-version']).status === 0) return;
      execFileSync('sudo', ['apt-get', '-qq', 'update'], { env: withoutKeys(), stdio: ['ignore', 'ignore', 'inherit'] });
      execFileSync('sudo', ['apt-get', '-qq', 'install', '--yes', '--no-install-recommends', 'ffmpeg'], { env: withoutKeys(), stdio: ['ignore', 'ignore', 'inherit'] });
    },
    archiveEnv: () => ({ ...withoutKeys(), ...Object.fromEntries(Object.entries(withKey(env.BLOMKAMPEN_AUDIO_TOKEN)).filter(([name]) => name.startsWith('GIT_'))) }),
    install: () => {
      execFileSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: root, env: withoutKeys(), stdio: ['ignore', 'ignore', 'inherit'] });
      execFileSync('npm', ['run', '-s', 'content:build'], { cwd: root, env: withoutKeys(), stdio: ['ignore', 'ignore', 'inherit'] });
    },
  };
  const result = await prepare(io, git);
  console.log(JSON.stringify(result));
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { addEffects, delivered, finishedOrders, hasTransparency, measure, orderedPictures, prepare, reviewPictures, soundPlan, wantedSounds };
