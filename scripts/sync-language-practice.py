"""Publish language-native exercises in the existing game, not translated grammar.
Sentence prompts stay in the practiced language when the hint language changes.
The full instruction is translated. Explicit exercise keys prevent
cross-language matching of exercises with different grammatical answers.
"""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
PATH=ROOT/'src/content/catalog.json'
LANGS=['sv','en','sr','de','es','zh-Hans','ja','ko','fr']
LABELS={
 'number':['Antal och plural','Number and plurals','Број и множина','Zahl und Plural','Número y plural','数量与复数','数と複数','수와 복수'],
 'determination':['Artiklar och bestämdhet','Articles and definiteness','Чланови и одређеност','Artikel und Bestimmtheit','Artículos y determinación','冠词与指称','冠詞と特定','관사와 한정'],
 'verbs':['Verbformer','Verb forms','Глаголски облици','Verbformen','Formas verbales','动词形式','動詞の形','동사 형태'],
 'agreement':['Kongruens','Agreement','Слагање речи','Kongruenz','Concordancia','词语搭配','語形の対応','형태의 호응'],
 'case':['Kasus','Case','Падежи','Kasus','Casos','格','格','격'],
 'classifiers':['Måttord','Classifiers','Класификатори','Zählwörter','Clasificadores','量词','助数詞','분류사'],
 'particles':['Partiklar','Particles','Речце','Partikeln','Partículas','助词','助詞','조사'],
}
frlabels=json.loads((ROOT/'content/source/french-categories.json').read_text())
for skill,labels in LABELS.items():labels.append(frlabels['practice-'+skill])
bank=json.loads(PATH.read_text());before=json.dumps(bank,ensure_ascii=False,sort_keys=True)
rows=json.loads((ROOT/'content/source/language-practice.json').read_text())
instructions=json.loads((ROOT/'content/source/practice-instructions.json').read_text())
assert instructions['languages']==LANGS
for skill,labels in LABELS.items():
    cid='practice-'+skill
    cat=next((c for c in bank['categories'] if c['id']==cid),None)
    if cat is None:cat={'id':cid};bank['categories'].append(cat)
    cat.update(labels=dict(zip(LANGS,labels)),filterKey='practice-'+skill)
for lang,exercises in rows.items():
    for index,row in enumerate(exercises):
        key,skill,word,hint,part,*reading=row
        rule,prompt=instructions['exercises'][lang+'.'+key]
        translated={target:{'hint':instructions['rules'][rule][i]+'\n'+prompt} for i,target in enumerate(LANGS)}
        hint=translated[lang]['hint']
        eid=f'practice.{lang}.{key}'
        e=next((e for e in bank['entries'] if e['entryId']==eid),None)
        if e is None:e={'entryId':eid};bank['entries'].append(e)
        answer=word.replace('ß','ẞ').upper() if lang not in ['zh-Hans','ja','ko'] else word
        e.update(conceptId=eid,language=lang,categoryIds=['practice-'+skill],displayWord=word,
          acceptedAnswers=[answer],hint=hint,difficulty='easy' if index<3 else 'hard',
          exerciseType='grammar-completion',exerciseKey=eid,inputAlphabetId=lang,
          partOfSpeech=part,learningGoals=['tense'] if skill=='verbs' else [],partOfSpeechReviewed=True,reviewStatus='published',
          source='content/source/language-practice.json',
          reviewNote='Language-native grammar exercise; AI linguistic review, not external expert certification. Never aligned by translation or list position.',
          hintTranslations={target:clue for target,clue in translated.items() if target!=lang})
        if lang in ['zh-Hans','ja','ko']:
            e.update(reading=reading[0] if lang=='zh-Hans' else word,answerUnits=list(answer),
              pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],
              inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
if json.dumps(bank,ensure_ascii=False,sort_keys=True)!=before:
    bank['revision']=bank.get('revision',0)+1
    PATH.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
print(f"{sum(map(len,rows.values()))} native exercises across {len(LANGS)} languages; instructions fully translated")
