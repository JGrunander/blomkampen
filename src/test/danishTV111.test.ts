import {expect,it} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {answerMatches} from '@/content/answers';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import source from '../../content/source/danish-111.json';
import later116 from '../../content/source/danish-116.json';
import later117 from '../../content/source/danish-117.json';
import later118 from '../../content/source/danish-118.json';
import later119 from '../../content/source/danish-119.json';
import later121 from '../../content/source/danish-121.json';
import later122 from '../../content/source/danish-122.json';
import later128 from '../../content/source/danish-128.json';
// Keep111’s historical total separate from the40 explicitly identified subsequent exercises.
const post111Ids=new Set([...later116.rows,...later117.rows,...later118.rows,...later119.rows,...later121.rows,...later122.rows,...later128.rows].map(r=>r.entry.entryId));
it('plays24 individually assessed TV identities and288 corrected independent language pairs',()=>{const words=publishedWords('da').filter(w=>!post111Ids.has(w.entryId!)).filter(w=>!w.entryId?.startsWith('nursery.lyric.da-faber.expansion113.')).filter(w=>!w.entryId?.startsWith('nursery.lyric.da-faber.expansion112.')),alphabet=new Set(alphabetFor('da'));let n=0;for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!;expect(e.displayWord).toBe(r.entry.displayWord);expect(e.acceptedAnswers).toEqual(r.entry.acceptedAnswers);expect(e.categoryIds).toEqual(r.entry.categoryIds);expect(e.requiredMediaId).toBe(r.entry.requiredMediaId);expect(gameplayWordLevel(words.find(w=>w.entryId===e.entryId)!,'da')).toBe(r.level.level);expect(answerMatches(e,e.displayWord.toLocaleLowerCase('da'),publishedCatalog.languageVariants.da)).toBe(true);expect(isWordSolved(e.displayWord,alphabet)).toBe(true);for(const language of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,language)!;expect(p).toEqual(source.changes.find(c=>c.entryId===e.entryId&&c.language===language)?.after??r.pairs[language]);expect(p.hint).not.toBe(p.vagueHint);n++;}}expect(n).toBe(288);expect(words).toHaveLength(1613);});
it('keeps foreign title requests independent in vague Danish and Norwegian clues',()=>{const pair=(id:string,l:'da'|'nb')=>exerciseHint(publishedCatalog,publishedCatalog.entries.find(e=>e.entryId===id)!,l)!;expect(pair('danish.tv.0','da').vagueHint).toContain('svenske');expect(pair('danish.tv.1','da').vagueHint).toContain('fire bogstaver');expect(pair('danish.tv.9','nb').vagueHint).toContain('norske');expect(pair('danish.tv.11','da').vagueHint).toContain('norske titel på to ord');expect(source.changes).toHaveLength(44);expect(source.newEntries).toBe(0);expect(source.complete).toBe(false);});
