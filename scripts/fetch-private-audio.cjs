'use strict';
// Fetches the approved recordings from the private audio repository when the game
// is built. They may be used in the game but not handed out as loose files, so
// they are never stored in this public repository.
//   content/audio/private-audio.json   what the game uses: exact commit, path and SHA-256
//   BLOMKAMPEN_AUDIO_READ_KEY          read-only key, a build secret in Cloudflare
// Without the key (tests, a local copy) the game is built without the recordings:
// the device voice and the earlier effects are used. Cloudflare's build of main
// stops instead, so a lost key never removes the recordings from the game.
// Cloudflare takes 20 000 files. Speech is therefore stored about four recordings to a
// file, one after the other and byte for byte as approved. The index says where each
// one starts and ends: /ljud/<file>.mp3#<start>-<end>. Effects are files of their own.
// With the key every file must
// match exactly, otherwise the build stops and the version already online stays.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { gunzipSync } = require('node:zlib');

const REPOSITORY = 'JGrunander/blomkampen-audio';
const demand = (ok, message) => { if (!ok) throw Error(message); };
// "Banan." in one exercise and "banan" in another are the same recording.
const speechKey = text => text.normalize('NFC').trim().toLocaleLowerCase('sv').replace(/^([^\s.]+)\.$/, '$1');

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

// GitHub allows 5 000 requests an hour. One package for each commit is one request,
// however many recordings the game uses.
function unpack(archive) {
  const files = new Map(), tar = gunzipSync(archive);
  const text = (from, length) => tar.toString('utf8', from, from + length).replace(/\0[\s\S]*$/, '');
  for (let at = 0, long; at + 512 <= tar.length && tar[at];) {
    const size = Number.parseInt(text(at + 124, 12).trim() || '0', 8), type = text(at + 156, 1), prefix = text(at + 345, 155);
    demand(Number.isSafeInteger(size) && size >= 0 && at + 512 + size <= tar.length, 'Private audio package is damaged');
    const body = tar.subarray(at + 512, at + 512 + size);
    if (type === 'x') long = /^\d+ path=(.*)$/m.exec(body.toString('utf8'))?.[1];
    else {
      const name = long ?? (prefix ? prefix + '/' : '') + text(at, 100);
      // The first folder is named by GitHub and is not part of the path.
      if (type === '0' || type === '') files.set(name.slice(name.indexOf('/') + 1), body);
      if (type !== 'g') long = undefined;
    }
    at += 512 + Math.ceil(size / 512) * 512;
  }
  return files;
}

async function fetchPackage(commit, key, fetcher) {
  const url = `https://api.github.com/repos/${REPOSITORY}/tarball/${commit}`;
  for (let attempt = 1; ; attempt++) {
    let problem;
    try {
      const response = await fetcher(url, { headers: { authorization: 'Bearer ' + key, accept: 'application/vnd.github+json', 'user-agent': 'Blomkampen' }, signal: AbortSignal.timeout(120000) });
      if (response.ok) return unpack(Buffer.from(await response.arrayBuffer()));
      problem = 'HTTP ' + response.status;
      demand(response.status >= 500 || response.status === 429, `Private audio not available (${problem}): ${commit}`);
    } catch (error) {
      if (/^Private audio/.test(error.message)) throw error;
      problem = error.name;
    }
    demand(attempt < 4, `Private audio not available (${problem}): ${commit}`);
    await new Promise(resolve => setTimeout(resolve, 500 * attempt));
  }
}

// Recordings with numbers next to each other were ordered together and are often heard together.
// The number decides the file, so that new recordings never move the earlier ones.
const PACK = 4;
function packName(file) {
  const [, name, number] = /^(.*?)(\d+)\D*$/.exec(file.path.slice(0, -4)) ?? [];
  return name === undefined ? file.path : name + ':' + Math.floor(Number(number) / PACK);
}

async function build({ root, key, production = false, fetcher = fetch, log = console.log }) {
  const folder = path.join(root, 'public/ljud'), index = path.join(root, 'src/content/private-audio.generated.json');
  const files = readList(JSON.parse(fs.readFileSync(path.join(root, 'content/audio/private-audio.json'), 'utf8')));
  fs.rmSync(folder, { recursive: true, force: true }); fs.rmSync(index, { force: true });
  if (!files.length) return { state: 'none' };
  demand(key || !production, 'BLOMKAMPEN_AUDIO_READ_KEY is missing: the published game would lose its recordings');
  if (!key) { log(`Private audio: no read key, building without ${files.length} recordings`); return { state: 'without-key' }; }
  const result = { effects: {}, speech: { sv: {}, en: {} } }, packs = new Map();
  fs.mkdirSync(folder, { recursive: true });
  for (const commit of new Set(files.map(file => file.commit))) {
    const found = await fetchPackage(commit, key, fetcher);
    for (const file of files.filter(item => item.commit === commit)) {
      const bytes = found.get(file.path), name = file.sha256.slice(0, 20) + '.mp3';
      demand(bytes, 'Private audio is missing: ' + file.path);
      demand(createHash('sha256').update(bytes).digest('hex') === file.sha256, 'Private audio differs from the approved file: ' + file.path);
      if (file.effect) {
        fs.writeFileSync(path.join(folder, name), bytes);
        result.effects[file.effect] = '/ljud/' + name;
      } else {
        const pack = packName(file);
        if (!packs.has(pack)) packs.set(pack, []);
        packs.get(pack).push({ file, bytes });
      }
    }
  }
  for (const items of packs.values()) {
    items.sort((a, b) => a.file.path < b.file.path ? -1 : 1);
    const all = Buffer.concat(items.map(item => item.bytes)), name = createHash('sha256').update(all).digest('hex').slice(0, 20) + '.mp3';
    fs.writeFileSync(path.join(folder, name), all);
    let start = 0;
    for (const { file, bytes } of items) {
      const end = start + bytes.length;
      demand(createHash('sha256').update(all.subarray(start, end)).digest('hex') === file.sha256, 'Private audio was packed wrongly: ' + file.path);
      result.speech[file.language][speechKey(file.text)] = `/ljud/${name}#${start}-${end}`;
      start = end;
    }
  }
  fs.writeFileSync(index, JSON.stringify(result));
  log(`Private audio: ${files.length} recordings fetched and verified, stored in ${fs.readdirSync(folder).length} files`);
  return { state: 'fetched', files: files.length };
}

if (require.main === module) build({ root: path.resolve(__dirname, '..'), key: process.env.BLOMKAMPEN_AUDIO_READ_KEY, production: process.env.WORKERS_CI_BRANCH === 'main' })
  .catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { build, packName, readList, speechKey, unpack };
