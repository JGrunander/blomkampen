import {describe,it,expect} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {geographyEntityForEntry} from '@/content/geographyLinks';
import {getCountryCode,getCountryCoords} from '@/utils/countryFlagHelper';
import {geography,getGeoPoint,getMapDefinition,mapProjection} from '@/utils/geography';

describe('geography words keep their identity in every language',()=>{
 it('connects every published country/city concept to flags and real geometry',()=>{
  for(const language of Object.keys(publishedCatalog.languageVariants) as Array<keyof typeof publishedCatalog.languageVariants>){
   const words=new Map(publishedWords(language).map(w=>[w.entryId,w]));
   for(const entry of publishedCatalog.entries.filter(e=>e.language===language&&/^geo\.(country|capital|city)\./.test(e.conceptId))){
    const word=words.get(entry.entryId)!;
    expect(word.geoEntityId,entry.entryId).toBeTruthy();
    const code=getCountryCode(word.word,word.geoEntityId)!;
    expect(getCountryCoords(code),entry.entryId).toBeTruthy();
    const map=getMapDefinition(code)!;
    expect(map,entry.entryId).toBeTruthy();
    expect(map.featureIds.every(id=>geography.features.some(f=>f.id===id)),entry.entryId).toBe(true);
    if(!word.geoEntityId!.startsWith('country:')){
     const point=getGeoPoint(word.geoEntityId)!;
     expect(point,entry.entryId).toBeTruthy();
     const [x,y]=mapProjection(map.bounds)(point.coordinates);
     expect(x,entry.entryId).toBeGreaterThanOrEqual(0);expect(x,entry.entryId).toBeLessThanOrEqual(600);
     expect(y,entry.entryId).toBeGreaterThanOrEqual(0);expect(y,entry.entryId).toBeLessThanOrEqual(400);
    }
   }
  }
 });
 it('does not infer identities from ambiguous or translated word spellings',()=>{
  expect(getCountryCode('БЕОГРАД','capital:RS')).toBe('RS');
  expect(getCountryCode('とうきょう','capital:JP')).toBe('JP');
  expect(getGeoPoint('country:LU')).toBeNull();
  expect(geographyEntityForEntry({conceptId:'unrelated.word'})).toBeUndefined();
  expect(geographyEntityForEntry({conceptId:'geo.country.GB',geoEntityId:'country:GB-ENG'})).toBe('country:GB-ENG');
 });
 it('keeps South African city roles at distinct locations',()=>{
  expect(getGeoPoint('city:ZA:capetown')?.coordinates).not.toEqual(getGeoPoint('capital:ZA')?.coordinates);
  expect(getGeoPoint('city:ZA:bloemfontein')?.coordinates).not.toEqual(getGeoPoint('capital:ZA')?.coordinates);
 });
 it('places the official Beninese capital at Porto-Novo, not Cotonou',()=>{
  const point=getGeoPoint('capital:BJ')!;
  expect(point.name).toBe('Porto-Novo');
  expect(point.coordinates[0]).toBeCloseTo(2.62,1);
  expect(point.coordinates[1]).toBeCloseTo(6.48,1);
 });
});
