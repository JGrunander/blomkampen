import {describe,expect,it} from 'vitest';
import {catalog} from '@/content/catalog';
import {editedEntry,publicationIssues,mergePackage} from '@/content/workflow';
import {validatePackage,kanaInputUnits} from '@/content/validation';
import {wordMatchesFilter} from '@/utils/wordSelection';
import {getCapitalPoint,getMapDefinition,mapProjection,geography} from '@/utils/geography';
describe('editor publication workflow',()=>{
 it('any changed field revokes approval',()=>{const published={...catalog.entries[0],reviewStatus:'published' as const};const edited=editedEntry(published,{hint:'Ny ledtråd'},catalog);expect(edited.reviewStatus).toBe('draft');expect(publicationIssues(catalog,edited)).toEqual([]);});
 it('prepares Japanese input units after answer edits',()=>{const e=catalog.entries.find(e=>e.language==='ja')!;const edited=editedEntry(e,{acceptedAnswers:['きゃく']},catalog);expect(edited.answerUnits).toEqual(kanaInputUnits('きゃく'));expect(edited.reviewStatus).toBe('draft');});
 it('rejects malformed locales and script declarations without throwing',()=>{for(const field of [{locale:'invalid_locale'},{allowedScripts:42},{name:undefined}]){expect(()=>validatePackage({...catalog,languageVariants:{...catalog.languageVariants,sv:{...catalog.languageVariants.sv,...field}}})).not.toThrow();expect(validatePackage({...catalog,languageVariants:{...catalog.languageVariants,sv:{...catalog.languageVariants.sv,...field}}}).valid).toBe(false);}},15000);
 it('allows restored signs with registered media',()=>expect(publicationIssues(catalog,catalog.entries.find(e=>e.exerciseType==='swedish-sign')!)).toEqual([]));
 it('allows matching new category IDs independent of display labels',()=>expect(wordMatchesFilter({word:'TEST',hint:'Test',category:'Renamed theme',categoryIds:['new-theme'],difficulty:'easy'},{type:'category',categoryKey:'id:new-theme'})).toBe(true));
 it('explicit noun overrides a feelings category for word-class selection',()=>{const word={word:'NIGHTMARE',hint:'',category:'Feelings',partOfSpeech:'noun',difficulty:'hard' as const};expect(wordMatchesFilter(word,{type:'wordclass',wordClass:'substantiv'})).toBe(true);expect(wordMatchesFilter(word,{type:'wordclass',wordClass:'adjektiv'})).toBe(false);});
 it('does not lose two local changes when importing a third',()=>{const local={...catalog,entries:catalog.entries.map((e,i)=>i<2?{...e,hint:'Local '+i}:e)};const result=mergePackage({...catalog,entries:[{...catalog.entries[2],hint:'Imported'}]},local);expect(result.valid).toBe(true);expect(result.merged?.entries[0].hint).toBe('Local 0');expect(result.merged?.entries[1].hint).toBe('Local 1');expect(result.merged?.entries[2].hint).toBe('Imported');});
});
describe('shared geography',()=>{
 it('contains 29 countries/units plus the separate UK geometry',()=>{expect(Object.keys(geography.countries)).toHaveLength(30);for(const map of Object.values(geography.countries)){expect(map.featureIds.length).toBeGreaterThan(0);expect(map.bounds.every(Number.isFinite)).toBe(true);expect(map.featureIds.every(id=>geography.features.some(f=>f.id===id))).toBe(true);}});
 it('highlights England rather than the whole United Kingdom',()=>{const map=getMapDefinition('GB-ENG')!;expect(map.featureIds.map(id=>geography.features.find(f=>f.id===id)?.name)).toEqual(['England']);});
 it('projects all five capitals inside their country view',()=>{for(const name of ['STOCKHOLM','OSLO','COPENHAGEN','HELSINKI','REYKJAVIK']){const point=getCapitalPoint(name)!;expect(point.coordinates).toHaveLength(2);const code={STOCKHOLM:'SE',OSLO:'NO',COPENHAGEN:'DK',HELSINKI:'FI',REYKJAVIK:'IS'}[name]!;const xy=mapProjection(getMapDefinition(code)!.bounds)(point.coordinates);expect(xy[0]).toBeGreaterThan(0);expect(xy[0]).toBeLessThan(600);expect(xy[1]).toBeGreaterThan(0);expect(xy[1]).toBeLessThan(400);}});
});
