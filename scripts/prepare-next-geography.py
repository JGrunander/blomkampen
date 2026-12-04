"""Expand explicitly authored place names into native capital clues and shared mappings."""
import json
from pathlib import Path
R=Path(__file__).resolve().parent.parent
b=json.load(open(R/'src/content/catalog.json'));by={e['entryId']:e for e in b['entries']}
p=R/'content/source/shared-next-peer-map.json';m=json.loads(p.read_text());out=[]
for line in (R/'content/source/shared-geography-names.psv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 a=line.split('|');assert len(a)==13,(a[0],len(a))
 n,typ=a[:2];de,es,zh,pinyin,ja,ko=a[2:8];places=a[8:]
 if typ=='city':h=[f'Hauptstadt von {places[0]}.',f'Capital de {places[1]}.',f'{places[2]}的首都。',f'{places[3]}の首都。',f'{places[4]}의 수도예요.']
 elif typ=='england':h=['Teil des Vereinigten Königreichs, in dem London liegt.','Parte del Reino Unido donde se encuentra Londres.','英国的一个组成部分，伦敦位于此地。','イギリスを構成する地域のひとつで、ロンドンがある。','영국을 이루는 지역 가운데 하나로 런던이 있는 곳이에요.']
 elif typ=='south-africa':h=['Land an der Südspitze des afrikanischen Kontinents, mit Regierungssitz in Pretoria.','País del extremo meridional africano cuya sede de gobierno está en Pretoria.','非洲大陆最南端的国家，行政首都为比勒陀利亚。','アフリカ大陸の南端にあり、行政の中心がプレトリアにある国。','아프리카 대륙 남쪽 끝에 있고 행정부가 프리토리아에 있는 나라예요.']
 elif typ=='mexico':h=['Land südlich der USA, dessen Hauptstadt Mexiko-Stadt ist.','País al sur de Estados Unidos, cuya capital es Ciudad de México.','北美洲南部的国家，北邻美国。','北アメリカにあり、アメリカ合衆国の南にある国。','북아메리카에서 미국 남쪽에 있는 나라예요.']
 else:h=[f'Land, dessen Hauptstadt {places[0]} ist.',f'País cuya capital es {places[1]}.',f'首都是{places[2]}的国家。',f'首都が{places[3]}にある国。',f'수도가 {places[4]}인 나라예요.']
 # Brasilia includes the complete country word in Mandarin and Korean; use location instead.
 if n=='0420':h[2]='南美洲面积最大的国家，通用葡萄牙语。';h[4]='남아메리카에서 면적이 가장 넓고 포르투갈어를 쓰는 나라예요.'
 out.append('|'.join([n,de,es,zh,pinyin,ja,ko,*h]))
 sv=by['legacy.sv.'+n];peers={}
 for lang in ['sv','en','sr','fr']:
  eid=sv['translationEntryIds']['fr'] if lang=='fr' else f'legacy.{lang}.{n}';e=by[eid]
  peers[lang]={'entryId':eid,'expectedWord':e['displayWord']}
 m[n]={'conceptId':sv['conceptId'],'category':sv['categoryIds'][0],'difficulty':sv['difficulty'],'partOfSpeech':'proper-noun','geoEntityId':sv['geoEntityId'],'requiredMediaId':sv['requiredMediaId'],'peers':peers}
s=R/'content/source/shared-next-topics.psv';lines=s.read_text().splitlines();keys={x.split('|')[0] for x in out};lines=[x for x in lines if x.split('|')[0] not in keys];s.write_text('\n'.join(lines+out)+'\n')
p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
print('34 place meanings prepared with explicit names and geography metadata.')
