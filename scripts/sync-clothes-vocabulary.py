"""Explicit clothing meanings, including separate cuffs and suspenders."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
PATH=ROOT/'src/content/catalog.json'
LANGS=['sv','en','sr','de','es','zh-Hans','ja','ko']
CATEGORY='legacy-4b6cc3a4646572'
ALIASES={'en':{'TROUSERS':'PANTS','WINTER HAT':'HAT','SWIMWEAR':'SWIMSUIT','COVERALLS':'OVERALLS','WAISTCOAT':'VEST','RAIN JACKET':'RAINCOAT'},'sr':{'ЗИМСКА КАПА':'КАПА','КУПАЋИ КОСТИМ':'КУПАЋИ','ПОНЧО':'ПОНЋО','КИШНА ЈАКНА':'КИШНАЈАКНА'}}
VAGUE={
 'legs':['Bärs på kroppens nedre del.','Worn on the lower part of the body.','Носи се на доњем делу тела.','Wird am unteren Teil des Körpers getragen.','Se lleva en la parte inferior del cuerpo.','穿在身体的下半部。','体の下半分に着ます。','몸의 아랫부분에 입어요.'],
 'warm':['Kan hjälpa när luften är kall.','Can help when the air is cold.','Може помоћи када је ваздух хладан.','Kann helfen, wenn die Luft kalt ist.','Puede ayudar cuando el aire está frío.','天气寒冷时能派上用场。','寒い日に役立ちます。','날씨가 추울 때 도움이 돼요.'],
 'outside':['Kan tas på innan man går ut.','May be put on before going outside.','Може се обући пре изласка напоље.','Kann vor dem Hinausgehen angezogen werden.','Se puede poner antes de salir.','出门前可能会穿戴它。','出かける前に身につけます。','밖에 나가기 전에 착용할 수 있어요.'],
 'feet':['Finns längst ned på kroppen.','Found at the bottom of the body.','Налази се на самом дну тела.','Befindet sich ganz unten am Körper.','Está en la parte más baja del cuerpo.','在身体最下方使用。','体の一番下につけます。','몸의 맨 아래쪽에 착용해요.'],
 'body':['Täcker en större del av kroppen.','Covers a larger part of the body.','Покрива већи део тела.','Bedeckt einen größeren Teil des Körpers.','Cubre una parte amplia del cuerpo.','覆盖身体较大的一部分。','体の広い部分を覆います。','몸의 넓은 부분을 덮어요.'],
 'home':['Brukar användas när man kopplar av hemma.','Often used when relaxing at home.','Често се користи при одмору код куће.','Wird oft beim Entspannen zu Hause getragen.','Se suele usar para descansar en casa.','在家休息时常会穿。','家でくつろぐときによく着ます。','집에서 편히 쉴 때 자주 입어요.'],
 'water':['Har en uppgift när det finns vatten i närheten.','Has a purpose when water is nearby.','Има сврху када је вода у близини.','Hat eine Aufgabe, wenn Wasser in der Nähe ist.','Tiene una función cuando hay agua cerca.','周围有水时能发挥作用。','水の近くで役立ちます。','주변에 물이 있을 때 역할을 해요.'],
 'formal':['Kan ingå i en klädsel för en fest.','May be part of an outfit for a formal event.','Може бити део одеће за свечаност.','Kann zu einem festlichen Anlass getragen werden.','Puede formar parte de un conjunto para una celebración formal.','正式聚会时可能会穿戴。','あらたまった集まりで身につけることがあります。','격식을 갖춘 모임에서 착용할 수 있어요.'],
 'fasten':['Hjälper till att hålla ett plagg på plats.','Helps keep a garment in place.','Помаже да одећа остане на месту.','Hilft, ein Kleidungsstück an seinem Platz zu halten.','Ayuda a mantener una prenda en su sitio.','帮助把衣物固定在合适的位置。','衣服がずれないように支えます。','옷이 제자리에 있도록 고정해 줘요.'],
 'detail':['En liten del av en större klädsel.','A small part of a larger outfit.','Мали део веће одевне целине.','Ein kleiner Teil einer größeren Kleidung.','Una parte pequeña de un conjunto de ropa.','整套衣物中的一个小部分。','衣服の小さな一部分です。','옷차림의 작은 일부분이에요.'],
}
FIXED={
 'CUFFS':['Ändarna på skjortärmarna, vid handlederna.','The ends of shirt sleeves at the wrists.','Крајеви рукава кошуље код ручних зглобова.'],
 'SUSPENDERS':['Band över axlarna som håller byxorna uppe.','Straps over the shoulders that hold trousers up.','Траке преко рамена које држе панталоне.'],
 'COVERALLS':['Ett plagg där överdel och två byxben sitter ihop.','A one-piece garment joining the upper body and two trouser legs.','Једноделна одећа која спаја горњи део са две ногавице.'],
 'WINTER HAT':['Ett mjukt plagg som du har på huvudet för att hålla dig varm.','A soft head covering that keeps you warm in cold weather.','Мека покривка за главу која греје када је хладно.'],
 'RAIN JACKET':['Kort ytterplagg som skyddar överkroppen mot regn.','A short outer garment that keeps the upper body dry in rain.','Кратка горња одећа која штити тело од кише.'],
}
bank=json.loads(PATH.read_text());before=json.dumps(bank,ensure_ascii=False,sort_keys=True)
used=set();concepts=[]
for line in (ROOT/'content/source/shared-clothes.psv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 r=line.split('|');assert len(r)==15,(len(r),line)
 words=r[:6]+r[7:9];reading=r[6];hints=r[9:14];vague=VAGUE[r[14]]
 concept='subject.clothing.'+words[1].lower().replace(' ','-');concepts.append(concept)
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
   inputAlphabetId=lang,partOfSpeech='noun',partOfSpeechReviewed=True,reviewStatus='published',source='content/source/shared-clothes.psv',
   reviewNote='Explicit semantic mapping and native hints; AI review, not external certification.')
  e.pop('hintTranslations',None)
  if i>=5:e.update(reading=reading if lang=='zh-Hans' else word,answerUnits=list(answer),pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
left=[e['entryId'] for e in bank['entries'] if e['reviewStatus']=='published' and e['language'] in LANGS and e['categoryIds']==[CATEGORY] and e['entryId'] not in used]
assert not left,left
if json.dumps(bank,ensure_ascii=False,sort_keys=True)!=before:
 bank['revision']=bank.get('revision',0)+1;PATH.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
print(f'{len(concepts)} clothing meanings in all eight languages; {len(used)} entries.')
