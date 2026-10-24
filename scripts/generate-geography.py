"""Regenerate local map geometry from Natural Earth; run explicitly, never at app startup."""
from pathlib import Path
from urllib.request import urlopen
import json,math,hashlib
ROOT=Path(__file__).resolve().parents[1]
BASE='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'

def read(name):
 data=urlopen(BASE+name,timeout=60).read()
 return json.loads(data),hashlib.sha256(data).hexdigest()
def simplify(points,tol=.13):
 if len(points)<4:return points
 a,b=points[0],points[-1];dx,dy=b[0]-a[0],b[1]-a[1];den=dx*dx+dy*dy
 def distance(p):
  t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/den)) if den else 0
  return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
 ds=[distance(p) for p in points];i=max(range(len(points)),key=lambda i:ds[i])
 return simplify(points[:i+1],tol)[:-1]+simplify(points[i:],tol) if ds[i]>tol else [a,b]
world,world_hash=read('ne_50m_admin_0_map_units.geojson');cities,cities_hash=read('ne_110m_populated_places_simple.geojson')
codes=['SE','NO','DK','FI','IS','FR','ES','IT','DE','GB','GB-ENG','CN','JP','IN','TH','TR','EG','KE','ZA','MA','US','CA','MX','CU','BR','AR','CL','PE','AU','NZ']
features=[]
for f in world['features']:
 p=f['properties'];g=f['geometry'];polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
 rings=[]
 for poly in polys:
  ring=simplify(poly[0]);ring=[[round(v[0],3),round(v[1],3)] for v in ring]
  if len(ring)>=4:rings.append(ring)
 features.append({'id':p['GU_A3'],'code':p['ISO_A2'],'name':p['GEOUNIT'],'center':[p['LABEL_X'],p['LABEL_Y']],'rings':rings})
countries={}
for code in codes:
 selected=[f for f in features if (f['name']=='England' if code=='GB-ENG' else f['name'] in ['England','Scotland','Wales','Northern Ireland'] if code=='GB' else f['code']==code or code=='FR' and f['name']=='France' or code=='NO' and f['name']=='Norway')]
 assert selected,code
 center=selected[0]['center'];near=[ring for f in selected for ring in f['rings'] if abs(sum(v[0] for v in ring)/len(ring)-center[0])<45 and abs(sum(v[1] for v in ring)/len(ring)-center[1])<45]
 pts=[p for ring in near for p in ring];xs=[p[0] for p in pts];ys=[p[1] for p in pts];a,b=min(xs),max(xs);c,d=min(ys),max(ys)
 padx=max((b-a)*.25,3);pady=max((d-c)*.25,3)
 country={'featureIds':[f['id'] for f in selected],'bounds':[a-padx,c-pady,b+padx,d+pady]}
 if code in ['SE','NO','DK','FI','IS']:
  city=next(f for f in cities['features'] if f['properties']['iso_a2']==code and f['properties']['adm0cap']==1)
  country['capital']={'name':city['properties']['name'],'coordinates':city['geometry']['coordinates']}
 countries[code]=country
out={'source':{'name':'Natural Earth','mapSha256':world_hash,'citiesSha256':cities_hash,'license':'Public domain','url':'https://www.naturalearthdata.com/about/terms-of-use/'},'features':features,'countries':countries}
(ROOT/'src/content/geography.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print('Countries',len(countries),'capitals',sum('capital' in c for c in countries.values()),'bytes',(ROOT/'src/content/geography.json').stat().st_size)
