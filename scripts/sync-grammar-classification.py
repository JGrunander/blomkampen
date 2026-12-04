"""Apply an explicit lexical review. Training goals are separate from word class.
Word guards require another review if an answer changes. No category inference.
"""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
PATH=ROOT/'src/content/catalog.json'
bank=json.loads(PATH.read_text());before=json.dumps(bank,ensure_ascii=False,sort_keys=True)
by={e['entryId']:e for e in bank['entries']}
rows=json.loads((ROOT/'content/source/grammar-classification.json').read_text())
for row in rows:
    e=by[row['entryId']]
    assert e['displayWord']==row['expectedWord'],f"Changed word requires review: {e['entryId']}"
    e.update(partOfSpeech=row['partOfSpeech'],learningGoals=row['learningGoals'],partOfSpeechReviewed=True)
if json.dumps(bank,ensure_ascii=False,sort_keys=True)!=before:
    bank['revision']=bank.get('revision',0)+1
    PATH.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
print(f'{len(rows)} explicit classifications; tense and compound practice preserved separately.')
