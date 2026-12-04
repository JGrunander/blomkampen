"""Apply explicit, guarded nine-language topic mappings, preserving unrelated entries."""
import json, unicodedata
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
P=ROOT/'src/content/catalog.json'
b=json.loads(P.read_text());before=json.dumps(b,ensure_ascii=False,sort_keys=True)
by={e['entryId']:e for e in b['entries']}
lang5=['de','es','zh-Hans','ja','ko']
# These are indirect clues, deliberately broader than the five direct clues per row.
vague={
 'food':['Etwas aus der Küche.','Algo que se encuentra en la cocina.','想想厨房里的食品。','台所にある食べ物の仲間。','부엌에서 볼 수 있는 먹거리예요.'],
 'nature':['Denke an die Landschaft draußen.','Piensa en el paisaje al aire libre.','想想户外的自然景色。','外に広がる自然の景色を考えよう。','밖에서 볼 수 있는 자연 풍경을 생각해 보세요.'],
 'legacy-53616b6572':['Ein Gegenstand aus unserem Alltag.','Un objeto de la vida cotidiana.','想想日常生活中的物品。','毎日の暮らしで出会う物。','일상생활에서 만나는 물건이에요.'],
 'legacy-53706f7274':['Denke an Bewegung und Wettkämpfe.','Piensa en actividades físicas y competiciones.','想想运动和比赛。','体を動かす活動や競技の仲間。','몸을 움직이는 활동이나 경기를 생각해 보세요.'],
 'legacy-46616d696c6a':['Denke an Beziehungen in einer Familie.','Piensa en las relaciones de una familia.','想想家庭成员之间的关系。','家族のつながりを考えよう。','가족 사이의 관계를 생각해 보세요.'],
 'legacy-48c3b6677469646572':['Denke an Feste und besondere Anlässe.','Piensa en las fiestas y ocasiones especiales.','想想节日和特别的日子。','お祝いや特別な日のことを考えよう。','명절이나 특별한 날을 생각해 보세요.'],
 'legacy-4bc3a46e736c6f72':['Denke an Erlebnisse und Gefühle.','Piensa en experiencias y sentimientos.','想想经历与感受。','経験や気持ちについて考えよう。','경험이나 느낌을 생각해 보세요.'],
 'legacy-426162626c61726e61':['Ein Freund aus einer schwedischen Kinderserie.','Un amigo de una serie infantil sueca.','想想瑞典儿童系列里的小伙伴。','スウェーデンの子ども向けシリーズの仲間。','스웨덴 어린이 시리즈의 친구예요.'],
 'legacy-4861727279506f74746572':['Denke an die Geschichten über eine Zauberschule.','Piensa en las historias sobre una escuela de magia.','想想魔法学校的故事。','魔法学校の物語を思い出そう。','마법 학교 이야기를 떠올려 보세요.'],
 'legacy-46726f7374':['Denke an den Film über zwei königliche Schwestern und Eismagie.','Piensa en la película de dos hermanas reales y magia de hielo.','想想那对王室姐妹与冰雪魔法的电影。','王家の姉妹と氷の魔法の映画を思い出そう。','왕실 자매와 얼음 마법이 나오는 영화를 떠올려 보세요.'],
 'legacy-4261726e7669736f72':['Ein Motiv aus Kinderliedern und Geschichten.','Un motivo de canciones y cuentos infantiles.','想想儿歌和儿童故事里的形象。','童謡や子どもの物語に出てくるもの。','동요나 어린이 이야기에 나오는 것이에요.'],
 'french-expressions':['Denke an die Bedeutung im Zusammenhang.','Piensa en el significado en su contexto.','想想这个词在语境中的意思。','文の中での言葉の意味を考えよう。','문맥 속에서 낱말의 뜻을 생각해 보세요.'],
}
mapfile=ROOT/'content/source/shared-next-peer-map.json'
rows=json.loads(mapfile.read_text())
source=ROOT/'content/source/shared-next-topics.psv'
for line in source.read_text().splitlines():
 if not line or line.startswith('#'):continue
 r=line.split('|');assert len(r)==12,(r[0],len(r))
 key=r[0];spec=rows[key]; peers=[]
 for lang,m in spec['peers'].items():
  if m['entryId'] in by:
   e=by[m['entryId']];assert e['displayWord'] in [m.get('expectedWord'),m.get('word')],(e['entryId'],e['displayWord'],m.get('expectedWord'))
  else:
   assert m.get('create'),m
   e={'entryId':m['entryId'],'language':lang,'inputAlphabetId':lang,'difficulty':spec['difficulty'],'exerciseType':'vocabulary','reviewStatus':'published'}
   by[e['entryId']]=e;b['entries'].append(e)
  if m.get('word'):
   e.update(displayWord=m['word'],acceptedAnswers=[m['word'].upper() if lang!='fr' else m['word'].upper()])
  if m.get('hint'):e['hint']=m['hint']
  if m.get('vagueHint'):e['vagueHint']=m['vagueHint']
  if not e.get('vagueHint'):raise ValueError(('Missing indirect clue',e['entryId']))
  peers.append(e)
 for lang,word,hint in zip(lang5,[r[1],r[2],r[3],r[5],r[6]],r[7:]):
  eid=f'shared.next.{key}.{lang}'
  if eid not in by:by[eid]={'entryId':eid};b['entries'].append(by[eid])
  e=by[eid];ans=unicodedata.normalize('NFC',word.replace('ß','ẞ').upper() if lang in ['de','es'] else word)
  indirect=['Denke an Länder und Städte.','Piensa en países y ciudades.','想想国家和城市。','国や都市について考えよう。','나라와 도시를 생각해 보세요.'] if spec.get('geoEntityId') else vague[spec['category']]
  e.update(language=lang,displayWord=word,acceptedAnswers=[ans],hint=hint,vagueHint=indirect[lang5.index(lang)],difficulty=spec['difficulty'],exerciseType={'zh-Hans':'character-vocabulary','ja':'kana-reading','ko':'hangul-vocabulary'}.get(lang,'vocabulary'),inputAlphabetId=lang,reviewStatus='published')
  if lang in ['zh-Hans','ja','ko']:e.update(reading=r[4] if lang=='zh-Hans' else word,answerUnits=list(ans),pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
  peers.append(e)
 assert len(peers)==9 and len({e['language'] for e in peers})==9,key
 for e in peers:
  e.update(conceptId=spec['conceptId'],categoryIds=[spec['category']],partOfSpeech=spec.get('posByLanguage',{}).get(e['language'],spec.get('partOfSpeech','noun')),partOfSpeechReviewed=True,source='content/source/shared-next-topics.psv',reviewNote='Explicit semantic mappings and native direct clues reviewed by AI; not external expert certification.')
  if spec.get('geoEntityId'):e.update(geoEntityId=spec['geoEntityId'],requiredMediaId=spec['requiredMediaId'])
  e.pop('categoryLabel',None)
  e['translationEntryIds']={p['language']:p['entryId'] for p in peers if p is not e and e['exerciseType']==p['exerciseType']=='vocabulary'}
  e['hintTranslations']={p['language']:{'hint':p['hint'],'vagueHint':p['vagueHint']} for p in peers if p is not e}
# Corrected legacy words must stay reproducible in guarded import sources.
renamed={eid:m['word'] for s in rows.values() for m in s['peers'].values() if m.get('word') and (eid:=m['entryId']).startswith('legacy.')}
gp=ROOT/'content/source/grammar-classification.json';g=json.loads(gp.read_text())
for item in g if isinstance(g,list) else g.get('entries',[]):
 if item.get('entryId') in renamed:item['expectedWord']=renamed[item['entryId']]
gp.write_text(json.dumps(g,ensure_ascii=False,indent=2)+'\n')
if json.dumps(b,ensure_ascii=False,sort_keys=True)!=before:
 b['revision']+=1;P.write_text(json.dumps(b,ensure_ascii=False,indent=2)+'\n')
print(f'{len(rows)} explicit concepts synchronized across nine languages.')
