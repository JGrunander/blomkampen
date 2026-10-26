import {useId} from 'react';
import {geography,getMapDefinition,getCapitalPoint,mapProjection,mapLongitude,ringPath} from '@/utils/geography';
interface Props{code:string;word?:string;className?:string;}
const worldProject=([x,y]:number[])=>[(x+180)*178/360,(90-y)*96/180];
const worldPaths=geography.features.map(f=>({id:f.id,d:f.rings.map(r=>ringPath(r,worldProject)).join('')}));
export default function CountryMap({code,word='',className}:Props){
 const clip=useId().replace(/:/g,'');const map=getMapDefinition(code);
 if(!map)return <p>Kartan saknas.</p>;
 const project=mapProjection(map.bounds),selected=new Set<string>(map.featureIds),capital=getCapitalPoint(word),point=capital?project(capital.coordinates):null;
 const [a,c,b,d]=map.bounds;
 const nearby=geography.features.filter(f=>f.rings.some(r=>r.some(([x,y])=>mapLongitude(x,map.bounds)>=a-10&&mapLongitude(x,map.bounds)<=b+10&&y>=c-10&&y<=d+10)));
 return <svg className={className} viewBox="0 0 600 400" role="img" aria-label={capital?'Stadens läge markerat med en röd punkt i det gula landet':'Landets område markerat i gult'} xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id={clip}><rect width="600" height="400"/></clipPath></defs><rect width="600" height="400" fill="#cfe9f6"/>
  <g clipPath={`url(#${clip})`} stroke="#66766d" strokeWidth=".7" strokeLinejoin="round">{nearby.map(f=><path key={f.id} d={f.rings.map(r=>ringPath(r,project)).join('')} fill={selected.has(f.id)?'#f6d533':'#edf1df'}/>)}{point&&<circle data-testid="capital-marker" cx={point[0]} cy={point[1]} r="5" fill="#bc202d" stroke="white" strokeWidth="2"/>}</g>
  <g transform="translate(414 8)"><rect width="178" height="96" rx="5" fill="#cfe9f6" stroke="#66766d"/>{worldPaths.map(f=><path key={f.id} d={f.d} fill={selected.has(f.id)?'#f6d533':'#d5dece'} stroke="#66766d" strokeWidth=".15"/>)}</g>
 </svg>;
}
