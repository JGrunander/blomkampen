import {useId,useMemo} from 'react';
import CityMapPin from './CityMapPin';
import {geography,getMapDefinition,getCapitalPoint,getGeoPoint,mapProjection,mapLongitude,ringPath,worldFeatureIds} from '@/utils/geography';
interface Props{code:string;word?:string;className?:string;isCapital?:boolean;geoEntityId?:string;expanded?:boolean;}
const worldProject=([x,y]:number[])=>[(x+180)*178/360,(90-y)*96/180];
// Measure visible country area in the world overview's own SVG units.
const worldRingArea=(ring:number[][])=>{
 let twiceArea=0;
 for(let i=0;i<ring.length;i++){
  const [x,y]=worldProject(ring[i]),[nextX,nextY]=worldProject(ring[(i+1)%ring.length]);
  twiceArea+=x*nextY-nextX*y;
 }
 return Math.abs(twiceArea)/2;
};
const worldPaths=geography.worldFeatures.map(f=>({
 id:f.id,d:f.rings.map(r=>ringPath(r,worldProject)).join(''),
 area:f.rings.reduce((sum,ring)=>sum+worldRingArea(ring),0),
}));
export default function CountryMap({code,word='',className,isCapital=false,geoEntityId,expanded=false}:Props){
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
 const map=getMapDefinition(code);
 const worldSelected=new Set(worldFeatureIds(code,[...drawing.selected]));
 const explicitPoint=getGeoPoint(geoEntityId);
 const countryMode=geoEntityId?.startsWith('country:');
 const capital=countryMode?null:explicitPoint??(isCapital?map?.capital:getCapitalPoint(word)),point=capital?drawing.project(capital.coordinates):null;
 const cityMode=!countryMode&&(isCapital||geoEntityId?.startsWith('city:')||!!capital);
 const label=cityMode?'Stadens läge markerat med en röd kartnål':'Landets område markerat i gult';
 const mainMap=<svg className={expanded?'block w-full rounded-xl':'w-full h-full'} viewBox="0 0 600 400" preserveAspectRatio="xMidYMid meet" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id={clip}><rect width="600" height="400"/></clipPath></defs><rect width="600" height="400" fill="#cfe9f6"/>
  <g clipPath={`url(#${clip})`} stroke="#66766d" strokeWidth=".55" strokeLinejoin="round" fillRule="evenodd">{drawing.paths.map(f=><path key={f.id} d={f.d} fill={!cityMode&&f.selected?'#f6d533':'#edf1df'} stroke={!cityMode&&f.selected?'#685610':undefined} strokeWidth={!cityMode&&f.selected?'1.5':undefined} vectorEffect="non-scaling-stroke"/>)}{point&&<CityMapPin x={point[0]} y={point[1]} scale={1.05} testId="capital-marker"/>}</g>
  {!expanded&&<svg x="414" y="8" width="178" height="96" viewBox="0 0 178 96" overflow="hidden" aria-hidden="true"><rect width="178" height="96" rx="5" fill="#cfe9f6" stroke="#66766d"/>{worldPaths.map(f=><path key={f.id} d={f.d} fill={!cityMode&&worldSelected.has(f.id)?'#f6d533':'#d5dece'} stroke="#66766d" strokeWidth=".15"/>)}{capital&&<CityMapPin x={worldProject(capital.coordinates)[0]} y={worldProject(capital.coordinates)[1]} scale={0.37} testId="inset-city-marker"/>}</svg>}
 </svg>;
 if(!expanded)return <div className={className}>{mainMap}</div>;
 const feature=geography.features.find(f=>f.id===map?.featureIds[0]);
 // Small countries still need help locating them on the world overview.
 const showCountryRing=!cityMode&&worldPaths.filter(f=>worldSelected.has(f.id)).reduce((sum,f)=>sum+f.area,0)<4;
 const center=capital?worldProject(capital.coordinates):feature?.center?worldProject(feature.center):null;
 return <div className={`${className??''} flex flex-col gap-2 overflow-y-auto p-2`}>
  <svg className="block w-full rounded-xl flex-none" viewBox="0 0 178 96" role="img" aria-label={cityMode?'Stadens läge på världskartan':'Landets läge på världskartan'} xmlns="http://www.w3.org/2000/svg"><rect width="178" height="96" fill="#cfe9f6"/>{worldPaths.map(f=><path key={f.id} data-feature-id={f.id} d={f.d} fill={!cityMode&&worldSelected.has(f.id)?'#f6d533':'#edf1df'} stroke="#66766d" strokeWidth=".15"/>)}{showCountryRing&&center&&<circle cx={center[0]} cy={center[1]} r="5" fill="none" stroke="#3d3151" strokeWidth="1.1"/>}{capital&&center&&<CityMapPin x={center[0]} y={center[1]} scale={0.30} testId="world-city-marker"/>}</svg>
  {mainMap}
 </div>;
}


