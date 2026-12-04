import {describe, expect, it, afterEach} from 'vitest';
import {render, screen, cleanup} from '@testing-library/react';
import CountryMap from '@/components/CountryMap';
import {geography, getMapDefinition, mapProjection, worldFeatureIds} from '@/utils/geography';
import published from '@/content/published.json';
afterEach(cleanup);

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
    expect(Number(marker.getAttribute('data-anchor-x'))).toBeCloseTo(point[0]);
    expect(Number(marker.getAttribute('data-anchor-y'))).toBeCloseTo(point[1]);
    cleanup();
   }
  }
 });
 it('shows a separate world map and regional map when expanded',()=>{
  render(<CountryMap code="DE" expanded/>);
  expect(screen.getByRole('img',{name:'Landets läge på världskartan'})).toBeTruthy();
  expect(screen.getByRole('img',{name:'Landets område markerat i gult'})).toBeTruthy();
 });
 it('marks only the city with a red location pin, leaving country shapes neutral',()=>{
  render(<CountryMap code="DK" isCapital expanded/>);
  expect(screen.getByTestId('capital-marker').querySelector('path')?.getAttribute('fill')).toBe('#E5252A');
  const world=screen.getByRole('img',{name:'Stadens läge på världskartan'});
  expect(world.querySelector('[data-feature-id="DNK"]')?.getAttribute('fill')).toBe('#edf1df');
  const region=screen.getByRole('img',{name:'Stadens läge markerat med en röd kartnål'});
  expect(region.querySelectorAll('path[fill="#f6d533"]').length).toBe(0);
 });
 it('pins the exact same city position on both the world overview and enlarged map',()=>{
  render(<CountryMap code="RS" word="БЕОГРАД" geoEntityId="capital:RS" isCapital expanded/>);
  const pin=screen.getByTestId('capital-marker');
  const worldPin=screen.getByTestId('world-city-marker');
  expect(pin.querySelector('path')?.getAttribute('fill')).toBe('#E5252A');
  expect(worldPin.querySelector('path')?.getAttribute('fill')).toBe('#E5252A');
  expect(worldPin.querySelector('circle')?.getAttribute('fill')).toBe('#FFFFFF');
  expect(pin.getAttribute('transform')).toContain('translate(');
  expect(worldPin.getAttribute('transform')).toContain('translate(');
  expect(screen.queryByText(/Belgrade|Belgrad|БЕОГРАД/)).toBeNull();
  cleanup();
  render(<CountryMap code="SE" geoEntityId="capital:SE" isCapital/>);
  expect(screen.getByTestId('inset-city-marker').querySelector('path')?.getAttribute('fill')).toBe('#E5252A');
 });
 it('includes Norwegian islands and French overseas departments',()=>{
  const norway=getMapDefinition('NO')!;
  expect(norway.featureIds).toEqual(expect.arrayContaining(['NOR','NSV','NJM']));
  for(const id of ['NSV','NJM']){
   const feature=geography.features.find(f=>f.id===id)!;
   for(const ring of feature.rings)for(const [lon,lat] of ring){
    expect(lon).toBeGreaterThanOrEqual(norway.bounds[0]);expect(lon).toBeLessThanOrEqual(norway.bounds[2]);
    expect(lat).toBeGreaterThanOrEqual(norway.bounds[1]);expect(lat).toBeLessThanOrEqual(norway.bounds[3]);
   }
  }
  const ids=worldFeatureIds('FR',getMapDefinition('FR')!.featureIds);
  expect(ids).toEqual(expect.arrayContaining(['FXX','GUF','GLP','MTQ','REU','MYT']));
  expect(ids.every(id=>geography.worldFeatures.some(f=>f.id===id))).toBe(true);
 });
 it('marks Belgrade without revealing its name or colouring Serbia yellow',()=>{
  render(<CountryMap code="RS" word="БЕОГРАД" geoEntityId="capital:RS" isCapital expanded/>);
  expect(screen.getByTestId('capital-marker').querySelector('path')?.getAttribute('fill')).toBe('#E5252A');
  expect(screen.queryByText(/Belgrade|Belgrad|БЕОГРАД/)).toBeNull();
  expect(screen.getByRole('img',{name:'Stadens läge markerat med en röd kartnål'}).querySelectorAll('path[fill="#f6d533"]').length).toBe(0);
  cleanup();
 });
 it('uses a red pin for an explicit city (not just national capitals)',()=>{
  const map=getMapDefinition('ZA')!;
  const projected=mapProjection(map.bounds)([18.433042,-33.918065]);
  render(<CountryMap code="ZA" geoEntityId="city:ZA:capetown" expanded/>);
  const marker=screen.getByTestId('capital-marker');
  expect(Number(marker.getAttribute('data-anchor-x'))).toBeCloseTo(projected[0]);
  expect(Number(marker.getAttribute('data-anchor-y'))).toBeCloseTo(projected[1]);
  expect(marker.querySelector('path')?.getAttribute('fill')).toBe('#E5252A');
  expect(screen.getByTestId('world-city-marker')).toBeTruthy();
  const mapSvg=screen.getByRole('img',{name:'Stadens läge markerat med en röd kartnål'});
  expect(mapSvg.querySelectorAll('path[fill="#f6d533"]').length).toBe(0);
 });
 it('keeps a same-named country in country mode',()=>{
  render(<CountryMap code="LU" word="LUXEMBURG" geoEntityId="country:LU" expanded/>);
  expect(screen.queryByTestId('capital-marker')).toBeNull();
  expect(screen.getByRole('img',{name:'Landets område markerat i gult'}).querySelector('path[fill="#f6d533"]')).toBeTruthy();
  cleanup();
 });
});

