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
themes={'Djur','Färger','Mat','Natur','Saker','Kroppen','Skola','Familj','Högtider','Handlingar','Sport','Kläder','Yrken','Känslor','Hemma'}
topicids={c['id'] for c in b['categories'] if c.get('filterKey') in themes}
issues=[]
for e in published:
 if not topicids.intersection(e['categoryIds']):continue
 reasons=[]
 peers=by[e['conceptId']]
 if e['conceptId'] not in shared:reasons.append('missing-or-ambiguous-language-mapping')
 elif any(set(peers[l][0]['categoryIds'])!=set(e['categoryIds']) for l in langs):reasons.append('category-mismatch')
 if not e.get('partOfSpeech') or not e.get('partOfSpeechReviewed'):reasons.append('word-class-needs-explicit-review')
 if not e.get('hint','').strip() or not e.get('vagueHint','').strip():reasons.append('missing-hint')
 if reasons:issues.append({'entryId':e['entryId'],'language':e['language'],'word':e['displayWord'],'reasons':reasons})
summary={
 'revision':b.get('revision'), 'sharedConcepts':len(shared),'publishedEntries':len(published),
 'draftOrReviewedEntries':len(b['entries'])-len(published),
 'missingExplicitPartOfSpeech':sum(not e.get('partOfSpeech') for e in published),
 'topicEntriesNeedingWork':len(issues),
 'readyForNewLanguages':not issues,
 'perLanguage':{l:{'published':sum(e['language']==l for e in published),'missingExplicitPartOfSpeech':sum(e['language']==l and not e.get('partOfSpeech') for e in published)} for l in langs},
 'queue':issues,
}
(ROOT/'docs/LANGUAGE-SYNC-AUDIT.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in summary.items() if k!='queue'},ensure_ascii=False,indent=2))
if '--require-ready' in sys.argv and issues:sys.exit(1)
