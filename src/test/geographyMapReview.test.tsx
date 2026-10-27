import {describe, expect, it} from 'vitest';
import {render, screen, cleanup} from '@testing-library/react';
import CountryMap from '@/components/CountryMap';
import {geography, getMapDefinition, mapProjection} from '@/utils/geography';
import published from '@/content/published.json';

describe('geography map integrity',()=>{
 it('resolves every published country and capital to existing geometry',()=>{
  for(const e of published.entries.filter(e=>e.geoEntityId)){
   const [kind,code]=e.geoEntityId!.split(':'); const map=getMapDefinition(code);
   expect(map, e.entryId).toBeDefined();
   expect(map!.featureIds.every(id=>geography.features.some(f=>f.id===id)),e.entryId).toBe(true);
   if(kind==='capital') expect(map && 'capital' in map,e.entryId).toBe(true);
  }
 });
 it('uses the explicit capital identity for every language',()=>{
  for(const code of ['SE','NO','DK','FI','IS']){
   const map=getMapDefinition(code)!;
   expect('capital' in map).toBe(true);
   for(const word of ['Copenhague','Estocolmo','斯德哥尔摩','코펜하겐']){
    render(<CountryMap code={code} word={word} isCapital />);
    const point=mapProjection(map.bounds)((map as {capital:{coordinates:number[]}}).capital.coordinates);
    const marker=screen.getByTestId('capital-marker');
    expect(Number(marker.getAttribute('cx'))).toBeCloseTo(point[0]);
    expect(Number(marker.getAttribute('cy'))).toBeCloseTo(point[1]);
    cleanup();
   }
  }
 });
 it('shows a separate world map and regional map when expanded',()=>{
  render(<CountryMap code="DE" expanded/>);
  expect(screen.getByRole('img',{name:'Landets läge på världskartan'})).toBeTruthy();
  expect(screen.getByRole('img',{name:'Landets område markerat i gult'})).toBeTruthy();
 });
});
