import type { ContentEntry, ContentPackage } from './validation';
export interface GrammarReview {
  patches: Record<string, {expectedAnswer:string; changes:Partial<ContentEntry>}>;
  entries: ContentEntry[];
  clueSets: NonNullable<ContentPackage['clueSets']>;
}
/** Reproducible editorial layer. Historical sources stay intact; editor and build use this same result. */
export function applyGrammarReview(source:ContentPackage, review:GrammarReview):ContentPackage {
  const ids=new Set(source.entries.map(e=>e.entryId));
  for(const id of Object.keys(review.patches))if(!ids.has(id))throw Error('Grammar review target missing: '+id);
  const entries=source.entries.map(entry=>{
    const correction=review.patches[entry.entryId];
    if(!correction)return entry;
    if(entry.acceptedAnswers[0]!==correction.expectedAnswer)throw Error('Grammar review answer changed: '+entry.entryId);
    return {...entry,...correction.changes};
  });
  for(const entry of review.entries){
    if(ids.has(entry.entryId))throw Error('Duplicate grammar foundation entry: '+entry.entryId);
    ids.add(entry.entryId);entries.push(entry);
  }
  const clueSets={...source.clueSets,...review.clueSets};
  return {...source,clueSets,entries:entries.map(e=>{
    const pair=e.supportClueKey&&clueSets[e.supportClueKey]?.[e.language];
    if(!pair||!e.exercisePrompt)return e;
    const append=(text:string)=>e.exercisePrompt==='___'?(text.includes('___')?text:text+' ___'):text+'\n'+e.exercisePrompt;
    return {...e,hint:append(pair.hint),vagueHint:append(pair.vagueHint)};
  })};
}
