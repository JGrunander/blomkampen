'use strict';
// Fetches the approved recordings from the private audio repository when the game
// is built. They may be used in the game but not handed out as loose files, so
// they are never stored in this public repository.
//   content/audio/private-audio.json   what the game uses: exact commit, path and SHA-256
//   BLOMKAMPEN_AUDIO_READ_KEY          read-only key, a build secret in Cloudflare
// Without the key (tests, a local copy) the game is built without the recordings:
// the device voice and the earlier effects are used. With the key every file must
// match exactly, otherwise the build stops and the version already online stays.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const REPOSITORY = 'JGrunander/blomkampen-audio';
const demand = (ok, message) => { if (!ok) throw Error(message); };
const speechKey = text => text.normalize('NFC').trim().toLocaleLowerCase('sv');

function readList(value) {
  demand(value && Array.isArray(value.sources) && Object.keys(value).join() === 'sources', 'Invalid private audio list');
  const files = [], effects = new Set(), speech = new Set();
  for (const source of value.sources) {
    demand(/^[a-f0-9]{40}$/.test(source.commit) && Array.isArray(source.files), 'Private audio must name an exact commit');
    for (const file of source.files) {
      demand(typeof file.path === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]*(\/[a-zA-Z0-9][a-zA-Z0-9_-]*)*\.mp3$/.test(file.path) && /^[a-f0-9]{64}$/.test(file.sha256), 'Invalid private audio file: ' + file?.path);
      if (file.effect !== undefined) {
        demand(Object.keys(file).sort().join() === 'effect,path,sha256' && /^[a-z][a-z-]*$/.test(file.effect) && !effects.has(file.effect), 'Invalid or repeated effect: ' + file.effect);
        effects.add(file.effect);
      } else {
        demand(Object.keys(file).sort().join() === 'language,path,sha256,text' && ['sv', 'en'].includes(file.language) && typeof file.text === 'string' && file.text.trim(), 'Invalid speech: ' + file.path);
        const key = file.language + ':' + speechKey(file.text);
        demand(!speech.has(key), 'Two recordings of the same text: ' + key);
        speech.add(key);
      }
      files.push({ ...file, commit: source.commit });
    }
  }
  return files;
}

async function fetchFile(file, key, fetcher) {
  const url = `https://api.github.com/repos/${REPOSITORY}/contents/${file.path}?ref=${file.commit}`;
  for (let attempt = 1; ; attempt++) {
    let problem;
    try {
      const response = await fetcher(url, { headers: { authorization: 'Bearer ' + key, accept: 'application/vnd.github.raw+json', 'user-agent': 'Blomkampen' }, signal: AbortSignal.timeout(30000) });
      if (response.ok) {
        const bytes = Buffer.from(await response.arrayBuffer());
        demand(createHash('sha256').update(bytes).digest('hex') === file.sha256, 'Private audio differs from the approved file: ' + file.path);
        return bytes;
      }
      problem = 'HTTP ' + response.status;
      demand(response.status >= 500 || response.status === 429, `Private audio not available (${problem}): ${file.path}`);
    } catch (error) {
      if (/^Private audio/.test(error.message)) throw error;
      problem = error.name;
    }
    demand(attempt < 4, `Private audio not available (${problem}): ${file.path}`);
    await new Promise(resolve => setTimeout(resolve, 500 * attempt));
  }
}

async function build({ root, key, fetcher = fetch, log = console.log }) {
  const folder = path.join(root, 'public/ljud'), index = path.join(root, 'src/content/private-audio.generated.json');
  const files = readList(JSON.parse(fs.readFileSync(path.join(root, 'content/audio/private-audio.json'), 'utf8')));
  fs.rmSync(folder, { recursive: true, force: true }); fs.rmSync(index, { force: true });
  if (!files.length) return { state: 'none' };
  if (!key) { log(`Private audio: no read key, building without ${files.length} recordings`); return { state: 'without-key' }; }
  const result = { effects: {}, speech: { sv: {}, en: {} } };
  fs.mkdirSync(folder, { recursive: true });
  const queue = [...files];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let file; (file = queue.shift());) {
      const bytes = await fetchFile(file, key, fetcher).catch(error => { queue.length = 0; throw error; });
      const name = file.sha256.slice(0, 20) + '.mp3';
      fs.writeFileSync(path.join(folder, name), bytes);
      if (file.effect) result.effects[file.effect] = '/ljud/' + name;
      else result.speech[file.language][speechKey(file.text)] = '/ljud/' + name;
    }
  }));
  fs.writeFileSync(index, JSON.stringify(result));
  log(`Private audio: ${files.length} recordings fetched and verified`);
  return { state: 'fetched', files: files.length };
}

if (require.main === module) build({ root: path.resolve(__dirname, '..'), key: process.env.BLOMKAMPEN_AUDIO_READ_KEY })
  .catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { build, readList, speechKey };
