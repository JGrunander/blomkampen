import {expect,it} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {gameplayWordLevel} from '@/utils/wordLevels';
const entry=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
it('asks for the Norwegian name while foreign answer rounds retain their own title through Norwegian clues',()=>{
 const norwegian=entry('pop.image.nemo.nb');expect(norwegian.acceptedAnswers).toEqual(['OPPDRAG NEMO']);expect(exerciseHint(publishedCatalog,norwegian,'en')?.hint).toContain('Norwegian title');
 const english=entry('pop.image.nemo.en');expect(english.acceptedAnswers).toEqual(['FINDING NEMO']);const pair=exerciseHint(publishedCatalog,english,'nb')!;expect(pair.hint).toContain('engelske språkversjonen');expect(pair.hint).not.toContain('norske tittelen');
 const film=publishedWords('en').find(w=>w.entryId===english.entryId)!;expect(getHintInLanguage(film,'en','nb').hint).toBe(pair.hint);expect(getHintInLanguage(film,'en','nb').vagueHint).toBe(pair.vagueHint);
});
it('distinguishes character names, original artist names and the Swedish outdoor programme',()=>{
 expect(exerciseHint(publishedCatalog,entry('pop.image.rubble.nb'),'en')?.hint).toContain('character’s Norwegian name');
 expect(exerciseHint(publishedCatalog,entry('pop.image.ed.nb'),'ja')?.hint).toContain('ラテン文字');
 const wild=exerciseHint(publishedCatalog,entry('pop.image.wildkids.nb'),'en')!;expect(wild.hint).toContain('Swedish programme');expect(wild.vagueHint).toContain('Swedish programme');expect(wild.hint).not.toContain('Norwegian title');
 expect(exerciseHint(publishedCatalog,entry('pop.image.ed.sr'),'nb')?.hint).toContain('kyrilliske bokstaver');
});
it('keeps both Norwegian programme answers distinct from foreign format names without leaking those names',()=>{
 for(const [id,word]of [['pop.image.fortet.en','FORT BOYARD'],['pop.image.bastitest.en','TASKMASTER']]){const e=entry(id),p=exerciseHint(publishedCatalog,e,'nb')!;expect(e.acceptedAnswers).toEqual([word]);expect(p.hint.toUpperCase()).not.toContain(word);expect(p.hint).toContain('engelske språkversjonen');}
 expect(entry('pop.image.fortet.nb').acceptedAnswers).toEqual(['FANGENE PÅ FORTET']);expect(entry('pop.image.bastitest.nb').acceptedAnswers).toEqual(['KONGEN BEFALER']);
});
it('does not request Norwegian book names for foreign answers and respects plural creature answers',()=>{
 const school=entry('legacy.en.0435');expect(school.acceptedAnswers).toEqual(['HOGWARTS']);expect(exerciseHint(publishedCatalog,school,'nb')?.hint).not.toContain('på norsk');expect(exerciseHint(publishedCatalog,school,'nb')?.hint).toContain('engelske språkversjonen');
 const plural=exerciseHint(publishedCatalog,entry('legacy.en.0444'),'nb')!,singular=exerciseHint(publishedCatalog,entry('legacy.sv.0444'),'nb')!;expect(plural.hint).toContain('de magiske skapningene');expect(singular.hint).toContain('et magisk vesen');expect(entry('legacy.en.0444').acceptedAnswers).toEqual(['TROLLS']);
});
it('requires Norwegian number words on every foreign clue language and removes script-specific source instructions',()=>{
 const all=publishedCatalog.entries.filter(e=>e.language==='nb'&&e.categoryIds.includes('math-cardinals'));expect(all).toHaveLength(22);
 for(const e of all){const zh=exerciseHint(publishedCatalog,e,'zh-Hans')!,ja=exerciseHint(publishedCatalog,e,'ja')!,ko=exerciseHint(publishedCatalog,e,'ko')!;expect(zh.hint).toContain('挪威语');expect(zh.vagueHint).toContain('挪威语');expect(zh.hint).not.toContain('用汉字');expect(ja.hint).toContain('ノルウェー語');expect(ja.hint).not.toContain('ひらがな');expect(ko.hint).toContain('노르웨이어');expect(ko.hint).not.toContain('한자어');}
 const w=publishedWords('nb').find(w=>w.word==='ÅTTE')!;expect(gameplayWordLevel(w,'nb')).toBe('easy');expect(getHintInLanguage(w,'nb','ja').hint).toContain('ラテン文字');
});
it('keeps the tree article separate from the numeral and correctly separates German and Spanish sentences',()=>{
 const tree=entry('legacy.sv.0144.nb'),number=entry('math.cardinal.3.sv.nb');expect(tree.acceptedAnswers).toEqual(['ET TRE']);expect(number.acceptedAnswers).toEqual(['TRE']);expect(tree.conceptId).not.toBe(number.conceptId);
 expect(exerciseHint(publishedCatalog,tree,'de')?.hint).toContain('Ästen. Beginne');expect(exerciseHint(publishedCatalog,tree,'es')?.hint).toContain('ramas. Empieza');
 const danishTree=exerciseHint(publishedCatalog,tree,'da')!;
 expect(danishTree.hint).toContain('artiklen «et»');
 expect(danishTree.vagueHint).toContain('artiklen «et»');
 expect(exerciseHint(publishedCatalog,number,'da')?.hint).not.toContain('artiklen');
 for(const l of Object.keys(publishedCatalog.languageVariants)as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,tree,l)!;expect(p.hint).toContain('et');expect(p.vagueHint).toContain('et');}
});

it('does not carry Norwegian-only article, city-suffix or country-name demands into foreign word rounds',()=>{
 for(const id of ['legacy.en.0144','geo.capital.LU.en','geo.capital.SM.en','geo.word.country.GB.en']){const e=entry(id),p=exerciseHint(publishedCatalog,e,'nb')!;expect(p.hint).toContain('på engelsk');expect(p.hint).not.toContain('«et»');expect(p.vagueHint).not.toContain('«et»');expect(p.hint).not.toContain('«by»');expect(p.vagueHint).not.toContain('«by»');expect(p.hint).not.toContain('norske kortnavnet');}
 const kana=entry('core.tree.ja');expect(kana.acceptedAnswers).toEqual(['き']);expect(exerciseHint(publishedCatalog,kana,'nb')?.hint).toContain('hiragana');
 expect(entry('geo.capital.LU.sv.nb').acceptedAnswers).toEqual(['LUXEMBOURG BY']);expect(entry('geo.capital.SM.sv.nb').acceptedAnswers).toEqual(['SAN MARINO BY']);expect(entry('geo.word.country.GB.sv.nb').acceptedAnswers).toEqual(['STORBRITANNIA']);
});

it('keeps the complete Japanese source title playable when Norwegian is chosen as the clue language',()=>{
 const e=entry('pop.image.aang.ja'),word='アバター でんせつのしょうねんアン';expect(e.acceptedAnswers).toEqual([word]);expect(e.displayWord).toBe(word);expect(e.reading).toBe(word);expect(e.answerUnits).toEqual(Array.from(word));
 const w=publishedWords('ja').find(w=>w.entryId===e.entryId)!;expect(gameplayWordLevel(w,'ja')).toBe('hard');expect(getHintInLanguage(w,'ja','nb').hint).toContain('japanske språkversjonen');expect(e.requiredMediaId).toBe('pop.character.aang');
});
