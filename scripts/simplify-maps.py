from pathlib import Path
import re,math

def simplify(pts,tol):
 if len(pts)<3:return pts
 a,b=pts[0],pts[-1];dx,dy=b[0]-a[0],b[1]-a[1];den=dx*dx+dy*dy
 def dist(p):
  t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/den)) if den else 0
  return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
 ds=[dist(p) for p in pts];i=max(range(len(pts)),key=lambda i:ds[i])
 return simplify(pts[:i+1],tol)[:-1]+simplify(pts[i:],tol) if ds[i]>tol else [a,b]
for f in Path(__file__).resolve().parents[1].joinpath('public/maps').glob('*.svg'):
 s=f.read_text()
 def path(m):
  parts=[]
  for segment in m[1].split('M')[1:]:
   pts=[tuple(map(float,p)) for p in re.findall(r'([\d.-]+),([\d.-]+)',segment)]
   if not pts:continue
   pts=simplify(pts,.55)
   if len(pts)<3:continue
   parts.append('M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in pts)+'Z')
  return 'd="'+''.join(parts)+'"'
 s=re.sub(r'd="([MLZ\d.,-]+)"',path,s);f.write_text(s)
print('SVG maps simplified')
