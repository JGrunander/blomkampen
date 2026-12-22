// Preflight or stage an approved manifest into a new build-only directory.
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const imageFormats = { '.png': 'png_pipe', '.webp': 'webp_pipe' };
const audioFormats = { '.mp3': 'mp3', '.wav': 'wav' };
const maxBytes = 5 * 1024 * 1024;
const maxPixels = 4 * 1024 * 1024;
const maxAudioSeconds = 120;
const validationSampleRate = 8_000;
const stageableStates = new Set(['ready', 'integrated', 'production-verified']);
const heldSwedishSpeech = new Set(['sv-rhyme-015', 'sv-rhyme-215']);
const imageId = /^[a-z0-9][a-z0-9-]*$/;
const audioId = /^[a-z0-9][a-z0-9_-]*$/;
const validId = (id, kind) => typeof id === 'string' && (kind === 'images' ? imageId : audioId).test(id);
const languageTag = value => typeof value === 'string' &&
  /^[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-(?:[A-Z]{2}|[0-9]{3}))?$/.test(value);

function audioRejection(bytes, format) {
  const maxOutputBytes = maxAudioSeconds * validationSampleRate * 2;
  const decoded = spawnSync('ffmpeg', [
    '-hide_banner', '-v', 'error', '-xerror', '-threads', '1',
    '-protocol_whitelist', 'pipe', '-f', format, '-i', 'pipe:0',
    '-map', '0:a:0', '-vn', '-sn', '-dn', '-ac', '1', '-ar', String(validationSampleRate),
    '-t', String(maxAudioSeconds + 1), '-f', 's16le', 'pipe:1',
  ], { input: bytes, maxBuffer: maxOutputBytes + validationSampleRate * 2 + 4096, timeout: 5000 });
  if (decoded.error?.code === 'ENOENT') throw Error('Audio preflight requires ffmpeg');
  if (decoded.error || decoded.status !== 0 || !decoded.stdout?.length) return 'audio-decode-failed';
  if (decoded.stdout.length > maxOutputBytes) return 'audio-too-long';
  if (!decoded.stdout.some(byte => byte !== 0)) return 'audio-silent';
  return null;
}

function imageRejection(bytes, format) {
  const decoded = spawnSync('ffmpeg', [
    '-hide_banner', '-v', 'error', '-xerror', '-threads', '1',
    '-max_pixels', String(maxPixels), '-protocol_whitelist', 'pipe',
    '-f', format, '-i', 'pipe:0', '-filter_threads', '1',
    '-vf', 'format=rgba,alphaextract', '-c:v', 'pam', '-pix_fmt', 'gray',
    '-threads', '1', '-frames:v', '1', '-f', 'image2pipe', 'pipe:1',
  ], { input: bytes, maxBuffer: maxPixels + 4096, timeout: 5000 });
  if (decoded.error?.code === 'ENOENT') throw Error('Image preflight requires ffmpeg');
  if (decoded.error || decoded.status !== 0 || !decoded.stdout) return 'image-decode-failed';

  const headerEnd = decoded.stdout.indexOf('\nENDHDR\n');
  if (headerEnd < 0 || headerEnd > 256) return 'image-decode-failed';
  const header = decoded.stdout.toString('ascii', 0, headerEnd);
  const dimensions = /^P7\nWIDTH (\d+)\nHEIGHT (\d+)\nDEPTH 1\nMAXVAL 255\nTUPLTYPE GRAYSCALE$/.exec(header);
  if (!dimensions) return 'image-decode-failed';
  const [, widthValue, heightValue] = dimensions;
  const width = Number(widthValue), height = Number(heightValue);
  const alpha = decoded.stdout.subarray(headerEnd + '\nENDHDR\n'.length);
  if (!width || !height || alpha.length !== width * height || alpha.length > maxPixels) {
    return 'image-decode-failed';
  }
  if (!alpha.includes(0)) return 'image-has-no-transparent-pixels';
  if (!alpha.includes(255)) return 'image-has-no-opaque-subject';
  const corners = [0, width - 1, (height - 1) * width, alpha.length - 1];
  return corners.every(index => alpha[index] === 0) ? null : 'image-corners-not-transparent';
}

function inspectAsset(bank, asset, idCount) {
  if (idCount !== 1 || !validId(asset.id, asset.kind)) return 'invalid-or-duplicate-id';
  if (asset.qa?.passed !== true || asset.qa?.rejected === true || !asset.fallback) return 'qa-or-fallback-missing';
  const speech = asset.kind === 'speech';
  if (speech ? !languageTag(asset.scope) : asset.scope !== 'language-independent') return 'invalid-asset-scope';
  if (speech && asset.scope === 'sv' && heldSwedishSpeech.has(asset.id)) return 'speech-held-for-review';
  if (asset.kind !== 'images' && asset.deliveryAllowed !== true) return 'private-delivery-unapproved';
  if (typeof asset.bankFile !== 'string' || path.isAbsolute(asset.bankFile)) return 'invalid-bank-path';

  let file, bytes;
  try {
    file = fs.realpathSync(path.resolve(bank, asset.bankFile));
    if (!file.startsWith(bank + path.sep)) return 'unsafe-bank-path';
    const stat = fs.statSync(file);
    if (!stat.isFile() || stat.size > maxBytes) return 'unsupported-bank-object';
    bytes = fs.readFileSync(file);
  } catch {
    return 'unreadable-bank-object';
  }
  if (bytes.length > maxBytes) return 'unsupported-bank-object';
  const extension = path.extname(file).toLowerCase();
  const formats = asset.kind === 'images' ? imageFormats : audioFormats;
  if (!Object.hasOwn(formats, extension) || (asset.kind === 'effects' && extension !== '.mp3')) return 'unexpected-format';
  if (crypto.createHash('sha256').update(bytes).digest('hex') !== asset.sha256) return 'hash-mismatch';
  const rejection = asset.kind === 'images'
    ? imageRejection(bytes, formats[extension]) : audioRejection(bytes, formats[extension]);
  if (rejection) return rejection;
  const directory = speech ? 'speech/' + asset.scope : asset.kind;
  return { asset, bytes, name: directory + '/' + asset.id + '-' + asset.sha256.slice(0, 12) + extension };
}

const [bankArg, manifestArg, outputArg] = process.argv.slice(2);
if (!bankArg || !manifestArg || !outputArg || process.argv.length !== 5) {
  throw Error('Usage: node scripts/stage-approved-assets.mjs BANK MANIFEST OUTPUT|--dry-run');
}
const dryRun = outputArg === '--dry-run';
const bank = fs.realpathSync(bankArg);
const manifest = JSON.parse(fs.readFileSync(manifestArg, 'utf8'));
if (manifest.version !== 1 || !Array.isArray(manifest.assets)) throw Error('Invalid asset manifest');
const eligible = manifest.assets.filter(asset => stageableStates.has(asset?.state) &&
  ['effects', 'images', 'speech'].includes(asset.kind));
const idCounts = new Map();
for (const { id } of eligible) idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
const jobs = [], rejected = [];
for (const asset of eligible) {
  const result = inspectAsset(bank, asset, idCounts.get(asset.id));
  if (typeof result === 'string') {
    const id = validId(asset.id, asset.kind) ? asset.id : null;
    rejected.push({ id, kind: asset.kind, reason: result });
  } else jobs.push(result);
}

if (dryRun || rejected.length) {
  const accepted = jobs.map(({ asset: { id, kind, sha256 } }) => ({ id, kind, sha256 }));
  console.log(JSON.stringify({ accepted, rejected }, null, 2));
  if (rejected.length) process.exitCode = 1;
} else {
  // The caller supplies a new path. A conflicted manifest must not result in
  // an index that looks like the entire package was staged successfully.
  const out = path.resolve(outputArg);
  fs.mkdirSync(out);
  try {
    const index = { effects: {}, images: {} };
    for (const { asset, bytes, name } of jobs) {
      const target = path.join(out, name);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, bytes, { flag: 'wx' });
      const entries = asset.kind === 'speech' ? ((index.speech ??= {})[asset.scope] ??= {}) : index[asset.kind];
      entries[asset.id] = { file: name, fallback: asset.fallback };
    }
    fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 2) + '\n', { flag: 'wx' });
  } catch (error) {
    fs.rmSync(out, { recursive: true, force: true });
    throw error;
  }
  console.log('Staged ' + jobs.length + ' assets; deployment and playback QA still required.');
}
