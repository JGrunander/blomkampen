import baseGeography from '@/content/geography.json';
import detail0 from '@/content/geography-detail/00.json';
import detail1 from '@/content/geography-detail/01.json';
import detail2 from '@/content/geography-detail/02.json';
import detail3 from '@/content/geography-detail/03.json';
import detail4 from '@/content/geography-detail/04.json';
import detail5 from '@/content/geography-detail/05.json';
import detail6 from '@/content/geography-detail/06.json';
import detail7 from '@/content/geography-detail/07.json';
import detail8 from '@/content/geography-detail/08.json';
import detail9 from '@/content/geography-detail/09.json';
import detail10 from '@/content/geography-detail/10.json';
import detail11 from '@/content/geography-detail/11.json';
import detail12 from '@/content/geography-detail/12.json';
import detail13 from '@/content/geography-detail/13.json';
import detail14 from '@/content/geography-detail/14.json';
import detail15 from '@/content/geography-detail/15.json';
import points from '@/content/geography-points.json';
const geography={...baseGeography,features:[...detail0,...detail1,...detail2,...detail3,...detail4,...detail5,...detail6,...detail7,...detail8,...detail9,...detail10,...detail11,...detail12,...detail13,...detail14,...detail15]};
export type CountryCode=string;
type MapDefinition={featureIds:string[];bounds:number[];capital?:{name:string;coordinates:number[]}};
const pointRegistry=points as {capitals:Record<string,{name:string;coordinates:number[]}>;cities:Record<string,{name:string;coordinates:number[]}>};
// Natural Earth splits some states into map units. Keep those units together,
// without adding Kosovo to Serbia or the British sovereign bases to Cyprus.
const mapUnits:Record<string,string[]>={NL:['NLX'],PT:['PRX','PMD','PAZ'],BE:['BFR','BWR','BCR'],BA:['BHF','BIS'],RS:['SRS','SRV'],CY:['CYP','CYN']};
const derivedMaps=new Map<string,MapDefinition|null>();
function derivedMap(code:string):MapDefinition|null{
 if(derivedMaps.has(code))return derivedMaps.get(code)!;
 const features=geography.features.filter(f=>mapUnits[code]?.includes(f.id)||(!mapUnits[code]&&f.code===code));
 if(!features.length){derivedMaps.set(code,null);return null;}
 const coordinates=features.flatMap(f=>f.rings.flat());
 const longitudes=[...new Set(coordinates.map(([x])=>(x+360)%360))].sort((a,b)=>a-b);
 let gap=-1,start=0;
 for(let i=0;i<longitudes.length;i++){const next=(i+1)%longitudes.length,d=(longitudes[next]+(next===0?360:0))-longitudes[i];if(d>gap){gap=d;start=longitudes[next];}}
 let west=start,east=start+360-gap;if(west>180){west-=360;east-=360;}
 const [south,north]=coordinates.reduce(([lo,hi],[,y])=>[Math.min(lo,y),Math.max(hi,y)],[90,-90]);
 const width=Math.max(2,east-west),height=Math.max(2,north-south),cx=(west+east)/2,cy=(south+north)/2;
 const map={featureIds:features.map(f=>f.id),bounds:[cx-width*.62,Math.max(-89,cy-height*.62),cx+width*.62,Math.min(89,cy+height*.62)]};
 derivedMaps.set(code,map);return map;
}
export function getGeoPoint(entityId?:string){
 if(entityId?.startsWith('capital:'))return pointRegistry.capitals[entityId.slice(8)]??null;
 if(entityId?.startsWith('city:'))return pointRegistry.cities[entityId.slice(5)]??null;
 return null;
}
export const capitalAliases:Record<string,CountryCode>={STOCKHOLM:'SE','СТОКХОЛМ':'SE',OSLO:'NO','ОСЛО':'NO','KÖPENHAMN':'DK',COPENHAGEN:'DK','КОПЕНХАГЕН':'DK',HELSINGFORS:'FI',HELSINKI:'FI','ХЕЛСИНКИ':'FI',REYKJAVIK:'IS','РЕЈКЈАВИК':'IS'};
export function getMapDefinition(code:string){
 const map:MapDefinition|undefined|null=(geography.countries as Record<string,MapDefinition>)[code]??derivedMap(code);
 if(!map)return null;
 // Natural Earth models these Norwegian territories as separate map units.
 // Keep both islands in view instead of silently drawing only the mainland.
 if(code==='NO')return {...map,featureIds:[...map.featureIds,'NSV','NJM'],bounds:[-15,54,36,84]};
 return {...map,bounds:map.bounds,capital:pointRegistry.capitals[code]??map.capital};
}
// France's overseas departments are separate Natural Earth map units. Keep the
// regional close-up centered on metropolitan France; highlight all six on Earth.
export function worldFeatureIds(code:string, ids:string[]){
 if(code==='NL')return ids.map(id=>id==='NLX'?'NLD':id);
 return code==='FR'?[...ids,'GUF','GLP','MTQ','REU','MYT']:ids;
}
export function getCapitalPoint(word:string){const code=capitalAliases[word.normalize('NFC').toUpperCase()];const map=getMapDefinition(code);return map&&'capital' in map?map.capital as {name:string;coordinates:number[]}:null;}
export function mapLongitude(x:number,bounds:number[]){return bounds[0]<-180&&x>0?x-360:bounds[2]>180&&x<0?x+360:x;}
export function mapProjection(bounds:number[]){const [a,c,b,d]=bounds;const midX=(a+b)/2,midY=(c+d)/2,cos=Math.cos(midY*Math.PI/180);const scale=Math.min(576/((b-a)*cos),376/(d-c));return ([x,y]:number[])=>[300+(mapLongitude(x,bounds)-midX)*cos*scale,200-(y-midY)*scale];}
export function ringPath(ring:number[][],project:(p:number[])=>number[]){return ring.map((p,i)=>{const [x,y]=project(p);return `${i?'L':'M'}${x.toFixed(2)},${y.toFixed(2)}`;}).join('')+'Z';}
export { geography };


