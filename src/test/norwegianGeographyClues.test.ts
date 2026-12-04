import {expect,it} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
const entry=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
it('asks for Norwegian country and city names independently of the selected clue language',()=>{
 const country=entry('legacy.sv.0403.nb'),city=entry('legacy.sv.0400.nb');expect(country.acceptedAnswers).toEqual(['SPANIA']);expect(city.acceptedAnswers).toEqual(['HELSINGFORS']);
 for(const language of ['en','fr','fi','ja','ko']as const){const c=exerciseHint(publishedCatalog,country,language)!,p=exerciseHint(publishedCatalog,city,language)!;expect(c.hint).not.toBe(c.vagueHint);expect(p.hint).not.toBe(p.vagueHint);}
 expect(exerciseHint(publishedCatalog,country,'en')?.vagueHint).toContain('Norwegian country name');expect(exerciseHint(publishedCatalog,city,'fr')?.hint).toContain('ville en norvégien');expect(exerciseHint(publishedCatalog,city,'fi')?.vagueHint).toContain('norjankielisellä');
});
it('distinguishes the Norwegian three-letter country abbreviation from full foreign country names',()=>{
 const nb=entry('legacy.sv.0416.nb');expect(nb.acceptedAnswers).toEqual(['USA']);expect(exerciseHint(publishedCatalog,nb,'fr')?.hint).toContain('trois lettres latines');expect(exerciseHint(publishedCatalog,nb,'ja')?.vagueHint).toContain('ラテン文字三文字');
 const de=entry('shared.next.0416.de');expect(de.acceptedAnswers).toEqual(['VEREINIGTE STAATEN']);const p=exerciseHint(publishedCatalog,de,'nb')!;expect(p.hint).toContain('landets navn på tysk');expect(p.hint).not.toContain('forkortelsen');
 const sr=exerciseHint(publishedCatalog,entry('legacy.sr.0416'),'nb')!;expect(sr.hint).toContain('tre kyrilliske bokstaver');
});
it('makes the selected Norwegian BY and DC suffixes explicit in both native clue choices',()=>{
 const mexico=entry('geo.capital.MX.sv.nb'),dc=entry('geo.capital.US.sv.nb');expect(mexico.acceptedAnswers).toEqual(['MEXICO BY']);expect(dc.acceptedAnswers).toEqual(['WASHINGTON DC']);
 for(const p of [exerciseHint(publishedCatalog,mexico,'nb')!,exerciseHint(publishedCatalog,mexico,'en')!]){expect(p.hint).toMatch(/«by»|“by”/);expect(p.vagueHint).toMatch(/«by»|“by”/);}
 for(const l of ['nb','en','fi','ja']as const){const p=exerciseHint(publishedCatalog,dc,l)!;expect(p.hint).toContain('DC');expect(p.vagueHint).toContain('DC');}
});
it('keeps foreign city rounds free of Norwegian suffixes and avoids leaking the French Mexico answer',()=>{
 const mx=entry('geo.capital.MX.fr');expect(mx.acceptedAnswers).toEqual(['MEXICO','MEXICO CITY']);const p=exerciseHint(publishedCatalog,mx,'nb')!;expect(p.hint).toContain('bynavnet på fransk');expect(p.hint.toUpperCase()).not.toContain('MEXICO');expect(p.hint).not.toContain('«by»');
 const fr=entry('geo.capital.US.fr'),en=entry('geo.capital.US.en');expect(fr.acceptedAnswers).toEqual(['WASHINGTON']);expect(exerciseHint(publishedCatalog,fr,'nb')?.hint).not.toContain('DC');expect(exerciseHint(publishedCatalog,en,'nb')?.hint).toContain('DC');
});
it('uses normal proper-name casing while retaining country abbreviations',()=>{
 const gh=publishedCatalog.entries.find(e=>e.language==='en'&&e.conceptId==='geo.country.GH')!;expect(gh.hint).toContain('Accra');expect(gh.hint).not.toContain('ACCRA');
 const cv=publishedCatalog.entries.find(e=>e.language==='fr'&&e.conceptId==='geo.capital.CV')!;expect(cv.hint).toContain('Cabo Verde');expect(cv.hint).not.toContain('CABO VERDE');
 const ci=publishedCatalog.entries.find(e=>e.language==='fr'&&e.conceptId==='geo.capital.CI')!;expect(ci.hint).toContain('Côte d’Ivoire');expect(entry('legacy.sv.0416').acceptedAnswers).toEqual(['USA']);
});
it('corrects the reviewed German article and Korean mausoleum wording in Norwegian and source rounds',()=>{
 const sk=entry('geo.capital.SK.sv.nb');expect(exerciseHint(publishedCatalog,sk,'de')?.hint).toContain('Hauptstadt der Slowakei');expect(entry('geo.capital.SK.de').hint).toBe('Die Hauptstadt der Slowakei.');
 const ci=entry('geo.capital.CI.sv.nb');expect(exerciseHint(publishedCatalog,ci,'de')?.hint).toContain('Hauptstadt der Elfenbeinküste');
 const india=entry('legacy.sv.0409.nb'),native=publishedCatalog.entries.find(e=>e.language==='ko'&&e.conceptId===india.conceptId)!;expect(exerciseHint(publishedCatalog,india,'ko')?.vagueHint).toContain('영묘');expect(native.vagueHint).toContain('영묘');expect(native.vagueHint).not.toContain('묘당');
});
it('preserves the Swiss federal-city distinction and separate South African capital functions',()=>{
 const bern=exerciseHint(publishedCatalog,entry('geo.capital.CH.sv.nb'),'en')!;expect(bern.hint).toContain('federal city');
 expect(exerciseHint(publishedCatalog,entry('geo.capital.ZA.sv.nb'),'en')?.hint).toContain('administrative capital');expect(exerciseHint(publishedCatalog,entry('geo.city.ZA.capetown.sv.nb'),'en')?.hint).toContain('legislative capital');expect(exerciseHint(publishedCatalog,entry('geo.city.ZA.bloemfontein.sv.nb'),'en')?.hint).toContain('Supreme Court of Appeal');
});
it('uses the reviewed pair through the actual game helper and preserves the selected Norwegian word',()=>{
 const w=publishedWords('nb').find(w=>w.entryId==='geo.capital.MX.sv.nb')!,p=getHintInLanguage(w,'nb','en');expect(w.word).toBe('MEXICO BY');expect(p.hint).toContain('Norwegian city name');expect(p.vagueHint).toContain('“by”');expect(w.inputAlphabetId).toBe('nb');
});
