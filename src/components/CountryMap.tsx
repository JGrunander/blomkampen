import {useId,useMemo} from 'react';
import {geography,getMapDefinition,getCapitalPoint,mapProjection,mapLongitude,ringPath} from '@/utils/geography';
interface Props{code:string;word?:string;className?:string;}
const worldProject=([x,y]:number[])=>[(x+180)*178/360,(90-y)*96/180];
const worldPaths=geography.worldFeatures.map(f=>({id:f.id,d:f.rings.map(r=>ringPath(r,worldProject)).join('')}));
export default function CountryMap({code,word='',className}:Props){
 const clip=useId().replace(/:/g,'');
 const drawing=useMemo(()=>{
  const map=getMapDefinition(code);
  if(!map)return null;
  const project=mapProjection(map.bounds),selected=new Set<string>(map.featureIds);
  const [a,c,b,d]=map.bounds;
  const paths=geography.features.filter(f=>selected.has(f.id)||f.rings.some(r=>r.some(([x,y])=>mapLongitude(x,map.bounds)>=a-5&&mapLongitude(x,map.bounds)<=b+5&&y>=c-5&&y<=d+5))).map(f=>({id:f.id,d:f.rings.map(r=>ringPath(r,project)).join(''),selected:selected.has(f.id)}));
  return {project,selected,paths};
 },[code]);
 if(!drawing)return <p>Kartan saknas.</p>;
 const capital=getCapitalPoint(word),point=capital?drawing.project(capital.coordinates):null;
 return <svg className={className} viewBox="0 0 600 400" preserveAspectRatio="xMidYMid meet" role="img" aria-label={capital?'Stadens läge markerat med en röd punkt i det gula landet':'Landets område markerat i gult'} xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id={clip}><rect width="600" height="400"/></clipPath></defs><rect width="600" height="400" fill="#cfe9f6"/>
  <g clipPath={`url(#${clip})`} stroke="#66766d" strokeWidth=".55" strokeLinejoin="round" fillRule="evenodd">{drawing.paths.map(f=><path key={f.id} d={f.d} fill={f.selected?'#f6d533':'#edf1df'} vectorEffect="non-scaling-stroke"/>)}{point&&<circle data-testid="capital-marker" cx={point[0]} cy={point[1]} r="5" fill="#bc202d" stroke="white" strokeWidth="2"/>}</g>
  <svg x="414" y="8" width="178" height="96" viewBox="0 0 178 96" overflow="hidden" aria-hidden="true"><rect width="178" height="96" rx="5" fill="#cfe9f6" stroke="#66766d"/>{worldPaths.map(f=><path key={f.id} d={f.d} fill={drawing.selected.has(f.id)?'#f6d533':'#d5dece'} stroke="#66766d" strokeWidth=".15"/>)}</svg>
 </svg>;
}

