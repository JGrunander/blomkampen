"""Import explicit, meaning-checked source rows; never align lists by position.
Run manually after editing content/source/*.psv, then npm run content:build.
Existing entry IDs and original clues are preserved. No grammar drafts are published.
"""
import json
from pathlib import Path
root=Path(__file__).resolve().parent.parent
path=root/'src/content/catalog.json'
bank=json.loads(path.read_text())
langs=['sv','en','sr','de','es','zh-Hans','ja','ko']
newlangs=langs[3:]
entries=bank['entries']
note='Shared vocabulary expansion 2026-10-25. AI language/content review; not external expert certification. Explicit meaning mapping, language-specific lexical forms and word classes; no claim of cross-language inflection equivalence.'

def published(concept,lang):
    found=[e for e in entries if e['conceptId']==concept and e['language']==lang and e['reviewStatus']=='published']
    assert len(found)<=1,(concept,lang,'ambiguous concept')
    return found[0] if found else None

def mark(e,part):
    e.update(partOfSpeech=part,partOfSpeechReviewed=True,reviewStatus='published',reviewNote=note)

def find_word(lang,word,category):
    found=[e for e in entries if e['language']==lang and e['acceptedAnswers'][0] in [word,word+' СЕ'] and category in e['categoryIds'] and e['reviewStatus']=='published']
    assert len(found)==1,(lang,word,len(found))
    return found[0]

# Existing 30 core concepts already have explicit meaning IDs in all eight languages.
# The elephant starter was accidentally given a second concept ID.
for e in entries:
    if e['conceptId']=='shared-game.elephant':e['conceptId']='core.elephant'
# Resolve previously quarantined meaning mismatches before linking: grain is
# uncooked rice, cow is female cattle, and sheep excludes goats.
precise={
 'core.cow.zh-Hans':('母牛','mǔ niú','农场里会哞哞叫的雌性家畜。'),
 'core.cow.ja':('めうし','めうし','モーと鳴く家畜の雌。'),
 'core.cow.ko':('암소','암소','음매 하고 우는 가축의 암컷이에요.'),
 'core.sheep.zh-Hans':('绵羊','mián yáng','毛可以用来制作毛衣、会咩咩叫的动物。'),
 'core.rice.zh-Hans':('大米','dà mǐ','白色的小颗粒，加水煮熟后可以当主食。'),
 'core.rice.ja':('こめ','こめ','水を加えて炊く前の、白く小さい穀物。'),
 'core.rice.ko':('쌀','쌀','물을 넣어 익히면 밥이 되는 하얀 곡물이에요.'),
}
for e in entries:
    if e['entryId'] in precise:
        word,reading,hint=precise[e['entryId']]
        e.update(conceptId=e['entryId'].rsplit('.',1)[0],displayWord=word,acceptedAnswers=[word],reading=reading,answerUnits=list(word),hint=hint)
core_ids=sorted({e['conceptId'] for e in entries if e['conceptId'].startswith('core.')})
for concept in core_ids:
    for lang in langs:
        e=published(concept,lang)
        if not e:
            matches=[e for e in entries if e['conceptId']==concept and e['language']==lang and e['entryId'].startswith('core.')]
            assert len(matches)==1,(concept,lang)
            e=matches[0]
        mark(e,'noun')
# Remove answer leakage and improve the lexical match in existing pilot clues.
fixes={
 'core.sheep.zh-Hans':('绵羊','mián yáng','毛可以用来制作毛衣、会咩咩叫的动物。'),
 'core.tree.zh-Hans':(None,None,'有木质主干和分枝的植物。'),
 'core.flower.zh-Hans':(None,None,'植物上常有鲜艳颜色、能吸引蜜蜂的部分。'),
 'core.flower.ko':(None,None,'벌과 나비를 끌어들이는 식물의 알록달록한 부분이에요.'),
 'core.flower.de':(None,None,'Eine Pflanze mit oft bunten Blüten.'),
}
for e in entries:
    if e['entryId'] in fixes:
        answer,reading,hint=fixes[e['entryId']]
        e['hint']=hint
        if answer:e.update(displayWord=answer,acceptedAnswers=[answer],reading=reading,answerUnits=list(answer))

# These lexical forms are predicates/verb phrases in the target language, even
# where the Swedish counterpart is an adjective. They remain in Feelings too.
verb_feelings={
 'zh-Hans':{'ANGRY','SCARED','EXCITED','JEALOUS','GRATEFUL','NOSTALGIC','INSPIRED'},
 'ja':{'ANGRY','TIRED','HUNGRY','THIRSTY','EXCITED','NERVOUS','SURPRISED','FRUSTRATED','INSPIRED'},
 'ko':{'ANGRY','EXCITED','NERVOUS','SURPRISED','INSPIRED'},
}
for filename,category,part in [('shared-verbs.psv','legacy-48616e646c696e676172','verb'),('shared-feelings.psv','legacy-4bc3a46e736c6f72','adjective')]:
    for line in (root/'content/source'/filename).read_text().splitlines():
        if not line or line.startswith('#'):continue
        values=line.split('|');assert len(values)==14,line
        sv,en,sr,de,es,zh,pinyin,ja,ko,*hints=values
        concept='shared.'+('action.' if part=='verb' else 'feeling.')+en.lower()
        originals=[find_word(l,w,category) for l,w in zip(langs[:3],[sv,en,sr])]
        for e in originals:e['conceptId']=concept;mark(e,part)
        # Serbian reflexive verbs need the particle in their dictionary forms.
        # Match the old spelling first, and retain its ID.
        if sr in ['СМЕЈАТИ','ПЕЊАТИ']:
            originals[2]['displayWord']=sr+' СЕ';originals[2]['acceptedAnswers']=[sr+' СЕ']
        for lang,word,hint in zip(newlangs,[de,es,zh,ja,ko],hints):
            answer=word.replace('ß','ẞ').upper() if lang in ['de','es'] else word
            e=next((e for e in entries if e['entryId']==concept+'.'+lang),None)
            if e is None:
                e={'entryId':concept+'.'+lang};entries.append(e)
            e.update(conceptId=concept,language=lang,categoryIds=[category],displayWord=word,acceptedAnswers=[answer],hint=hint,
                difficulty=originals[0]['difficulty'],exerciseType={'ja':'kana-reading','ko':'hangul-vocabulary','zh-Hans':'character-vocabulary'}.get(lang,'vocabulary'),
                inputAlphabetId=lang,source='content/source/'+filename)
            targetpart='verb' if en in verb_feelings.get(lang,set()) else part
            mark(e,targetpart)
            if lang in ['ja','ko','zh-Hans']:
                e.update(reading=pinyin if lang=='zh-Hans' else word,answerUnits=list(answer),
                    pronunciationSystem={'ja':'kana','ko':'hangul','zh-Hans':'pinyin'}[lang],
                    inputMode={'ja':'kana','ko':'hangul','zh-Hans':'hanzi-tiles'}[lang])
published('core.moon','ko')['vagueHint']='하늘에서 날마다 모양이 바뀌어 보이는 것이에요.'
# Fix the category-based old classification of an extra noun in the feelings list.
for e in entries:
    if e['entryId'] in ['legacy.en.0615','legacy.sr.0613']:mark(e,'noun')
# Connect existing hard starter words to actual source meanings, not their index.
for concept,words,category in [
 ('shared-game.strawberry',['JORDGUBBE','STRAWBERRY','ЈАГОДА'],'food'),
 ('shared-game.umbrella',['PARAPLY','UMBRELLA','КИШОБРАН'],'legacy-53616b6572'),
 ('shared-game.bicycle',['CYKEL','BIKE','БИЦИКЛ'],'legacy-53616b6572'),
]:
    for lang,word in zip(langs[:3],words):
        source_id={'shared-game.strawberry':'0126','shared-game.umbrella':'0212','shared-game.bicycle':'0193'}[concept]
        e=next(e for e in entries if e['entryId']==f'legacy.{lang}.{source_id}')
        assert e['acceptedAnswers'][0]==word,(lang,word,e['acceptedAnswers'])
        e['conceptId']=concept;mark(e,'noun')
for lang,text in [('sv','Det väntade jag mig inte!'),('en','I did not expect that!'),('sr','То нисам очекивао!')]:
    published('shared.feeling.surprised',lang)['vagueHint']=text
# All linked concepts now resolve hints via equivalentEntry. Remove old copied
# overrides only for these concepts so changed native clues cannot become stale.
linked={e['conceptId'] for e in entries if e['entryId'].startswith('shared.action.') or e['entryId'].startswith('shared.feeling.')}|set(core_ids)|{'shared-game.strawberry','shared-game.umbrella','shared-game.bicycle'}
for e in entries:
    if e['conceptId'] in linked and e['reviewStatus']=='published':
        e.pop('hintTranslations',None)
        # A real indirect clue is optional; never generate fake grammatical hints.
        if e['language'] in newlangs and not e.get('vagueHint'):e.pop('vagueHint',None)
for concept in linked:
    assert all(published(concept,l) for l in langs),concept
for line in (root/'content/source/indirect-hints.psv').read_text().splitlines():
    if not line or line.startswith('#'):continue
    concept,*hints=line.split('|');assert len(hints)==5
    for lang,hint in zip(newlangs,hints):
        e=published(concept,lang);assert e,(concept,lang)
        e['vagueHint']=hint
for line in (root/'content/source/category-labels.psv').read_text().splitlines():
    if not line or line.startswith('#'):continue
    key,*labels=line.split('|');assert len(labels)==5
    category=next(c for c in bank['categories'] if c.get('filterKey')==key)
    category['labels'].update(dict(zip(newlangs,labels)))
bank['revision']=bank.get('revision',0)+1
path.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
print(f'{len(linked)} shared concepts, {len(linked)*8} linked entries')
