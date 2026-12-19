import { describe, expect, it } from 'vitest';
import { commonExpressionPilotCandidate, commonExpressionPilotPreview } from '../content/commonExpressionPilotCandidate';

describe('#752 common expression pilot candidate', () => {
  it('projects Swedish support and English target without swapping them', () => {
    const view = commonExpressionPilotPreview('sv', 'en')!;
    expect([view.support.language, view.support.text, view.target.language, view.target.text])
      .toEqual(['sv', 'Hej!', 'en', 'Hello!']);
  });

  it('projects English support and Swedish target without changing the image', () => {
    const forward = commonExpressionPilotPreview('sv', 'en')!;
    const reverse = commonExpressionPilotPreview('en', 'sv')!;
    expect([reverse.support.language, reverse.support.text, reverse.target.language, reverse.target.text])
      .toEqual(['en', 'Hello!', 'sv', 'Hej!']);
    expect(reverse.id).toBe(forward.id);
    expect(reverse.image).toBe(forward.image);
  });

  it('does not silently broaden the pilot to unsupported language pairs', () => {
    for (const [support, target] of [['sv', 'sv'], ['en', 'en'], ['fi', 'en'], ['sv', 'fr'], ['', 'en'], ['en-US', 'sv']]) {
      expect(commonExpressionPilotPreview(support, target)).toBeNull();
    }
  });

  it('preserves the approved playback requirements as a contract, not an audio implementation', () => {
    expect(commonExpressionPilotCandidate.playback).toEqual({
      normalRate: 1, slowRate: 0.75, preservePitch: true, interruptPrevious: true,
    });
  });

  it('keeps the existing image ID and candidate checksum without claiming delivery', () => {
    expect(commonExpressionPilotCandidate.id).toBe('common-expression.hello');
    expect(commonExpressionPilotCandidate.image).toEqual({
      filename: 'spraklekar-common-expression-hello.webp',
      sha256: '34a800b789d3e0ad296ce837c6bf2c1c3ed55b4152bdc335a91c720576cef360',
      status: 'candidate-awaiting-delivery-and-acceptance',
    });
  });

  it('never promotes candidate audio or content to a playable state', () => {
    for (const [support, target] of [['sv', 'en'], ['en', 'sv']]) {
      const view = commonExpressionPilotPreview(support, target)!;
      expect(view.status).toBe('candidate');
      expect(view.playable).toBe(false);
      expect(view.support.audio.status).toBe('pending');
      expect(view.target.audio.status).toBe('pending');
      expect(view).not.toHaveProperty('difficulty');
      expect(view).not.toHaveProperty('choices');
      expect(view).not.toHaveProperty('score');
    }
    expect(commonExpressionPilotCandidate.phrases.sv.audio.locale).toBe('sv-SE');
    expect(commonExpressionPilotCandidate.phrases.en.audio.locale).toBe('en-GB');
    expect(commonExpressionPilotCandidate.phrases.en.audio.proposedVoice).toBe('en-GB-SoniaNeural');
    expect(commonExpressionPilotCandidate.phrases.en.audio.proposedSynthesisRate).toBe('-35%');
    expect(commonExpressionPilotCandidate.phrases.en.audio.productionVersion).toBe('sonia-35');
    expect(commonExpressionPilotCandidate.phrases.en.audio.proposedPronunciation).toEqual({
      variant: 'C', alphabet: 'ipa', phoneme: 'heˈləʊ',
      reference: 'https://dictionary.cambridge.org/pronunciation/english/hello',
      actualVoiceVerified: false,
    });
    expect(commonExpressionPilotCandidate.phrases.en.audio.proposedFilename).toBe('common-expression-hello-en.mp3');
    expect(commonExpressionPilotCandidate.phrases.sv.audio.proposedVoice).toBe('sv-SE-SofieNeural');
    expect(commonExpressionPilotCandidate.phrases.sv.audio.proposedSynthesisRate).toBe('-10%');
    expect(commonExpressionPilotCandidate.phrases.sv.audio.proposedFilename).toBe('common-expression-hello-sv.mp3');
  });
});
