import { afterEach, expect, it, vi } from 'vitest';
import { deflateRawSync, gzipSync } from 'node:zlib';
import { gunzip } from '@/utils/gunzip';
import { decodeSharedWordlist, decodeWordlist, encodeWordlist } from '@/utils/teacherWordlists';
import type { Wordlist } from '@/utils/teacherWordlists';
import { soundLabelParts } from '@/components/SoundPictureLabel';

afterEach(() => vi.unstubAllGlobals());
const sources = import.meta.glob('/src/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

it('uses no regular expression that stops the whole game on an iPad before iOS 16.4', () => {
  const found = Object.entries(sources).filter(([file, text]) => !file.startsWith('/src/test/') && /\(\?<[=!]/u.test(text));
  expect(found.map(([file]) => file)).toEqual([]);
});

it('unpacks every kind of gzip block', () => {
  const texts = ['', 'a', 'ÅÄÖ blomma '.repeat(400), JSON.stringify(Array.from({ length: 900 }, (_, n) => ({ ord: `ord${n * 7919 % 1000}`, n })))];
  for (const text of texts) for (const options of [{ level: 0 }, { level: 1 }, { level: 9 }, { strategy: 4 }]) {
    const packed = gzipSync(text, options);
    expect(new TextDecoder().decode(gunzip(packed, 160000))).toBe(text);
  }
  expect(() => gunzip(gzipSync('x'.repeat(2000)), 1000)).toThrow();
  expect(() => gunzip(gzipSync(texts[2]).subarray(0, 40), 160000)).toThrow();
  expect(() => gunzip(deflateRawSync('x'), 1000)).toThrow();
});

it('opens a packed teacher link where the browser cannot unpack it by itself', async () => {
  const list = { id: 'x', name: 'Veckans ord', lang: 'sv', createdAt: 1, words: Array.from({ length: 30 }, (_, n) => ({
    id: String(n), word: 'BLOMMA' + 'ABCDEFGHIJ'[n % 10] + 'KLM'[Math.floor(n / 10)], hint: 'Den växer på ängen om sommaren', vagueHint: 'Den luktar gott' })) } as unknown as Wordlist;
  const plain = encodeWordlist(list), usual = decodeWordlist(plain)!;
  const payload = 'z.' + gzipSync(plain).toString('base64url');
  expect(usual.words).toHaveLength(30);
  vi.stubGlobal('DecompressionStream', undefined);
  expect((await decodeSharedWordlist(payload))?.words.map(word => word.word)).toEqual(usual.words.map(word => word.word));
  expect(await decodeSharedWordlist('z.H4sIAAAA')).toBeNull();
});

it('divides a label with several words after each space', () => {
  expect(soundLabelParts('en', ' face savouring food ')).toEqual(['face ', 'savouring ', 'food']);
});
