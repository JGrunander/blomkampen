import {describe,it,expect} from 'vitest';
import {composeHangul,kanaRows,kanaVariants,pinyinCandidates,koreanVariants,kanaShift,applyKanaMark,normalizePinyin} from './ScriptKeyboard';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {publishedWords} from '@/content/runtime';

describe('in-game East Asian keyboards',()=>{
 it('places shift variants and composition marks on the standard keys',()=>{
  expect(koreanVariants).toEqual({ㅂ:'ㅃ',ㅈ:'ㅉ',ㄷ:'ㄸ',ㄱ:'ㄲ',ㅅ:'ㅆ',ㅐ:'ㅒ',ㅔ:'ㅖ'});
  expect(kanaRows[1]).toBe('たていすかんなにらせ゛゜');
  expect(kanaShift.わ).toBe('を');expect(kanaShift.つ).toBe('っ');
  expect(applyKanaMark('は','゛')).toBe('ば');expect(applyKanaMark('は','゜')).toBe('ぱ');
  expect(applyKanaMark('ウ','゛')).toBe('ヴ');expect(applyKanaMark('あ','゜')).toBe('あ');
  expect(normalizePinyin('lǜ')).toBe('lv');expect(normalizePinyin('lü')).toBe('lv');
 });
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
  expect(pinyinCandidates('yùn',chars)).toContain('熨'); // 熨斗大厦
  expect(pinyinCandidates('shà',chars)).toContain('厦'); // 帝国大厦
  expect(pinyinCandidates('dàn',chars)).toContain('弹'); // 防弹少年团
  expect(pinyinCandidates('jiàng',chars)).toContain('降'); // 降世神通
 });
});
