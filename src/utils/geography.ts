import geography from '@/content/geography.json';
export type CountryCode=keyof typeof geography.countries;
export const capitalAliases:Record<string,CountryCode>={STOCKHOLM:'SE','СТОКХОЛМ':'SE',OSLO:'NO','ОСЛО':'NO','KÖPENHAMN':'DK',COPENHAGEN:'DK','КОПЕНХАГЕН':'DK',HELSINGFORS:'FI',HELSINKI:'FI','ХЕЛСИНКИ':'FI',REYKJAVIK:'IS','РЕЈКЈАВИК':'IS'};
const mapBounds:Record<string,number[]>={US:[-190,14,-60,75],NZ:[162,-55,187,-30]};
export function getMapDefinition(code:string){const map=geography.countries[code as CountryCode];return map?{...map,bounds:mapBounds[code]??map.bounds}:null;}
export function getCapitalPoint(word:string){const code=capitalAliases[word.normalize('NFC').toUpperCase()];const map=getMapDefinition(code);return map&&'capital' in map?map.capital as {name:string;coordinates:number[]}:null;}
export function mapLongitude(x:number,bounds:number[]){return bounds[0]<-180&&x>0?x-360:bounds[2]>180&&x<0?x+360:x;}
export function mapProjection(bounds:number[]){const [a,c,b,d]=bounds;const midX=(a+b)/2,midY=(c+d)/2,cos=Math.cos(midY*Math.PI/180);const scale=Math.min(576/((b-a)*cos),376/(d-c));return ([x,y]:number[])=>[300+(mapLongitude(x,bounds)-midX)*cos*scale,200-(y-midY)*scale];}
export function ringPath(ring:number[][],project:(p:number[])=>number[]){return ring.map((p,i)=>{const [x,y]=project(p);return `${i?'L':'M'}${x.toFixed(2)},${y.toFixed(2)}`;}).join('')+'Z';}
export { geography };
