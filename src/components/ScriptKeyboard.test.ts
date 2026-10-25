import {describe,it,expect} from 'vitest';
import {composeHangul,kanaRows,kanaVariants,pinyinCandidates} from './ScriptKeyboard';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {publishedWords} from '@/content/runtime';

describe('in-game East Asian keyboards',()=>{
 it('composes every modern Hangul block without submitting intermediate keys',()=>{
  const l='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',v='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',t=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  for(let i=0;i<11172;i++)expect(composeHangul(l[Math.floor(i/588)]+v[Math.floor(i%588/28)]+t[i%28].trim())).toBe(String.fromCharCode(0xac00+i));
  expect(composeHangul('ㄱㅗㅏ')).toBe('과');expect(composeHangul('ㄷㅏㄹㄱ')).toBe('닭');expect(composeHangul('ㄱㅏㅂㅅ')).toBe('값');
  expect(composeHangul('ㄱ')).toBe('ㄱ');expect(composeHangul('ㄱㅏㄴㅏ')).toBeNull();
 });
 it('makes every supported kana available through keys and variants',()=>{
  const available=new Set<string>();
  for(const c of kanaRows.join(''))for(const kat of [false,true]){
   available.add(kat&&c!=='ー'?String.fromCharCode(c.charCodeAt(0)+0x60):c);
   kanaVariants(c,kat).forEach(v=>available.add(v));
  }
  for(const c of alphabetFor('ja'))expect(available.has(c),c).toBe(true);
 });
 it('keeps every published Chinese character reachable by pinyin',()=>{
  const chars=[...new Set(publishedWords('zh-Hans').flatMap(w=>Array.from(w.word)).filter(c=>/\p{Script=Han}/u.test(c)))];
  const reachable=new Set('abcdefghijklmnopqrstuvwxyz'.split('').flatMap(q=>pinyinCandidates(q,chars)));
  for(const c of chars)expect(reachable.has(c),'Add pinyin reading for '+c).toBe(true);
  expect(pinyinCandidates('mao',chars)).toContain('猫');
 });
});
