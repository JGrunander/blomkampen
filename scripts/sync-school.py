"""Synchronize explicitly matched school words; do not merge ambiguous legacy terms."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
P=ROOT/'src/content/catalog.json'
b=json.loads(P.read_text());before=json.dumps(b,sort_keys=True,ensure_ascii=False)
category='legacy-536b6f6c61'
# Match by words and meanings, never list positions. Ambiguous terms remain for review.
anchors={'SKOLA':('SCHOOL','ШКОЛА'),'LÄRARE':('TEACHER','УЧИТЕЉ'),'KRITA':('CHALK','КРЕДА'),'HÄFTE':('NOTEBOOK','СВЕСКА'),'PENNSKRIN':('PENCILCASE','ПЕРНИЦА'),'LINJAL':('RULER','ЛЕЊИР'),'BETYG':('GRADE','ОЦЕНА'),'RAST':('RECESS','ОДМОР'),'MELLIS':('SNACK','УЖИНА'),'KOMPIS':('FRIEND','ДРУГ'),'BOKSTAV':('LETTER','СЛОВО'),'SÅNG':('SONG','ПЕСМА'),'TECKNING':('DRAWING','ЦРТЕЖ'),'LÄXA':('HOMEWORK','ДОМАЋИ'),'SCHEMA':('SCHEDULE','РАСПОРЕД'),'KLASSBOK':('GRADEBOOK','ДНЕВНИК'),'LÄROBOK':('TEXTBOOK','УЏБЕНИК'),'ORDBOK':('DICTIONARY','РЕЧНИК'),'ATLAS':('ATLAS','АТЛАС'),'KAPITEL':('CHAPTER','ПОГЛАВЉЕ'),'PROV':('TEST','КОНТРОЛНИ'),'DIKTAMEN':('DICTATION','ДИКТАТ'),'UTFLYKT':('FIELDTRIP','ЕКСКУРЗИЈА'),'FRITIDS':('AFTERSCHOOL','ПРОДУЖЕНИ'),'MINIRÄKNARE':('CALCULATOR','ДИГИТРОН')}
def one(xs):
 assert len(xs)==1,len(xs)
 return xs[0]
def word(lang,w):return one([e for e in b['entries'] if e['language']==lang and e['displayWord']==w and category in e['categoryIds'] and e['reviewStatus']=='published'])
seen=set()
for line in (ROOT/'content/source/shared-school.psv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 svword,_,_,de,es,zh,pinyin,ja,ko,*rest=line.split('|')
 if svword not in anchors:continue
 assert svword not in seen;seen.add(svword)
 sv=word('sv',svword);en=word('en',anchors[svword][0]);sr=word('sr',anchors[svword][1]);fr=one([e for e in b['entries'] if e['entryId']==sv['translationEntryIds']['fr']])
 assert category in fr['categoryIds']
 peers=[sv,en,sr,fr];concept=sv['conceptId']
 for lang,w,hint in zip(['de','es','zh-Hans','ja','ko'],[de,es,zh,ja,ko],rest[:5]):
  eid='shared.school.'+sv['entryId']+'.'+lang
  found=[e for e in b['entries'] if e['entryId']==eid];e=one(found) if found else {'entryId':eid}
  if not found:b['entries'].append(e)
  answer=w.replace('ß','ẞ').upper() if lang in ['de','es'] else w
  e.update(conceptId=concept,language=lang,categoryIds=[category],displayWord=w,acceptedAnswers=[answer],hint=hint,vagueHint={'de':'Denke an den Alltag in der Schule.','es':'Piensa en la vida diaria en la escuela.','zh-Hans':'想想每天上课的地方。','ja':'学校での毎日を思い出してみよう。','ko':'매일 수업을 듣는 곳을 떠올려 보세요.'}[lang],difficulty=sv['difficulty'],exerciseType={'ja':'kana-reading','ko':'hangul-vocabulary','zh-Hans':'character-vocabulary'}.get(lang,'vocabulary'),inputAlphabetId=lang,source='content/source/shared-school.psv',partOfSpeech='noun',partOfSpeechReviewed=True,reviewStatus='published',reviewNote='Meaning reviewed by AI; not external expert certification.')
  if lang in ['zh-Hans','ja','ko']:e.update(reading=pinyin if lang=='zh-Hans' else w,answerUnits=list(answer),pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
  peers.append(e)
 for e in peers:e['conceptId']=concept
 for e in peers:
  e['translationEntryIds']={p['language']:p['entryId'] for p in peers if p is not e and p['exerciseType']=='vocabulary' and e['exerciseType']=='vocabulary'}
  e['hintTranslations']={p['language']:{'hint':p['hint'],'vagueHint':p['vagueHint']} for p in peers if p is not e}
assert seen==set(anchors)
if json.dumps(b,sort_keys=True,ensure_ascii=False)!=before:
 b['revision']+=1;P.write_text(json.dumps(b,ensure_ascii=False,indent=2)+'\n')
print(f'{len(seen)} school concepts synchronized.')
