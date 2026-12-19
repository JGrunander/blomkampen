// #752: editorial pilot only. No runtime import or activation until central QA,
// image delivery and both private audio mappings have actually been accepted.
export const commonExpressionPilotCandidate = {
  id: 'common-expression.hello',
  status: 'candidate',
  playable: false,
  image: {
    filename: 'spraklekar-common-expression-hello.webp',
    sha256: '34a800b789d3e0ad296ce837c6bf2c1c3ed55b4152bdc335a91c720576cef360',
    status: 'candidate-awaiting-delivery-and-acceptance',
  },
  phrases: {
    sv: {
      language: 'sv', text: 'Hej!',
      audio: { status: 'pending', locale: 'sv-SE', proposedVoice: 'sv-SE-SofieNeural', proposedSynthesisRate: '-10%', proposedFilename: 'common-expression-hello-sv.mp3' },
    },
    en: {
      language: 'en', text: 'Hello!',
      audio: { status: 'pending', locale: 'en-GB', proposedVoice: 'en-GB-SoniaNeural', proposedSynthesisRate: '-35%', proposedFilename: 'common-expression-hello-en.mp3', productionVersion: 'sonia-35', proposedPronunciation: { variant: 'C', alphabet: 'ipa', phoneme: 'heˈləʊ', reference: 'https://dictionary.cambridge.org/pronunciation/english/hello', actualVoiceVerified: false } },
    },
  },
  // File names are provisional, not approved game or private intake paths.
  // Synthesis rate is separate from playback rate on the accepted clip.
  // The shared speed control must use the source recording's verified rate;
  // 1x and 0.75x here are relative to the accepted clip, not absolute tempo.
  playback: { normalRate: 1, slowRate: 0.75, preservePitch: true, interruptPrevious: true },
} as const;

// Only the two cross-language pilot directions are supported. These values
// are previews, not playable rounds, answer choices or difficulty settings.
export function commonExpressionPilotPreview(support: string, target: string) {
  if (!((support === 'sv' && target === 'en') || (support === 'en' && target === 'sv'))) {
    return null;
  }
  const pilot = commonExpressionPilotCandidate;
  return {
    id: pilot.id,
    status: pilot.status,
    playable: pilot.playable,
    support: pilot.phrases[support as 'sv' | 'en'],
    target: pilot.phrases[target as 'sv' | 'en'],
    image: pilot.image,
    playback: pilot.playback,
  };
}
