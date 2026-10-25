"""Idempotent subject import with explicit word+category matches, never row offsets.
Existing IDs are preserved. Grammar is assigned to each lexical entry, never to
an entire thematic category. Ambiguous meanings must be resolved in source.
"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
PATH = ROOT / 'src/content/catalog.json'
LANGS = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko']
SOURCES = [('shared-animals.psv', 'animals'), ('shared-body.psv', 'legacy-4b726f7070656e')]
NOTE = 'Explicit subject vocabulary mapping, AI linguistic review 2026-10-25; not external expert certification.'

def sync(bank):
    entries = bank['entries']
    linked = []
    for filename, category in SOURCES:
        for number, line in enumerate((ROOT/'content/source'/filename).read_text().splitlines(), 1):
            if not line or line.startswith('#'): continue
            values = line.split('|')
            assert len(values) == 14, (filename, number, len(values))
            sv, en, sr, de, es, zh, pinyin, ja, ko, *hints = values
            concept = 'subject.' + ('animal.' if category == 'animals' else 'body.') + en.lower().replace(' ', '-')
            originals = []
            for lang, word in zip(LANGS[:3], [sv, en, sr]):
                eligible = [e for e in entries if e['language'] == lang and category in e['categoryIds'] and e['reviewStatus'] == 'published']
                matches = [e for e in eligible if e['conceptId'] == concept] or [e for e in eligible if e['acceptedAnswers'][0] == word]
                assert len(matches) == 1, (filename, lang, word, len(matches))
                e = matches[0]
                assert e['conceptId'] in [e['entryId'], concept], ('refuse to overwrite linked concept',e['entryId'])
                e.update(conceptId=concept,partOfSpeech='noun',partOfSpeechReviewed=True,reviewNote=NOTE)
                e.pop('hintTranslations',None)
                originals.append(e)
            for lang, word, hint in zip(LANGS[3:], [de, es, zh, ja, ko], hints):
                answer = word.replace('ß','ẞ').upper() if lang in ['de','es'] else word
                eid = concept + '.' + lang
                e = next((e for e in entries if e['entryId'] == eid), None)
                if e is None:
                    e = {'entryId':eid}; entries.append(e)
                e.update(conceptId=concept,language=lang,categoryIds=[category],displayWord=word,
                         acceptedAnswers=[answer],hint=hint,difficulty=originals[0]['difficulty'],
                         exerciseType={'ja':'kana-reading','ko':'hangul-vocabulary','zh-Hans':'character-vocabulary'}.get(lang,'vocabulary'),
                         inputAlphabetId=lang,source='content/source/'+filename,partOfSpeech='noun',
                         partOfSpeechReviewed=True,reviewStatus='published',reviewNote=NOTE)
                if lang in ['zh-Hans','ja','ko']:
                    e.update(reading=pinyin if lang=='zh-Hans' else word,answerUnits=list(answer),
                        pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],
                        inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
            linked.append(concept)
    # Correct actual lexical mistakes before allowing cross-language hint lookup.
    # Serbian rukа covers arm; šaka is the precise hand. Nadlaktica is upper arm.
    corrections = {
      'subject.body.hand': ('ШАКА','Део тела на крају руке са пет прстију.'),
      'subject.body.arm': ('РУКА','Део тела од рамена до шаке.'),
      'subject.body.toe': ('ПРСТ НА НОЗИ','Један од пет малих делова на крају стопала.'),
      'subject.body.wrist': ('РУЧНИ ЗГЛОБ','Спој између шаке и подлактице.'),
      'subject.animal.hippo': ('НИЛСКИ КОЊ','Крупан афрички сисар који много времена проводи у води.'),
      'subject.animal.rabbit': ('КУНИЋ','Животиња дугих ушију која се често гаји као кућни љубимац.'),
    }
    for concept,(word,hint) in corrections.items():
        e = next(e for e in entries if e['conceptId']==concept and e['language']=='sr')
        e.update(displayWord=word,acceptedAnswers=[word],hint=hint)
    # Belly is not the stomach organ: keep the shared everyday body-area meaning.
    for lang,hint in [('sv','Kroppens framsida nedanför bröstet.'),('en','The front of your body below your chest.'),('sr','Предњи део тела испод груди.')]:
        next(e for e in entries if e['conceptId']=='subject.body.tummy' and e['language']==lang)['hint']=hint
    indirect=json.loads((ROOT/'content/source/subject-indirect-hints.json').read_text())
    indirect_concepts=set()
    for section,prefix in [('animals','animal'),('body','body')]:
        for group,words in indirect[section].items():
            hints=indirect['groups'][group]
            assert len(hints)==5,group
            for word in words:
                concept='subject.'+prefix+'.'+word.lower().replace(' ','-')
                assert concept not in indirect_concepts,concept
                indirect_concepts.add(concept)
                for lang,hint in zip(LANGS[3:],hints):
                    e=next(e for e in entries if e['conceptId']==concept and e['language']==lang)
                    e['vagueHint']=hint
    assert indirect_concepts==set(linked), ('incomplete indirect hints',set(linked)-indirect_concepts)
    for concept in linked:
        for lang in LANGS:
            assert len([e for e in entries if e['conceptId']==concept and e['language']==lang and e['reviewStatus']=='published']) == 1, (concept,lang)
    return linked

if __name__ == '__main__':
    bank=json.loads(PATH.read_text()); before=json.dumps(bank,ensure_ascii=False,sort_keys=True)
    linked=sync(bank)
    if json.dumps(bank,ensure_ascii=False,sort_keys=True) != before:
        bank['revision']=bank.get('revision',0)+1
        PATH.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
    print(f'{len(linked)} subject concepts linked across eight languages')
