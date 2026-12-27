'use strict';
// Prepares at most one content package without anybody having to start it (owner's yes 27 December 2026).
// It runs in the clock's own workflow and only makes a pull request: the full QA and the ordinary
// publication decide the rest. In this order:
//   1. pictures that are ordered in docs/BILDLISTA.md on nav/arbetslista and delivered by ChatGPT
//   2. finished Azure recordings
//   3. an order for texts that have no voice yet; azure-audio.cjs counts every character and stops at the monthly limit
// Exercises and clues are language and are still read by a reviewer.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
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
    const word = /^(\p{Ll}[\p{Ll} -]*) \((engelska|svenska)[,)]/u.exec(row[2]);
    ordered.set(row[1], word ? { [word[2] === 'svenska' ? 'sv' : 'en']: word[1] } : {});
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
    const [language, word] = Object.entries(order ?? {})[0] ?? [];
    const key = language + ':' + word;
    if (!order) refused[number] = 'står inte på bildlistan';
    else if (!hasTransparency(item.bytes)) refused[number] = 'saknar genomskinlig bakgrund';
    else if (word && (used.has(key) || Object.hasOwn(links[language], word) || bankWords[language].has(word))) refused[number] = 'ordet har redan en bild';
    else { words[number] = order; if (word) used.add(key); }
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
  const made = addPictures(git) ?? await addVoice(io, git);
  if (!made) return { state: 'nothing-new' };
  const branch = BRANCH_PREFIX + 'auto-' + made.name + '-' + new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  git('checkout', '-q', '-b', branch);
  git('add', '--', 'src/content/addedPictureWords.json', 'src/assets/bornholmslek/bildbank', 'content/audio', 'content/audio-orders', 'docs/content-review/granskade-paket.json');
  git('-c', 'user.name=Blomkampen', '-c', 'user.email=blomkampen@users.noreply.github.com', 'commit', '-q', '-m', made.title);
  io.push(branch);
  const pull = await io.write('/pulls', 'POST', { title: made.title, head: branch, base: 'main', body: made.body + '\n\nGjort automatiskt av scripts/auto-intake.cjs. Går in av sig självt när alla tester är gröna.' });
  return { state: 'package-opened', pr: pull.number, branch };
}

async function main(env = process.env) {
  const live = require('./clue-draft-receiver-live.cjs'), { enabled } = require('./content-publication-live.cjs');
  if (!enabled(env)) { console.log(JSON.stringify({ state: 'disabled' })); return; }
  demand(env.GH_TOKEN && env.BLOMKAMPEN_PUBLICATION_TOKEN && env.BLOMKAMPEN_AUDIO_TOKEN, 'Missing identity');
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
    cloneArchive: branch => {
      const target = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ljud-')), 'arkiv');
      execFileSync('git', ['clone', '-q', '--depth', '1', '--branch', branch, archive, target], { env: withKey(env.BLOMKAMPEN_AUDIO_TOKEN) });
      return target;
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
module.exports = { finishedOrders, hasTransparency, orderedPictures, prepare, reviewPictures };
