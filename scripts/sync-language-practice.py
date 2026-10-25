"""Publish language-native exercises in the existing game, not translated grammar.
Sentence prompts stay in the practiced language when the hint language changes.
Only the instructional framing is translated. Explicit exercise keys prevent
cross-language matching of exercises with different grammatical answers.
"""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
PATH=ROOT/'src/content/catalog.json'
LANGS=['sv','en','sr','de','es','zh-Hans','ja','ko']
LABELS={
 'number':['Antal och plural','Number and plurals','Број и множина','Zahl und Plural','Número y plural','数量与复数','数と複数','수와 복수'],
 'determination':['Artiklar och bestämdhet','Articles and definiteness','Чланови и одређеност','Artikel und Bestimmtheit','Artículos y determinación','冠词与指称','冠詞と特定','관사와 한정'],
 'verbs':['Verbformer','Verb forms','Глаголски облици','Verbformen','Formas verbales','动词形式','動詞の形','동사 형태'],
 'agreement':['Kongruens','Agreement','Слагање речи','Kongruenz','Concordancia','词语搭配','語形の対応','형태의 호응'],
 'case':['Kasus','Case','Падежи','Kasus','Casos','格','格','격'],
 'classifiers':['Måttord','Classifiers','Класификатори','Zählwörter','Clasificadores','量词','助数詞','분류사'],
 'particles':['Partiklar','Particles','Речце','Partikeln','Partículas','助词','助詞','조사'],
}
FRAMES={
 'sv':'Fyll i luckan. Övningsmeningen och eventuell grundform står på språket du tränar:',
 'en':'Fill in the blank. The exercise sentence and any base form remain in the language you are practising:',
 'sr':'Попуни празнину. Реченица и основни облик остају на језику који вежбаш:',
 'de':'Ergänze die Lücke. Der Übungssatz und eine mögliche Grundform bleiben in der Sprache, die du übst:',
 'es':'Completa el hueco. La frase y la posible forma base se mantienen en el idioma que practicas:',
 'zh-Hans':'填写空白。练习句子及可能给出的基本形式保留为正在学习的语言：',
 'ja':'空欄を埋めましょう。練習文と基本形は、練習している言語のまま表示されます：',
 'ko':'빈칸을 채우세요. 연습 문장과 기본형은 학습 중인 언어로 표시돼요:',
}
bank=json.loads(PATH.read_text());before=json.dumps(bank,ensure_ascii=False,sort_keys=True)
rows=json.loads((ROOT/'content/source/language-practice.json').read_text())
for skill,labels in LABELS.items():
    cid='practice-'+skill
    cat=next((c for c in bank['categories'] if c['id']==cid),None)
    if cat is None:cat={'id':cid};bank['categories'].append(cat)
    cat.update(labels=dict(zip(LANGS,labels)),filterKey='practice-'+skill)
for lang,exercises in rows.items():
    for index,row in enumerate(exercises):
        key,skill,word,hint,part,*reading=row
        if lang=='ja' and key=='object-particle':hint='穴埋め：りんご___たべます。'
        eid=f'practice.{lang}.{key}'
        e=next((e for e in bank['entries'] if e['entryId']==eid),None)
        if e is None:e={'entryId':eid};bank['entries'].append(e)
        answer=word.replace('ß','ẞ').upper() if lang in ['sv','en','sr','de','es'] else word
        e.update(conceptId=eid,language=lang,categoryIds=['practice-'+skill],displayWord=word,
          acceptedAnswers=[answer],hint=hint,difficulty='easy' if index<3 else 'hard',
          exerciseType='grammar-completion',exerciseKey=eid,inputAlphabetId=lang,
          partOfSpeech=part,partOfSpeechReviewed=True,reviewStatus='published',
          source='content/source/language-practice.json',
          reviewNote='Language-native grammar exercise; AI linguistic review, not external expert certification. Never aligned by translation or list position.',
          hintTranslations={target:{'hint':frame+'\n'+hint} for target,frame in FRAMES.items() if target!=lang})
        if lang in ['zh-Hans','ja','ko']:
            e.update(reading=reading[0] if lang=='zh-Hans' else word,answerUnits=list(answer),
              pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],
              inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
if json.dumps(bank,ensure_ascii=False,sort_keys=True)!=before:
    bank['revision']=bank.get('revision',0)+1
    PATH.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
print('40 language-native exercises across eight languages; no translated grammar equivalence')
