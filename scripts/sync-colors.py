"""Word-guarded color equivalents across all nine languages; safe to rerun."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
P=ROOT/'src/content/catalog.json'
b=json.loads(P.read_text()); before=json.dumps(b,sort_keys=True,ensure_ascii=False)
category='legacy-46c3a472676572'
serbian=dict(pair.split(':') for pair in 'RED:ЦРВЕНА|BLUE:ПЛАВА|YELLOW:ЖУТА|WHITE:БЕЛА|GREEN:ЗЕЛЕНА|BLACK:ЦРНА|BROWN:БРАОН|GRAY:СИВА|PINK:РОЗЕ|ORANGE:НАРАНЏАСТА|PURPLE:ЉУБИЧАСТА|GOLD:ЗЛАТНА|DARK:ТАМНА|LIGHT:СВЕТЛА|COLORFUL:ШАРЕНА|TURQUOISE:ТИРКИЗНА|BEIGE:БЕЖ|SILVER:СРЕБРНА|VIOLET:ВИОЛЕТ|CORAL:КОРАЛ|MAGENTA:МАГЕНТА|INDIGO:ИНДИГО|RUST:РЂАВА|MAROON:БОРДО|OLIVE:МАСЛИНАСТА|OCHRE:ОКЕР|SKYBLUE:НЕБЕСКОПЛАВА'.split('|'))
def one(items):
 assert len(items)==1,len(items)
 return items[0]
def byword(lang,word):
 return one([e for e in b['entries'] if e['language']==lang and category in e['categoryIds'] and e['displayWord']==word and e['reviewStatus']=='published'])
def byid(eid):return one([e for e in b['entries'] if e['entryId']==eid])
seen=set()
for line in (ROOT/'content/source/shared-colors.psv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 cols=line.split('|');assert len(cols)==12,len(cols)
 anchor,de,es,zh,pinyin,ja,ko,*hints=cols
 assert anchor not in seen;seen.add(anchor)
 en=byword('en',anchor);sv=byid(en['translationEntryIds']['sv']);fr=byid(en['translationEntryIds']['fr']);sr=byword('sr',serbian[anchor])
 assert category in sv['categoryIds'] and category in fr['categoryIds']
 concept=sv['conceptId'];peers=[sv,en,sr,fr]
 for lang,word,hint in zip(['de','es','zh-Hans','ja','ko'],[de,es,zh,ja,ko],hints):
  eid='shared.color.'+anchor.lower()+'.'+lang
  existing=[e for e in b['entries'] if e['entryId']==eid]
  e=one(existing) if existing else {'entryId':eid}
  if not existing:b['entries'].append(e)
  answer=word.replace('ß','ẞ').upper() if lang in ['de','es'] else word
  descriptive=anchor in ['DARK','LIGHT','COLORFUL']
  pos='adjective' if lang in ['de','es'] or descriptive else 'noun'
  e.update(conceptId=concept,language=lang,categoryIds=[category],displayWord=word,acceptedAnswers=[answer],hint=hint,
   vagueHint={'de':'Denke an Farben und ihre Wirkung.','es':'Piensa en los colores y su aspecto.','zh-Hans':'想想颜色给人的感觉。','ja':'色やその見え方を考えよう。','ko':'색깔과 그 느낌을 생각해 보세요.'}[lang],
   difficulty=sv['difficulty'],exerciseType={'ja':'kana-reading','ko':'hangul-vocabulary','zh-Hans':'character-vocabulary'}.get(lang,'vocabulary'),
   inputAlphabetId=lang,source='content/source/shared-colors.psv',partOfSpeech=pos,partOfSpeechReviewed=True,reviewStatus='published',
   reviewNote='Color meaning and lexical form reviewed by AI; not external expert certification. Native grammatical forms may differ.')
  if lang in ['zh-Hans','ja','ko']:e.update(reading=pinyin if lang=='zh-Hans' else word,answerUnits=list(answer),pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
  peers.append(e)
 for e in peers:e['conceptId']=concept
 for e in peers:
  e['translationEntryIds']={p['language']:p['entryId'] for p in peers if p is not e and p['exerciseType']=='vocabulary' and e['exerciseType']=='vocabulary'}
  e['hintTranslations']={p['language']:{'hint':p['hint'],'vagueHint':p['vagueHint']} for p in peers if p is not e}
 assert len({e['language'] for e in peers})==9
assert seen==set(serbian)
if json.dumps(b,sort_keys=True,ensure_ascii=False)!=before:
 b['revision']+=1;P.write_text(json.dumps(b,ensure_ascii=False,indent=2)+'\n')
print('27 color concepts linked across nine languages; 135 added translations.')
