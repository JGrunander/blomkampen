import {expect,it} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {gameplayWordLevel} from '@/utils/wordLevels';
const entry=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
it('explicitly requests the Norwegian building name in both foreign clue choices',()=>{
 const e=entry('building.sydney-opera.nb');expect(e.acceptedAnswers).toEqual(['OPERAHUSET I SYDNEY']);
 for(const [language,marker] of [['en','name used in Norwegian'],['de','im Norwegischen'],['fr','en norvégien'],['fi','norjan kielessä'],['ja','ノルウェー語'],['ko','노르웨이어']]as const){const pair=exerciseHint(publishedCatalog,e,language)!;expect(pair.hint).toContain(marker);expect(pair.vagueHint).toContain(marker);expect(pair.hint).not.toBe(pair.vagueHint);}
});
it('replaces Stockholm clock-face clues with crowns in the Norwegian round and the seven source rounds',()=>{
 const norwegian=entry('building.stockholm-hall.nb');for(const [language,marker,old]of [['sr','три круне','велики сат'],['de','drei Kronen','große Uhr'],['es','tres coronas','gran reloj'],['fr','Trois couronnes','grande horloge'],['zh-Hans','三顶王冠','大钟'],['ja','三つの王冠','時計'],['ko','왕관 세 개','시계']]as const){const n=exerciseHint(publishedCatalog,norwegian,language)!,peer=entry('building.stockholm-hall.'+language),p=exerciseHint(publishedCatalog,peer,language)!;expect(n.hint.toLocaleLowerCase()).toContain(marker.toLocaleLowerCase());expect(n.vagueHint.toLocaleLowerCase()).toContain(marker.toLocaleLowerCase());expect(p.hint.toLocaleLowerCase()).toContain(marker.toLocaleLowerCase());expect(p.vagueHint.toLocaleLowerCase()).toContain(marker.toLocaleLowerCase());expect(n.hint).not.toContain(old);expect(p.hint).not.toContain(old);expect(peer.requiredMediaId).toBe(norwegian.requiredMediaId);}
});
it('corrects specific reviewed wording while preserving different direct and vague clues',()=>{
 const marina=exerciseHint(publishedCatalog,entry('building.marina-bay.nb'),'sv')!;expect(marina.hint).toContain('en båtliknande takplattform');expect(marina.vagueHint).toContain('en båtliknande takplattform');
 const white=exerciseHint(publishedCatalog,entry('building.white-house.nb'),'fi')!;expect(white.vagueHint).toContain('pylväskuistin edessä on laaja nurmikko');
 const burj=exerciseHint(publishedCatalog,entry('building.burj-khalifa.nb'),'fi')!;expect(burj.hint).not.toContain('maailman korkein');
 const pyramid=exerciseHint(publishedCatalog,entry('building.giza.nb'),'en')!;expect(pyramid.hint).toContain('largest of the three');expect(pyramid.hint).not.toContain('smooth');expect(pyramid.vagueHint).not.toContain('smooth');
});
it('resolves building clues through the actual game helper without changing answer, exact level or media',()=>{
 const w=publishedWords('nb').find(w=>w.entryId==='building.sydney-opera.nb')!;expect(w.word).toBe('OPERAHUSET I SYDNEY');expect(gameplayWordLevel(w,'nb')).toBe('hard');expect(w.requiredMediaId).toBe('building.sydney-opera');
 const p=getHintInLanguage(w,'nb','en');expect(p.hint).toContain('name used in Norwegian');expect(p.vagueHint).toContain('name used in Norwegian');
 expect(entry('building.sydney-opera.en').acceptedAnswers).toEqual(['SYDNEY OPERA HOUSE']);
});
