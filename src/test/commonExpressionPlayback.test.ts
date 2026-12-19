import { describe, expect, it } from 'vitest';
import { createCommonExpressionPlayback, type CommonExpressionAudioPort } from '../utils/commonExpressionPlayback';

function harness(pitch = true) {
  let muted = false;
  let externalStops = 0;
  const clips: Array<CommonExpressionAudioPort & { paused: number; started: number; reject: (error: Error) => void }> = [];
  const controller = createCommonExpressionPlayback({
    isMuted: () => muted,
    stopExternal: () => { externalStops++; },
    createAudio() {
      let reject!: (error: Error) => void;
      const pending = new Promise<void>((_, fail) => { reject = fail; });
      const clip: typeof clips[number] = {
        playbackRate: 0, onended: null, onerror: null, paused: 0, started: 0, reject,
        play() { this.started++; return pending; },
        pause() { this.paused++; },
      };
      if (pitch) clip.preservesPitch = false;
      clips.push(clip);
      return clip;
    },
  });
  return { controller, clips, mute() { muted = true; controller.stop(); }, externalStops: () => externalStops };
}

describe('#752 common expression audio primitive (inactive candidate)', () => {
  it('switches support/target clips, preserves pitch and ignores a late previous failure', async () => {
    const h = harness();
    const first = h.controller.play('approved-sv', 'normal');
    expect(h.clips[0].playbackRate).toBe(1);
    expect(h.clips[0].preservesPitch).toBe(true);
    const late = h.clips[0].onerror!;
    const second = h.controller.play('approved-en', 'slow');
    expect(await first).toBe('cancelled');
    expect(h.clips[0].paused).toBe(1);
    expect(h.clips[1].playbackRate).toBe(0.75);
    expect(h.clips[1].preservesPitch).toBe(true);
    late(new Event('error'));
    h.clips[0].reject(new Error('late'));
    await Promise.resolve();
    expect(h.clips[1].paused).toBe(0);
    h.clips[1].onended!(new Event('ended'));
    expect(await second).toBe('ended');
    expect(h.externalStops()).toBe(2);
  });
  it('stops on mute and rejects new muted requests without creating a clip', async () => {
    const h = harness();
    const pending = h.controller.play('approved-sv', 'slow');
    h.mute();
    expect(await pending).toBe('cancelled');
    expect(h.clips[0].paused).toBe(1);
    expect(await h.controller.play('approved-en', 'normal')).toBe('cancelled');
    expect(h.clips).toHaveLength(1);
  });
  it('does not silently play at changed pitch or fetch a missing approved URL', async () => {
    const h = harness(false);
    expect(await h.controller.play('approved-sv', 'slow')).toBe('unavailable');
    expect(h.clips[0].started).toBe(0);
    expect(await h.controller.play(null, 'normal')).toBe('unavailable');
    expect(h.clips).toHaveLength(1);
  });
  it('settles playback rejection, media failure and repeated stop without overlap', async () => {
    const h = harness();
    const first = h.controller.play('approved-sv', 'normal');
    h.clips[0].reject(new Error('fail'));
    expect(await first).toBe('error');
    const second = h.controller.play('approved-sv', 'normal');
    h.clips[1].onerror!(new Event('error'));
    expect(await second).toBe('error');
    const third = h.controller.play('approved-sv', 'normal');
    h.controller.stop();
    h.controller.stop();
    expect(await third).toBe('cancelled');
    expect(h.clips[2].paused).toBe(1);
  });
});
