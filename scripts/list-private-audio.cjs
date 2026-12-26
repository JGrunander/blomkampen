'use strict';
// Lists finished Azure recordings in content/audio/private-audio.json, so that the
// game uses them: node scripts/list-private-audio.cjs <checkout of the private audio/azure branch> <orderId>...
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { readList, speechKey } = require('./fetch-private-audio.cjs');
const { VOICES } = require('./azure-audio.cjs');

function list({ root, audio, orders, commit }) {
  const target = path.join(root, 'content/audio/private-audio.json');
  const value = JSON.parse(fs.readFileSync(target, 'utf8'));
  const known = new Set(readList(value).filter(file => file.text).map(file => file.language + ':' + speechKey(file.text)));
  const files = [], replaced = new Set();
  for (const id of orders) {
    const order = JSON.parse(fs.readFileSync(path.join(root, 'content/audio-orders', id + '.json'), 'utf8'));
    for (const clip of order.clips) {
      const locale = VOICES[clip.voice].locale, base = `azure/${locale}/${clip.id}`, language = locale.slice(0, 2);
      const manifest = JSON.parse(fs.readFileSync(path.join(audio, base + '.json'), 'utf8'));
      const sha256 = createHash('sha256').update(fs.readFileSync(path.join(audio, base + '.mp3'))).digest('hex');
      if (manifest.text !== clip.text || manifest.sha256 !== sha256) throw Error('The recording does not match its order: ' + clip.id);
      const key = language + ':' + speechKey(clip.text);
      // A recording with a given pronunciation replaces the earlier one.
      if (known.has(key)) { if (!clip.say || replaced.has(key)) continue; replaced.add(key); }
      known.add(key);
      files.push({ language, text: clip.text, path: base + '.mp3', sha256 });
    }
  }
  // Every Azure recording comes from one commit, so that a build fetches one package.
  const speech = value.sources.flatMap(source => source.files.filter(file => file.path.startsWith('azure/')));
  for (const file of speech) {
    const bytes = fs.readFileSync(path.join(audio, file.path));
    if (createHash('sha256').update(bytes).digest('hex') !== file.sha256) throw Error('A recording in use has changed: ' + file.path);
  }
  const other = value.sources.map(source => ({ ...source, files: source.files.filter(file => !file.path.startsWith('azure/')) })).filter(source => source.files.length);
  value.sources = [...other, { commit, files: [...speech.filter(file => !replaced.has(file.language + ':' + speechKey(file.text))), ...files] }];
  readList(value);
  const text = '{\n  "sources": [\n' + value.sources.map(source => `    {\n      "commit": ${JSON.stringify(source.commit)},\n      "files": [\n` +
    source.files.map(file => '        ' + JSON.stringify(file)).join(',\n') + '\n      ]\n    }').join(',\n') + '\n  ]\n}\n';
  fs.writeFileSync(target, text);
  return files.length;
}
if (require.main === module) {
  const [audio, ...orders] = process.argv.slice(2);
  const commit = execFileSync('git', ['-C', audio, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  console.log(list({ root: path.resolve(__dirname, '..'), audio, orders, commit }) + ' recordings listed');
}
module.exports = { list };
