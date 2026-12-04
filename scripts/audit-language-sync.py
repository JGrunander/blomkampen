"""Inventory of current coverage, not a claim of linguistic correctness.
--require-ready fails while ordinary topics have unresolved mappings/metadata.
A passing machine gate does not replace the human-readable release checklist.
"""
import json,sys
from pathlib import Path
from collections import defaultdict
ROOT=Path(__file__).resolve().parent.parent
b=json.loads((ROOT/'src/content/catalog.json').read_text())
langs=list(b['languageVariants']);published=[e for e in b['entries'] if e['reviewStatus']=='published']
by=defaultdict(lambda:defaultdict(list))
for e in published:by[e['conceptId']][e['language']].append(e)
shared={c for c,v in by.items() if all(len(v[l])==1 for l in langs)}
themes={'Djur','Färger','Mat','Natur','Saker','Kroppen','Skola','Familj','Högtider','Handlingar','Sport','Kläder','Yrken','Känslor','Hemma','Skandinavien','Europa','Asien','Afrika','Nordamerika','Sydamerika','Oceanien','Babblarna','HarryPotter','Frost','Barnvisor','french-expressions'}
topicids={c['id'] for c in b['categories'] if c.get('filterKey') in themes}
issues=[]
supported_variants=[]
byid={e['entryId']:e for e in published}
for e in published:
 if not topicids.intersection(e['categoryIds']):continue
 reasons=[]
 peers=by[e['conceptId']]
 source=byid.get(e.get('supportCluesFromEntryId'))
 variant_ok=bool(source and source['language']==e['language'] and source['conceptId'] in shared and all(e.get('hintTranslations',{}).get(l)=={'hint':by[source['conceptId']][l][0]['hint'],'vagueHint':by[source['conceptId']][l][0]['vagueHint']} for l in langs if l!=e['language']))
 if variant_ok:supported_variants.append(e['entryId'])
 if e['conceptId'] not in shared and not variant_ok:reasons.append('missing-or-ambiguous-language-mapping')
 elif e['conceptId'] in shared and any(set(peers[l][0]['categoryIds'])!=set(e['categoryIds']) for l in langs):reasons.append('category-mismatch')
 if not e.get('partOfSpeech') or not e.get('partOfSpeechReviewed'):reasons.append('word-class-needs-explicit-review')
 if not e.get('hint','').strip() or not e.get('vagueHint','').strip():reasons.append('missing-hint')
 if reasons:issues.append({'entryId':e['entryId'],'language':e['language'],'word':e['displayWord'],'reasons':reasons})
vocabulary_types={'vocabulary','character-vocabulary','kana-reading','hangul-vocabulary','country-map'}
def same_exercise(a,c):
 if a.get('exerciseKey') or c.get('exerciseKey'):return bool(a.get('exerciseKey')) and a.get('exerciseKey')==c.get('exerciseKey')
 return a['exerciseType'] in vocabulary_types and c['exerciseType'] in vocabulary_types
missing_support=[]
for e in published:
 for l in langs:
  if l==e['language'] or e.get('hintTranslations',{}).get(l):continue
  candidates=[t for t in by[e['conceptId']][l] if same_exercise(e,t)]
  same_level=[t for t in candidates if t['difficulty']==e['difficulty']]
  if len(same_level)!=1 and len(candidates)!=1:missing_support.append({'entryId':e['entryId'],'hintLanguage':l})
sign_concepts={c for c in shared if any(e['exerciseType'] in ['swedish-sign','swedish-fingerspelling'] for rows in by[c].values() for e in rows)}
summary={
 'revision':b.get('revision'), 'sharedConcepts':len(shared),'publishedEntries':len(published),
 'draftOrReviewedEntries':len(b['entries'])-len(published),
 'missingExplicitPartOfSpeech':sum(not e.get('partOfSpeech') for e in published),
 'topicEntriesNeedingWork':len(issues),
 'topicVariantsWithCompleteSupport':len(supported_variants),
 'sharedVocabularyConcepts':len(shared-sign_concepts),
 'sharedSignExercises':len(sign_concepts),
 'reviewedLegacyVariants':sum(bool(e.get('supportCluesFromEntryId')) for e in published),
 'nativeGrammarEntries':sum(e['exerciseType']=='grammar-completion' or 'tense' in e.get('learningGoals',[]) for e in published),
 'publishedSupportLookups':len(published)*len(langs),
 'publishedEntriesMissingSupport':len({x['entryId'] for x in missing_support}),
 'missingSupport':missing_support,
 'scope':'Published topic vocabulary, geography, culture and lexical expressions; native grammar exercises and Swedish sign training are inventoried separately.',
 'readyForNewLanguages':not issues and not missing_support,
 'perLanguage':{l:{'published':sum(e['language']==l for e in published),'missingExplicitPartOfSpeech':sum(e['language']==l and not e.get('partOfSpeech') for e in published)} for l in langs},
 'queue':issues,
}
(ROOT/'docs/LANGUAGE-SYNC-AUDIT.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in summary.items() if k!='queue'},ensure_ascii=False,indent=2))
if '--require-ready' in sys.argv and issues:sys.exit(1)

