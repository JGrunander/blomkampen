"""Synchronize 39 food meanings by explicit words; preserve existing entry IDs."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
p=ROOT/'src/content/catalog.json'
b=json.loads(p.read_text());before=json.dumps(b,ensure_ascii=False,sort_keys=True)
by_id={e['entryId']:e for e in b['entries']}
vague=dict(zip(['de','es','zh-Hans','ja','ko'],['Denke an Lebensmittel in der Küche.','Piensa en los alimentos de la cocina.','想想厨房里的食物。','台所にある食べ物を思い出そう。','부엌에 있는 먹거리를 떠올려 보세요.']))
fixes={
 'MELON':['Rund frukt med saftigt sött fruktkött och många frön i mitten.','A rounded fruit with sweet juicy flesh and many seeds in the centre.','Округласто воће са слатким сочним месом и много семенки у средини.'],
 'KÖTTBULLAR':['Små bollar av kryddad köttfärs som steks eller kokas.','Small balls of seasoned minced meat that are cooked.','Мале куглице од зачињеног млевеног меса које се кувају или прже.'],
 'SKINKA':['Kött från grisens bakben, som ofta äts i tunna skivor.','Meat from a pig’s hind leg, often eaten in thin slices.','Месо од задњег бута свиње, које се често једе у танким кришкама.'],
 'YOGHURT':['Mjölkprodukt som får en syrlig smak genom jäsning.','A milk product with a tangy taste made by fermentation.','Млечни производ киселкастог укуса добијен ферментацијом.'],
 'MANDEL':['Avlång ätlig kärna med brunt skal och ljus insida.','An elongated edible seed with brown skin and a pale inside.','Дугуљасто јестиво семе са смеђом кожицом и светлом унутрашњошћу.'],
 'PÄRON':['Saftig frukt som ofta är rund nedtill och smalare vid skaftet.','A juicy fruit, often rounded below and narrower near the stem.','Сочно воће, често округло при дну и уже код петељке.'],
}
for line in (ROOT/'content/source/shared-food-next.psv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 r=line.split('|');assert len(r)==14
 peers=[]
 for i,lang in enumerate(['sv','en','sr']):
  matches=[e for e in b['entries'] if e['language']==lang and e['displayWord']==r[i] and 'food' in e['categoryIds'] and e['reviewStatus']=='published']
  # Explicitly reviewed legacy records; same-spelling extra records remain separate.
  preferred={('sr','БОРОВНИЦА'):'legacy.sr.0128',('sr','БРУСНИЦА'):'legacy.sr.0134',('en','PANCAKE'):'legacy.en.0123',('en','MEATBALL'):'legacy.en.0124',('en','SANDWICH'):'legacy.en.0125',('sr','ПАЛАЧИНКА'):'legacy.sr.0123',('sr','СЕНДВИЧ'):'legacy.sr.0125'}.get((lang,r[i]))
  reviewed_food_ids={'KORV':'0091','BLÅBÄR':'0128','VATTENMELON':'0129','CHAMPINJON':'0133','LINGON':'0134'}
  if r[0] in reviewed_food_ids:preferred='legacy.'+lang+'.'+reviewed_food_ids[r[0]]
  if preferred:matches=[e for e in matches if e['entryId']==preferred]
  assert len(matches)==1,(lang,r[i]);e=matches[0]
  if r[0] in fixes:e['hint']=fixes[r[0]][i]
  peers.append(e)
 sv=peers[0];fr=by_id[sv['translationEntryIds']['fr']]
 assert fr['language']=='fr' and fr['reviewStatus']=='published' and 'food' in fr['categoryIds']
 peers.append(fr)
 if r[0]=='MANDEL':sv['vagueHint']='Används bland annat i marsipan.'
 for lang,word,hint in zip(['de','es','zh-Hans','ja','ko'],[r[3],r[4],r[5],r[7],r[8]],r[9:14]):
  eid='shared.food.'+sv['entryId']+'.'+lang
  if eid not in by_id:
   by_id[eid]={'entryId':eid};b['entries'].append(by_id[eid])
  e=by_id[eid];answer=word.replace('ß','ẞ').upper() if lang in ['de','es'] else word
  e.update(language=lang,categoryIds=['food'],displayWord=word,acceptedAnswers=[answer],hint=hint,vagueHint=vague[lang],difficulty=sv['difficulty'],exerciseType={'ja':'kana-reading','ko':'hangul-vocabulary','zh-Hans':'character-vocabulary'}.get(lang,'vocabulary'),inputAlphabetId=lang,partOfSpeech='noun',partOfSpeechReviewed=True,reviewStatus='published',source='content/source/shared-food-next.psv',reviewNote='AI meaning and clue review; not external language certification.')
  if lang in ['zh-Hans','ja','ko']:
   e.update(reading=r[6] if lang=='zh-Hans' else word,answerUnits=list(answer),pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
  peers.append(e)
 assert len(peers)==9 and len({e['language'] for e in peers})==9
 for e in peers:
  e['conceptId']=sv['conceptId']
  e['translationEntryIds']={t['language']:t['entryId'] for t in peers if t is not e and t['exerciseType']==e['exerciseType']=='vocabulary'}
  e['hintTranslations']={t['language']:{'hint':t['hint'],'vagueHint':t['vagueHint']} for t in peers if t is not e}
if json.dumps(b,ensure_ascii=False,sort_keys=True)!=before:
 b['revision']+=1;p.write_text(json.dumps(b,ensure_ascii=False,indent=2)+'\n')
print('39 food meanings synchronized across nine languages.')
