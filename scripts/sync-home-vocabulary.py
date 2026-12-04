"""Shared home vocabulary, matched by reviewed words, never by legacy row number.
Preserves separate garage/door, entrance/hallway and deck/patio/yard meanings.
"""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
PATH=ROOT/'src/content/catalog.json'
LANGS=['sv','en','sr','de','es','zh-Hans','ja','ko']
CATEGORY='legacy-48656d6d61'
# Previous spellings/overly broad labels, scoped to the home category.
ALIASES={
 'en':{'LIVING ROOM':'LIVINGROOM','KITCHEN SINK':'SINK','WARDROBE':'CLOSET','RUG':'CARPET','VERANDA':'PORCH','LAUNDRY ROOM':'LAUNDRY'},
 'sr':{'СПАВАЋА СОБА':'СПАВАЋА','ДНЕВНА СОБА':'ДНЕВНА','ПОЛИЦА ЗА КЊИГЕ':'ПОЛИЦА','ВЕРАНДА':'ТЕРАСА','ПОШТАНСКО САНДУЧЕ':'ПОШТАНСКО','ВЕШЕРНИЦА':'ПЕРИОНИЦА'},
}
# Explicit native clues for meanings absent in one of the original languages.
EXTRA={
 'GARAGE DOOR':[
 'Stor dörr till ett rum där bilen parkeras.','Large door at the entrance to an enclosed space for parking a car.','Велика врата просторије у којој се чува аутомобил.'],
 'DECK':['Öppen plattform av trä intill huset.','An outdoor platform made of wooden boards beside a house.','Отворена платформа од дасака поред куће.'],
 'ENTRANCE':['Plats där man kommer in i en byggnad.','The place where you go into a building.','Место где се улази у зграду.'],
 'GARAGE':['Rum eller byggnad där bilen parkeras.','An enclosed space for parking a car.','Затворена просторија за чување аутомобила.'],
 'HALLWAY':['Gång inomhus som förbinder olika rum.','An indoor passage connecting rooms.','Пролаз унутар зграде који повезује собе.'],
 'PATIO':['Uteplats intill huset med stenplattor på marken.','An outdoor sitting area with a paved surface.','Простор за седење на отвореном, прекривен плочама.'],
 'YARD':['Öppen mark intill ett hus.','An open area of ground next to a house.','Отворен простор поред куће.'],
 'WARDROBE':['Skåp där kläder kan hängas eller läggas.','A cupboard for hanging or storing clothes.','Орман у коме се чува одећа.'],
 'RUG':['Vävd eller knuten textil som läggs på golvet.','A piece of thick fabric used to cover part of a floor.','Дебела тканина која се простире по поду.'],
 'VERANDA':['Uteplats med tak längs husets vägg.','A roofed outdoor area attached to a house.','Наткривен отворени простор уз кућу.'],
 'LAUNDRY ROOM':['Rum med utrustning för att tvätta kläder.','A room with equipment for washing clothes.','Просторија са опремом за прање одеће.'],
 'KITCHEN SINK':['Ho i köket där man sköljer och diskar.','A basin in the room where food is prepared, used for washing dishes.','Корито у кухињи у коме се пере посуђе.'],
}
# Indirect clues describe a use or location without giving the answer.
VAGUE={
 'cooking':['Här finns sådant som hör till måltider.','Think about preparing and keeping food.','Размисли о припреми и чувању хране.','Denke an die Zubereitung und Aufbewahrung von Essen.','Piensa en preparar y conservar alimentos.','想想准备和保存食物的地方或东西。','食事の準備や保存に関係します。','음식을 준비하거나 보관하는 일과 관련이 있어요.'],
 'sleep':['Här kan dagen avslutas med vila.','A place to rest at the end of the day.','Место за одмор на крају дана.','Hier kann der Tag mit Ruhe enden.','Un lugar para descansar al final del día.','一天结束后可以在这里休息。','一日の終わりに休む場所です。','하루가 끝나면 이곳에서 쉬어요.'],
 'water':['Här används vatten i hemmet.','Water is used here at home.','Овде се у кући користи вода.','Hier wird im Haus Wasser benutzt.','Aquí se usa agua en casa.','家里用水的地方。','家の中で水を使う場所です。','집에서 물을 쓰는 곳이에요.'],
 'rest':['Flera personer kan koppla av tillsammans.','Several people can relax together.','Више људи може заједно да се опусти.','Mehrere Menschen können gemeinsam entspannen.','Varias personas pueden relajarse juntas.','几个人可以一起在这里放松。','何人かで一緒にくつろげます。','여러 사람이 함께 편하게 쉴 수 있어요.'],
 'levels':['Tänk på husets olika höjder.','Think about different levels in a house.','Размисли о различитим нивоима куће.','Denke an verschiedene Höhen im Haus.','Piensa en los distintos niveles de una casa.','想想房子里不同的高度。','家の中の高さの違いを考えましょう。','집 안의 서로 다른 높이를 생각해 보세요.'],
 'outside':['Har kontakt med världen utanför huset.','Connected with the space outside a house.','Повезано је са простором изван куће.','Hat mit dem Bereich außerhalb des Hauses zu tun.','Tiene relación con el espacio exterior de la casa.','与房屋外面的空间有关。','家の外の空間に関係します。','집 바깥 공간과 관련이 있어요.'],
 'weather':['Finns högt upp på eller intill ett hus.','Found high up on or beside a house.','Налази се високо на кући или уз њу.','Liegt hoch am Haus oder direkt daneben.','Está en lo alto de una casa o junto a ella.','在房屋较高处或紧挨着房屋。','家の高いところや、家のすぐそばにあります。','집의 높은 곳이나 바로 옆에 있어요.'],
 'underfoot':['Titta nedåt när du står i ett rum.','Look down when standing in a room.','Погледај надоле док стојиш у соби.','Schau nach unten, wenn du in einem Zimmer stehst.','Mira hacia abajo cuando estés en una habitación.','站在房间里向下看。','部屋に立って下を見てみましょう。','방 안에 서서 아래를 보세요.'],
 'storage':['Hjälper dig att hålla ordning på dina saker.','Helps keep your belongings organized.','Помаже да ствари буду уредно сложене.','Hilft, persönliche Dinge ordentlich aufzubewahren.','Ayuda a tener ordenadas tus cosas.','帮助整理和存放物品。','持ち物を整理してしまうのに役立ちます。','물건을 정리해서 보관하는 데 도움이 돼요.'],
 'delivery':['Här kan ett meddelande på papper hamna.','A message on paper may arrive here.','Овде може стићи порука на папиру.','Hier kann eine Nachricht auf Papier ankommen.','Aquí puede llegar un mensaje en papel.','写在纸上的消息可能被送到这里。','紙に書かれた知らせがここに届きます。','종이에 적힌 소식이 이곳에 도착해요.'],
 'vehicle':['Hör ihop med var bilen står.','Connected with where a car is kept.','Повезано је са местом где стоји аутомобил.','Hat mit dem Abstellplatz eines Autos zu tun.','Tiene relación con el lugar donde se guarda el coche.','与汽车停放的地方有关。','車をしまう場所に関係します。','자동차를 보관하는 곳과 관련이 있어요.'],
 'arrival':['Här passerar man när man kommer eller går.','People pass through here when coming or going.','Овуда се пролази при доласку или одласку.','Hier kommt man beim Ankommen oder Weggehen vorbei.','Por aquí se pasa al llegar o al marcharse.','来往时会经过这里。','出入りするときに通る場所です。','오고 갈 때 지나가는 곳이에요.'],
}
bank=json.loads(PATH.read_text());before=json.dumps(bank,ensure_ascii=False,sort_keys=True)
used=set();concepts=[]
for line in (ROOT/'content/source/shared-home.psv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 r=line.split('|');assert len(r)==15,(len(r),line)
 words=r[:6]+r[7:9];reading=r[6];newhints=r[9:14];vague=VAGUE[r[14]]
 key=words[1].lower().replace(' ','-');concept='subject.home.'+key;concepts.append(concept)
 for i,(lang,word) in enumerate(zip(LANGS,words)):
  old=ALIASES.get(lang,{}).get(word,word)
  candidates=[e for e in bank['entries'] if e['language']==lang and e['reviewStatus']=='published' and e['categoryIds']==[CATEGORY] and (e['conceptId']==concept or (e['entryId'].startswith('legacy.') and e['displayWord']==old))]
  assert len(candidates)<=1,(lang,word)
  if candidates:e=candidates[0]
  else:e={'entryId':concept+'.'+lang};bank['entries'].append(e)
  assert e['entryId'] not in used;e_id=e['entryId'];used.add(e_id)
  hint=newhints[i-3] if i>=3 else EXTRA.get(words[1],[e.get('hint')]*3)[i]
  assert hint,(lang,word)
  answer=word.replace('ß','ẞ').upper() if i<5 else word
  e.update(conceptId=concept,language=lang,categoryIds=[CATEGORY],displayWord=word,acceptedAnswers=[answer],
   hint=hint,vagueHint=vague[i],difficulty=e.get('difficulty','hard'),exerciseType={'zh-Hans':'character-vocabulary','ja':'kana-reading','ko':'hangul-vocabulary'}.get(lang,'vocabulary'),
   inputAlphabetId=lang,partOfSpeech='noun',partOfSpeechReviewed=True,reviewStatus='published',
   source='content/source/shared-home.psv',reviewNote='Explicit semantic mapping and native hints; AI review, not external expert certification.')
  e.pop('hintTranslations',None)
  if i>=5:e.update(reading=reading if lang=='zh-Hans' else word,answerUnits=list(answer),pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
left=[e['entryId'] for e in bank['entries'] if e['reviewStatus']=='published' and e['language'] in LANGS and e['categoryIds']==[CATEGORY] and e['entryId'] not in used]
assert not left,left
if json.dumps(bank,ensure_ascii=False,sort_keys=True)!=before:
 bank['revision']=bank.get('revision',0)+1;PATH.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
print(f'{len(concepts)} home meanings in all eight languages; {len(used)} entries.')
