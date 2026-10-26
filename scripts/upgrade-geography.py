"""Build detailed local country geometry. Requires shapely; no runtime network calls."""
from pathlib import Path
import json,hashlib,urllib.request
from shapely.geometry import shape
ROOT=Path(__file__).resolve().parents[1]
URL='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_map_units.geojson'
def build(source,base):
 world=json.loads(source);features=[]
 for f in world['features']:
  p=f['properties'];g=shape(f['geometry']).simplify(.008,preserve_topology=True)
  polys=list(g.geoms) if g.geom_type=='MultiPolygon' else [g];rings=[]
  for poly in polys:
   for ring in [poly.exterior,*poly.interiors]:
    coords=[[round(x,5),round(y,5)] for x,y in ring.coords]
    if len(coords)>=4:rings.append(coords)
  fid='NOR' if p['GU_A3']=='NOW' else p['GU_A3']
  features.append(dict(id=fid,code=p['ISO_A2'],name=p['GEOUNIT'],center=[p['LABEL_X'],p['LABEL_Y']],rings=rings))
 by={f['id']:f for f in features}
 countries=base['countries']
 for code,m in countries.items():
  pts=[p for fid in m['featureIds'] for r in by[fid]['rings'] for p in r]
  wrap=lambda x:x-360 if code=='US' and x>0 else x+360 if code=='NZ' and x<0 else x
  xs=[wrap(p[0]) for p in pts];ys=[p[1] for p in pts];a,b=min(xs),max(xs);c,d=min(ys),max(ys)
  px=max((b-a)*.12,1);py=max((d-c)*.12,1)
  m['bounds']=[a-px,max(-89,c-py),b+px,min(89,d+py)]
 return dict(source=dict(name='Natural Earth',scale='1:10m',simplificationDegrees=.008,mapSha256=hashlib.sha256(source).hexdigest(),license='Public domain',url=URL),features=features,worldFeatures=base.get('worldFeatures',base['features']),countries=countries)
if __name__=='__main__':
 path=ROOT/'src/content/geography.json';base=json.loads(path.read_text());source=urllib.request.urlopen(URL,timeout=60).read();out=build(source,base);chunks=[[] for _ in range(16)]
 for f in sorted(out['features'],key=lambda f:-sum(len(r) for r in f['rings'])):
  min(chunks,key=lambda c:sum(sum(len(r) for r in f['rings']) for f in c)).append(f)
 detail=path.parent/'geography-detail';detail.mkdir(exist_ok=True)
 for i,chunk in enumerate(chunks):(detail/f'{i:02}.json').write_text(json.dumps(chunk,ensure_ascii=False,separators=(',',':'))+'\n')
 out['features']=[];path.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n');print(len(out['countries']),'country maps')
