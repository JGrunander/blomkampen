import {describe,it,expect} from 'vitest';
import {catalog,checkAnswer,publishedWords} from '@/content/catalog';
import {equivalentEntry,exerciseHint} from '@/content/exercises';
import {validatePackage,type ContentPackage} from '@/content/validation';
import {wordMatchesFilter} from '@/utils/wordSelection';
import coverage from '../../content/source/french-coverage.json';
import svCorrections from '../../content/source/existing-review/sv.json';
import enCorrections from '../../content/source/existing-review/en.json';
import srCorrections from '../../content/source/existing-review/sr.json';
const reviewedAnswers=new Map([...svCorrections,...enCorrections,...srCorrections].filter(e=>'replacementDisplayWord' in e).map(e=>[e.entryId,(e as {replacementDisplayWord:string}).replacementDisplayWord]));
const get=(id:string)=>catalog.entries.find(e=>e.entryId===id)!;
const fr=catalog.entries.filter(e=>e.language==='fr'&&e.reviewStatus==='published');
describe('complete French vocabulary and native grammar',()=>{
 it('covers every published Swedish vocabulary meaning, with tense practice adapted separately',()=>{
  const concepts=new Set(fr.map(e=>e.conceptId));
  const missing=catalog.entries.filter(e=>e.language==='sv'&&e.reviewStatus==='published'&&e.exerciseType==='vocabulary'&&!e.learningGoals?.includes('tense')&&!e.supportCluesFromEntryId&&!concepts.has(e.conceptId));
  expect(missing.map(e=>e.entryId)).toEqual([]);
  expect(coverage).toHaveLength(427);
 });
 it('guards every legacy source word and provides real Swedish, English and French direct/indirect clues',()=>{
  for(const row of coverage){
   const source=get(row.sourceEntryId),entry=get(row.frenchEntryId);
   expect(source.displayWord).toBe(reviewedAnswers.get(row.sourceEntryId)??row.sourceWord);
   const meaning=source.supportCluesFromEntryId?get(source.supportCluesFromEntryId):source;
   const target=entry.supportCluesFromEntryId?get(entry.supportCluesFromEntryId):entry;
   expect(target.conceptId).toBe(meaning.conceptId);
   for(const language of ['sv','en','fr'] as const){
    const clue=exerciseHint(catalog,entry,language);
    expect(clue?.hint.length,row.frenchEntryId+' '+language).toBeGreaterThan(4);
    expect(clue?.vagueHint?.length).toBeGreaterThan(5);
    expect(clue?.hint).not.toBe(clue?.vagueHint);
   }
  }
 });
 it('uses explicit reversible legacy entry links without borrowing unrelated words or grammar',()=>{
  const source=get('legacy.sv.0089'),target=get('extension.fr.sv.0089');
  expect(equivalentEntry(catalog,source,'fr')?.entryId).toBe(target.entryId);
  expect(equivalentEntry(catalog,target,'sv')?.entryId).toBe(source.entryId);
  expect(equivalentEntry(catalog,target,'en')?.displayWord).toBe('ICE CREAM');
  expect(equivalentEntry(catalog,get('extension.fr.sv.0474'),'en')?.displayWord).toBe('FLOORBALL');
  expect(get('extension.fr.sv.0474').displayWord).toBe('floorball');
  expect(get('extension.fr.en.0474').displayWord).toBe('base-ball');
  expect(get('extension.fr.sr.0474').displayWord).toBe('volley-ball');
  expect(get('extension.fr.sv.0163').displayWord).not.toBe(get('extension.fr.en.0163').displayWord);
  for(const entry of fr.filter(e=>e.exerciseType==='grammar-completion'))expect(equivalentEntry(catalog,entry,'sv')).toBeNull();
 });
 it('rejects dangling and grammatical translation links at the content boundary',()=>{
  const source={...get('extension.fr.sv.0089')};
  const english={...get('legacy.en.0089'),translationEntryIds:undefined};
  const grammar=get('practice.en.past');
  const bank:ContentPackage={...catalog,entries:[source,english,grammar]};
  const linkIssues=()=>validatePackage(bank).issues.filter(issue=>
    issue.entryId===source.entryId&&issue.field==='translationEntryIds');

  source.translationEntryIds={en:english.entryId};
  expect(linkIssues()).toEqual([]);
  source.translationEntryIds={en:'missing'};
  expect(linkIssues()).toHaveLength(1);
  source.translationEntryIds={en:grammar.entryId};
  expect(linkIssues()).toHaveLength(1);
 });
 it('keeps French colour agreement, irregular plurals and accents exact',()=>{
  for(const [id,correct,wrong] of [
   ['agreement-orange','orange','oranges'],['agreement-rose','roses','rose'],
   ['agreement-compound','bleu clair','bleues claires'],['plural-irregular','chevaux','chevals'],
   ['compound-plural','arcs-en-ciel','arc-en-ciels'],['past-ecrire','écrit','ecrit'],
   ['negation','pas',''],['imperfect','jouais','joue']]){
   expect(checkAnswer(get('practice.fr.'+id),correct)).toBe(true);
   expect(checkAnswer(get('practice.fr.'+id),wrong)).toBe(false);
  }
  const verb=publishedWords('fr').find(e=>e.entryId==='practice.fr.imperfect')!;
  expect(wordMatchesFilter(verb,{type:'wordclass',wordClass:'tempus'})).toBe(true);
  expect(get('extension.fr.sv.0069').partOfSpeech).toBe('adjective');
  expect(get('extension.fr.sv.0402').partOfSpeech).toBe('proper-noun');
 });
});

