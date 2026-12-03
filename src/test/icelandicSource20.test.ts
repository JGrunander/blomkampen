import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import s1 from '../../content/source/icelandic-01.json';
import s2 from '../../content/source/icelandic-02.json';
import s3 from '../../content/source/icelandic-03.json';
import s4 from '../../content/source/icelandic-04.json';
import s5 from '../../content/source/icelandic-05.json';
import s6 from '../../content/source/icelandic-06.json';
import s7 from '../../content/source/icelandic-07.json';
import s8 from '../../content/source/icelandic-08.json';
import s9 from '../../content/source/icelandic-09.json';
import s10 from '../../content/source/icelandic-10.json';
import s11 from '../../content/source/icelandic-11.json';
import s12 from '../../content/source/icelandic-12.json';
import oldEvidence from '../../content/source/icelandic-primary-evidence-13.json';
import priorEvidence from '../../content/source/icelandic-primary-evidence-17.json';
import evidence from '../../content/source/icelandic-primary-evidence-20.json';
import s18 from '../../content/source/icelandic-18.json';
import s19 from '../../content/source/icelandic-19.json';
import s14 from '../../content/source/icelandic-14.json';
import s15 from '../../content/source/icelandic-15.json';
import s16 from '../../content/source/icelandic-16.json';
import {publishedCatalog} from '@/content/runtime';
const require=createRequire(import.meta.url),{auditWithEvidence}=require('../../scripts/audit-icelandic-source-13.cjs');
const sources=[s1,s2,s3,s4,s6,s7,s8,s9,s11,s14,s15,s18,s19],grammars=[s5,s10,s12,s16];
const before=JSON.stringify(sources),result=auditWithEvidence(publishedCatalog,sources,grammars,[oldEvidence,priorEvidence,evidence]);
for(const row of evidence.rows)it(`attaches only the limited primary fact for ${row.word}`,()=>{
 const item=result.ledger.find((x:{entryId:string})=>x.entryId===row.entryId);
 expect(item.primaryFormOrGenderEvidenceRead).toBe(true);expect(item.supplementId).toBe('icelandic20');
 expect(item.fullMeaningAndNativeAcceptance).toBe(false);
 expect(result.primaryEvidenceSupplement.ledger.find((x:{entryId:string})=>x.entryId===row.entryId)).toEqual({...row,supplementId:'icelandic20'});
});
it('keeps all candidates,levels,clues and dated source evidence intact',()=>{
 expect(JSON.stringify(sources)).toBe(before);
 expect(result.candidateEntries).toBe(448);expect(result.vocabularyCandidates).toBe(400);expect(result.grammarCandidates).toBe(48);expect(result.candidateCluePairs).toBe(5824);
 expect(result.primaryEvidenceSupplement.facts).toBe(35);
 expect(result.sourceLexicalBeforeSupplement.noun).toEqual({candidates:312,primaryEvidence:59,open:253});
 expect(result.lexical).toEqual({noun:{candidates:312,primaryEvidence:87,open:225},verb:{candidates:32,primaryEvidence:25,open:7},adjective:{candidates:56,primaryEvidence:27,open:29}});
 expect(result.unacceptedEasyVocabularyAnswers).toBe(77);expect(result.targetAccepted).toBe(false);expect(result.publishedIcelandicEntries).toBe(0);
});
it('rejects duplicate or already-counted evidence',()=>{
 expect(()=>auditWithEvidence(publishedCatalog,sources,grammars,[oldEvidence,priorEvidence,evidence,evidence])).toThrow('Duplicate evidence ID');
 const bad=structuredClone(evidence);bad.rows[0].entryId=s1.rows[0].entryId;bad.rows[0].word=s1.rows[0].displayWord;bad.rows[0].grammaticalGender='masculine';expect(()=>auditWithEvidence(publishedCatalog,sources,grammars,[oldEvidence,priorEvidence,bad])).toThrow('Evidence already counted');
}, 20_000);
for(const key of ['entryId','word','partOfSpeech','grammaticalGender','fact','sourceUrl','location'] as const)it(`rejects broken ${key} evidence identity`,()=>{
 const bad=structuredClone(evidence);bad.rows[0][key]=key==='sourceUrl'||key==='location'?'':'incorrect';
 expect(()=>auditWithEvidence(publishedCatalog,sources,grammars,[oldEvidence,priorEvidence,bad])).toThrow();
});
for(const key of ['read','fullDictionaryEntryRead','fullMeaningAndNativeAcceptance','actualTTS'] as const)it(`rejects false ${key} claims`,()=>{
 const bad=structuredClone(evidence);bad.rows[0][key]=!bad.rows[0][key];expect(()=>auditWithEvidence(publishedCatalog,sources,grammars,[oldEvidence,priorEvidence,bad])).toThrow();
});
