"""Reviewed profession mappings; keep native occupational names and full phrases.
Gender of a dictionary form is not inferred from Swedish or a person's gender.
"""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
PATH=ROOT/'src/content/catalog.json'
LANGS=['sv','en','sr','de','es','zh-Hans','ja','ko']
CATEGORY='legacy-59726b656e'
ALIASES={'en':{'POLICE OFFICER':'POLICE','HAIRDRESSER':'BARBER','BUS DRIVER':'DRIVER','HOUSE PAINTER':'PAINTER','MAIL CARRIER':'MAILMAN'},'sr':{'МЕДИЦИНСКА СЕСТРА':'МЕДСЕСТРА','ВОЗАЧ АУТОБУСА':'ВОЗАЧ'}}
VAGUE={
 'health':['Arbetar med att skydda eller återställa hälsan.','Works to protect or restore health.','Ради на очувању или враћању здравља.','Arbeitet daran, Gesundheit zu erhalten oder wiederherzustellen.','Trabaja para proteger o recuperar la salud.','工作与保护或恢复健康有关。','健康を守ったり取り戻したりする仕事です。','건강을 지키거나 되찾는 일을 해요.'],
 'emergency':['Kan hjälpa när det händer något farligt.','May help when something dangerous happens.','Може помоћи када се догоди нешто опасно.','Kann helfen, wenn etwas Gefährliches passiert.','Puede ayudar cuando ocurre algo peligroso.','发生危险时可能会来帮助人们。','危険なことが起きたときに助けてくれます。','위험한 일이 생기면 도와줄 수 있어요.'],
 'food':['Arbetet bidrar till det vi äter.','The work contributes to what we eat.','Овај посао доприноси ономе што једемо.','Die Arbeit trägt zu unserem Essen bei.','Su trabajo contribuye a lo que comemos.','工作与我们吃的食物有关。','私たちの食べ物に関係する仕事です。','우리가 먹는 음식과 관련된 일을 해요.'],
 'outdoors':['Arbetar ofta utomhus med jord och växter.','Often works outdoors with soil and plants.','Често ради напољу са земљом и биљкама.','Arbeitet oft draußen mit Boden und Pflanzen.','Suele trabajar al aire libre con tierra y plantas.','常在户外与土壤和植物打交道。','土や植物を相手に、外で働くことが多いです。','주로 밖에서 흙과 식물을 다뤄요.'],
 'travel':['Förflyttar sig ofta som en del av arbetet.','Often travels as part of the job.','Често путује или се креће током посла.','Ist bei der Arbeit häufig unterwegs.','Suele desplazarse como parte de su trabajo.','工作时经常需要从一个地方到另一个地方。','仕事でいろいろな場所へ移動します。','일하면서 여러 곳으로 이동해요.'],
 'care':['Hjälper människor att ändra sitt utseende.','Helps people change their appearance.','Помаже људима да промене изглед.','Hilft Menschen, ihr Aussehen zu verändern.','Ayuda a las personas a cambiar su aspecto.','帮助人们改变外表。','人の見た目を整える手伝いをします。','사람들의 외모를 다듬는 일을 해요.'],
 'building':['Arbetet har samband med hus och inredning.','The work is connected with buildings and their interiors.','Посао је повезан са зградама и њиховим уређењем.','Die Arbeit hat mit Gebäuden und ihrer Einrichtung zu tun.','Su trabajo se relaciona con edificios y sus interiores.','工作与房屋及其内部设施有关。','建物やその内部に関係する仕事です。','건물이나 내부 시설과 관련된 일을 해요.'],
 'explore':['Undersöker sådant som ligger långt från vardagen.','Explores things far from everyday life.','Истражује оно што је далеко од свакодневице.','Erkundet Dinge fern vom Alltag.','Explora cosas alejadas de la vida cotidiana.','探索日常生活以外的事物。','日常から遠く離れたものを調べます。','일상에서 멀리 떨어진 것을 탐구해요.'],
 'information':['Arbetar med att skapa, tolka eller förmedla information.','Works with creating, interpreting or communicating information.','Ради на стварању, тумачењу или преношењу информација.','Arbeitet mit dem Erstellen, Deuten oder Vermitteln von Informationen.','Trabaja creando, interpretando o transmitiendo información.','工作涉及创造、理解或传递信息。','情報を作ったり、読み取ったり、伝えたりします。','정보를 만들거나 해석하거나 전달하는 일을 해요.'],
 'repair':['Får teknisk utrustning att fungera.','Makes technical equipment work.','Омогућава да техничка опрема ради.','Sorgt dafür, dass technische Geräte funktionieren.','Hace que funcionen los equipos técnicos.','让技术设备正常运转。','機械や設備が動くようにします。','기술 장비가 제대로 작동하도록 해요.'],
}
FIXED={
 'POLICE OFFICER':['Utreder brott och hjälper till att skydda människor.','A person trained to help keep people safe, enforce laws and investigate crimes.','Истражује злочине и помаже да људи буду безбедни.'],
 'HAIRDRESSER':['Klipper och ordnar människors hår.','Cuts and styles people’s hair.','Шиша људе и обликује им косу.'],
 'BUS DRIVER':['Kör ett stort fordon som tar upp passagerare vid hållplatser.','Drives a large vehicle that picks up passengers at stops.','Управља великим возилом које прима путнике на стајалиштима.'],
 'HOUSE PAINTER':['Målar väggar och andra ytor i byggnader som yrke.','A person whose job is to paint walls and other surfaces in buildings.','Професионално боји зидове и друге површине зграда.'],
 'FARMER':['Odlar grödor på åkrar som yrke.','Grows crops on fields as a job.','Професионално гаји усеве на њивама.'],
}
bank=json.loads(PATH.read_text());before=json.dumps(bank,ensure_ascii=False,sort_keys=True)
# Same profession appeared twice in Serbian; retain the old record as a draft,
# preserving history without making concept lookup ambiguous.
for e in bank['entries']:
 if e['entryId']=='legacy.sr.0614':
  assert e['displayWord']=='ВАТРОГАСАЦ'
  e.update(reviewStatus='draft',reviewNote='Duplicate of legacy.sr.0517; canonical firefighter is published in shared jobs.')
used=set();concepts=[]
for line in (ROOT/'content/source/shared-jobs.psv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 r=line.split('|');assert len(r)==15,(len(r),line)
 words=r[:6]+r[7:9];reading=r[6];hints=r[9:14];vague=VAGUE[r[14]]
 concept='subject.job.'+words[1].lower().replace(' ','-');concepts.append(concept)
 for i,(lang,word) in enumerate(zip(LANGS,words)):
  old=ALIASES.get(lang,{}).get(word,word)
  candidates=[e for e in bank['entries'] if e['language']==lang and e['reviewStatus']=='published' and e['categoryIds']==[CATEGORY] and (e['conceptId']==concept or (e['entryId'].startswith('legacy.') and e['displayWord']==old))]
  assert len(candidates)<=1,(lang,word)
  if candidates:e=candidates[0]
  else:e={'entryId':concept+'.'+lang};bank['entries'].append(e)
  assert e['entryId'] not in used;used.add(e['entryId'])
  hint=hints[i-3] if i>=3 else FIXED.get(words[1],[e.get('hint')]*3)[i]
  assert hint,(lang,word)
  answer=word.replace('ß','ẞ').upper() if i<5 else word
  e.update(conceptId=concept,language=lang,categoryIds=[CATEGORY],displayWord=word,acceptedAnswers=[answer],hint=hint,vagueHint=vague[i],
   difficulty=e.get('difficulty','easy' if len(concepts)<=15 else 'hard'),exerciseType={'zh-Hans':'character-vocabulary','ja':'kana-reading','ko':'hangul-vocabulary'}.get(lang,'vocabulary'),
   inputAlphabetId=lang,partOfSpeech='noun',partOfSpeechReviewed=True,reviewStatus='published',source='content/source/shared-jobs.psv',
   reviewNote='Explicit semantic mapping and native hints; occupational dictionary forms do not determine a person’s gender. AI review, not external certification.')
  e.pop('hintTranslations',None)
  if i>=5:e.update(reading=reading if lang=='zh-Hans' else word,answerUnits=list(answer),pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
left=[e['entryId'] for e in bank['entries'] if e['reviewStatus']=='published' and e['language'] in LANGS and e['categoryIds']==[CATEGORY] and e['entryId'] not in used]
assert not left,left
if json.dumps(bank,ensure_ascii=False,sort_keys=True)!=before:
 bank['revision']=bank.get('revision',0)+1;PATH.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
print(f'{len(concepts)} professions in all eight languages; {len(used)} entries.')
