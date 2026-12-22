'use strict';

const digest = /^[a-f0-9]{64}$/;
const stableId = /^[a-z0-9][a-z0-9_-]{0,99}$/;
const languageTag = /^[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-(?:[A-Z]{2}|[0-9]{3}))?$/;
const rate = /^-?(?:\d{1,3})(?:\.\d+)?%$/;
const audioRoot = 'src/assets/bornholmslek/ljud/';

function demand(condition, message) {
  if (!condition) throw Error(message);
}

function speechTarget(language, id) {
  return audioRoot + 'speech/' + language + '/' + id + '.mp3';
}

function validateAudioAsset(asset) {
  demand(asset && stableId.test(asset.id) && ['speech', 'effects'].includes(asset.kind),
    'Invalid audio identity');
  demand(digest.test(asset.sha256) && digest.test(asset.sourceManifestSha256),
    'Audio requires verified file and source-manifest SHA256');
  demand(asset.deliveryAllowed === true && asset.deliveryMode === 'public-game-asset' &&
    asset.state === 'ready' && asset.qa?.passed === true && asset.qa?.rejected !== true,
  'Audio delivery is not explicitly approved');

  if (asset.kind === 'effects') {
    demand(asset.scope === 'shared' && asset.producer === 'ElevenLabs' &&
      asset.exerciseId === 'sound-play:object:' + asset.id &&
      asset.target === audioRoot + asset.id + '.mp3',
    'Effect audio is not bound to its supported game exercise');
    return {
      id: asset.id, kind: asset.kind, scope: asset.scope, target: asset.target,
      sha256: asset.sha256, producer: asset.producer, exerciseId: asset.exerciseId,
      sourceManifestSha256: asset.sourceManifestSha256,
    };
  }

  demand(typeof asset.scope === 'string' && languageTag.test(asset.scope) &&
    typeof asset.locale === 'string' && languageTag.test(asset.locale) &&
    (asset.locale.toLowerCase() === asset.scope.toLowerCase() ||
      asset.locale.toLowerCase().startsWith(asset.scope.toLowerCase() + '-')),
  'Speech language and locale do not match');
  demand(asset.producer === 'Azure' && typeof asset.voice === 'string' && asset.voice &&
    rate.test(asset.rate) && typeof asset.text === 'string' && asset.text.trim() &&
    typeof asset.ssml === 'string' && asset.ssml.includes('<voice name="' + asset.voice + '">') &&
    asset.ssml.includes('<prosody rate="' + asset.rate + '">'),
  'Speech production metadata is incomplete or inconsistent');
  demand(typeof asset.exerciseId === 'string' &&
    /^[a-z0-9][a-z0-9:._-]{1,159}$/.test(asset.exerciseId) &&
    asset.target === speechTarget(asset.scope, asset.id),
  'Speech clip is not bound to a stable game exercise target');
  if (asset.scope === 'en') {
    demand(asset.locale === 'en-GB' && asset.voice === 'en-GB-SoniaNeural' &&
      asset.rate === '-35%',
    'English Azure audio must use Sonia -35%');
  }
  if (asset.scope === 'sv') {
    demand(asset.locale.startsWith('sv-') && asset.voice.startsWith('sv-SE-'),
      'Swedish Azure voice does not match the approved Swedish locale');
  }

  return {
    id: asset.id, kind: asset.kind, scope: asset.scope, locale: asset.locale,
    target: asset.target, sha256: asset.sha256, producer: asset.producer,
    voice: asset.voice, rate: asset.rate, text: asset.text.normalize('NFC').trim(),
    ssml: asset.ssml, exerciseId: asset.exerciseId,
    sourceManifestSha256: asset.sourceManifestSha256,
  };
}

function validateAudioBatch(assets) {
  demand(Array.isArray(assets) && assets.length > 0, 'Audio package must contain assets');
  const ids = new Set();
  const targets = new Set();
  return assets.map(asset => {
    const validated = validateAudioAsset(asset);
    const identity = validated.kind + ':' + validated.scope + ':' + validated.id;
    demand(!ids.has(identity) && !targets.has(validated.target),
      'Audio package contains duplicate identities or targets');
    ids.add(identity);
    targets.add(validated.target);
    return validated;
  });
}

module.exports = { audioRoot, speechTarget, validateAudioAsset, validateAudioBatch };
