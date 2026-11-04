import {describe,it,expect} from 'vitest';
import {readFileSync,writeFileSync} from 'node:fs';
import {publishedWords} from '@/content/runtime';
import {eligibleGameplayWords} from '@/utils/wordSelection';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {exerciseHint} from '@/content/exercises';
import type {ContentLanguage} from '@/content/validation';
const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
const langs=(process.env.REVIEW_LANGUAGES??'de,es,fr,zh-Hans,ja,ko').split(',') as ContentLanguage[];
const summary:Record<string,unknown>={};
describe('Language-specific beginner expansion',()=>{
 for(const lang of langs){
 const words=publishedWords(lang);const pool=eligibleGameplayWords(words,'easy',lang);const unique=new Set(pool.map(w=>w.word));
 it(`${lang}: at least 400 unique playable answers, with no grammar/exams/geography`,()=>{
 console.log(lang,pool.length,unique.size);expect(unique.size).toBe(400);
 for(const w of pool){expect(w.categoryIds).not.toContain('practice-wordclasses');expect(w.geoEntityId).toBeUndefined();expect(w.exerciseType).not.toBe('grammar-completion');expect(w.entryId).not.toMatch(/^(exam\.|geo\.)/);}
 summary[lang]={playableEasyEntries:pool.length,uniqueEasyAnswers:unique.size,clueLanguageLookups:pool.length*9,answers:[...unique].sort()};
 });
 it(`${lang}: both clue choices resolve in all nine languages independently of level`,()=>{
 for(const w of pool){const e=bank.entries.find((e:any)=>e.entryId===w.entryId)!;
 for(const clueLang of Object.keys(bank.languageVariants)){
 const pair=exerciseHint(bank,e,clueLang as ContentLanguage);expect(pair,w.entryId+' '+clueLang).toBeTruthy();
 expect(pair!.hint.trim()).toBeTruthy();expect(pair!.vagueHint.trim()).toBeTruthy();expect(pair!.hint).not.toBe(pair!.vagueHint);
 expect(pair!.hint+pair!.vagueHint,w.entryId+' '+clueLang).not.toContain('___');expect(gameplayWordLevel({...w,hint:pair!.vagueHint},lang)).toBe('easy');
 }}
 });
 }
 it('keeps language-specific spelling decisions and native input intact',()=>{
 for(const [lang,word] of [['de','SCHMETTERLING'],['fr','CYGNE'],['es','JERSEY'],['ko','얇다']] as const){expect(eligibleGameplayWords(publishedWords(lang),'easy',lang).some(w=>w.word===word)).toBe(false);}
 const heavy=bank.entries.find((e:any)=>e.entryId==='beginner.zh-Hans.20261104.basic.adjective.heavy');expect(heavy.reading).toBe('zhòng');expect(heavy.answerUnits.join('')).toBe('重');
 const clean=bank.entries.find((e:any)=>e.entryId==='beginner.ja.20261104.basic.adjective.clean');expect(clean.partOfSpeech).toBe('na-adjective');expect(clean.inputMode).toBe('kana');
 for(const e of bank.entries.filter((e:any)=>/^beginner\.(zh-Hans|ja|ko)\.20261104\.basic\./.test(e.entryId))){expect(e.answerUnits.join('')).toBe(e.acceptedAnswers[0]);expect(e.reading?.trim()).toBeTruthy();}
 });
 it('writes verified pool counts',()=>{writeFileSync('/tmp/beginner-pool-summary.json',JSON.stringify(summary,null,2)+'\n');});
});
