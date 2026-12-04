"""Add French by explicit concept, with its own lexical class and grammatical metadata.
This covers the shared vocabulary; unfinished legacy topics remain visible in the audit.
"""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
PATH=ROOT/'src/content/catalog.json'
bank=json.loads(PATH.read_text());before=json.dumps(bank,ensure_ascii=False,sort_keys=True)
bank['languageVariants']['fr']={'locale':'fr-FR','name':'Français','alphabet':'ABCDEFGHIJKLMNOPQRSTUVWXYZÀÂÆÇÉÈÊËÎÏÔŒÙÛÜŸ','script':'Latin'}
labels=json.loads((ROOT/'content/source/french-categories.json').read_text())
for c in bank['categories']:c['labels']['fr']=labels[c.get('filterKey',c['id'])]
source={e['conceptId']:e for e in bank['entries'] if e['reviewStatus']=='published' and e['language']=='de' and not e['entryId'].startswith('practice.')}
prefix='';seen=set()
common={'médecin','pilote','dentiste','vétérinaire','astronaute','archéologue','journaliste','architecte','diplomate','photographe'}
for line in (ROOT/'content/source/french-vocabulary.psv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 if line.startswith('['):prefix=line[1:-1];continue
 key,word,kind,hint,vague=line.split('|');concept=prefix+key
 assert concept in source and concept not in seen,concept;seen.add(concept)
 original=source[concept];eid=concept+'.fr'
 matches=[e for e in bank['entries'] if e['language']=='fr' and e['conceptId']==concept]
 assert len(matches)<=1,concept
 if matches:e=matches[0]
 else:e={'entryId':eid};bank['entries'].append(e)
 part='verb' if kind=='v' else 'adjective' if kind=='a' else 'noun'
 e.update(conceptId=concept,language='fr',categoryIds=original['categoryIds'][:],displayWord=word,
  acceptedAnswers=[word.replace('’',"'").upper()],hint=hint,vagueHint=vague,difficulty=original['difficulty'],
  exerciseType='vocabulary',inputAlphabetId='fr',partOfSpeech=part,partOfSpeechReviewed=True,reviewStatus='published',
  source='content/source/french-vocabulary.psv',reviewNote='French wording, clues and lexical class reviewed by AI. Shared concept coverage is not full legacy-topic completion or external expert certification.')
 if part=='noun':e.update(grammaticalGender='common' if word in common else 'feminine' if kind.startswith('f') else 'masculine',grammaticalNumber='plural' if kind.endswith('p') else 'singular')
 else:e.pop('grammaticalGender',None);e.pop('grammaticalNumber',None)
assert seen==set(source),f'Missing French concepts: {set(source)-seen}'
if json.dumps(bank,ensure_ascii=False,sort_keys=True)!=before:
 bank['revision']=bank.get('revision',0)+1;PATH.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
print(f'French: {len(seen)} shared vocabulary concepts with direct and indirect clues.')
