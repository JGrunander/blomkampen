import {expect,it} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {gameplayWordLevel} from '@/utils/wordLevels';
const entry=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
const numbers=publishedCatalog.entries.filter(e=>e.language==='nb'&&/^math\.(ordinal|tens|large)\./.test(e.entryId));
it('retains distinct Norwegian cardinal and ordinal answers and their individual levels',()=>{
 expect(numbers).toHaveLength(23);
 const checks=[['math.tens.30.sv.nb','TRETTI','medium'],['math.tens.80.sv.nb','ÅTTI','medium'],['math.ordinal.1.sv.nb','FØRSTE','easy'],['math.ordinal.3.sv.nb','TREDJE','medium'],['math.ordinal.6.sv.nb','SJETTE','medium'],['math.ordinal.11.sv.nb','ELLEVTE','hard'],['math.ordinal.100.sv.nb','HUNDREDE','hard'],['math.large.1000000.sv.nb','EN MILLION','hard']];
 for(const[id,word,level]of checks){expect(entry(id).acceptedAnswers).toEqual([word]);const w=publishedWords('nb').find(w=>w.entryId===id)!;expect(gameplayWordLevel(w,'nb')).toBe(level);}
 expect(entry('math.cardinal.6.sv.nb').acceptedAnswers).toEqual(['SEKS']);expect(entry('math.ordinal.6.sv.nb').acceptedAnswers).toEqual(['SJETTE']);
});
it('asks for Norwegian letters and removes inherited foreign-script and suffix exercises',()=>{
 for(const e of numbers){for(const[l,token]of [['zh-Hans','挪威语'],['ja','ノルウェー語'],['ko','노르웨이어']]){const p=exerciseHint(publishedCatalog,e,l as 'ja')!;expect(p.hint).toContain(token);expect(p.vagueHint).toContain(token);expect(p.hint).not.toMatch(/用汉字|ひらがな|한자어|‘째’로 끝나게/);}}
 for(const e of numbers.filter(e=>e.entryId.includes('.ordinal.'))){expect(exerciseHint(publishedCatalog,e,'de')?.hint).not.toContain('der ___ Platz');expect(exerciseHint(publishedCatalog,e,'sr')?.hint).not.toContain('мушком роду');expect(exerciseHint(publishedCatalog,e,'fr')?.hint).not.toContain('masculin');expect(exerciseHint(publishedCatalog,e,'es')?.hint).not.toContain('masculino');}
});
it('requires the complete two-word million expression in both clue choices',()=>{
 const e=entry('math.large.1000000.sv.nb');expect(e.acceptedAnswers).toEqual(['EN MILLION']);for(const[l,token]of [['sv','två ord'],['en','two words'],['sr','двема речима'],['de','zwei Wörtern'],['es','dos palabras'],['zh-Hans','两个挪威语单词'],['ja','二つの単語'],['ko','두 단어'],['fr','deux mots'],['fi','kahdella sanalla']]){const p=exerciseHint(publishedCatalog,e,l as 'sv')!;expect(p.hint).toContain(token);expect(p.vagueHint).toContain(token);}
});
it('corrects Serbian small-count noun agreement without changing foreign answer tasks',()=>{
 expect(exerciseHint(publishedCatalog,entry('math.tens.30.sr'),'sr')?.vagueHint).toBe('3 групе од по десет.');expect(exerciseHint(publishedCatalog,entry('math.tens.40.sr'),'sr')?.vagueHint).toBe('4 групе од по десет.');expect(exerciseHint(publishedCatalog,entry('math.tens.50.sr'),'sr')?.vagueHint).toBe('5 група од по десет.');
 expect(exerciseHint(publishedCatalog,entry('math.ordinal.6.ja'),'ja')?.hint).toContain('ひらがな');expect(exerciseHint(publishedCatalog,entry('math.ordinal.6.de'),'de')?.hint).toContain('der ___ Platz');expect(exerciseHint(publishedCatalog,entry('math.ordinal.6.sr'),'sr')?.hint).toContain('мушком роду');
});
it('returns both actual playable clue choices independently on every available clue language',()=>{
 const w=publishedWords('nb').find(w=>w.entryId==='math.ordinal.6.sv.nb')!;for(const l of Object.keys(publishedCatalog.languageVariants)as (keyof typeof publishedCatalog.languageVariants)[]){const p=getHintInLanguage(w,'nb',l),expected=exerciseHint(publishedCatalog,entry(w.entryId!),l)!;expect(p.hint).toBe(expected.hint);expect(p.vagueHint).toBe(expected.vagueHint);expect(p.hint).not.toBe(p.vagueHint);}
 expect(getHintInLanguage(w,'nb','en').hint).toContain('Norwegian ordinal');expect(getHintInLanguage(w,'nb','en').vagueHint).toContain('number 5');expect(entry(w.entryId!).categoryIds).toContain('math-ordinals');
});
