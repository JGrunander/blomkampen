"""French coverage of legacy meanings, with word-guarded explicit source links.
Never aligns lists by position. Source-language exercise types are not inherited:
French spelling/grammar practice lives in language-practice.json instead.
"""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
P=ROOT/'src/content/catalog.json'
bank=json.loads(P.read_text());before=json.dumps(bank,ensure_ascii=False,sort_keys=True)
byid={e['entryId']:e for e in bank['entries']}
lexical='french-expressions'
labels=['Ord och uttryck','Words and expressions','Речи и изрази','Wörter und Ausdrücke','Palabras y expresiones','词语与表达','単語と表現','단어와 표현','Mots et expressions']
if not any(c['id']==lexical for c in bank['categories']):bank['categories'].append({'id':lexical,'filterKey':lexical,'labels':dict(zip(['sv','en','sr','de','es','zh-Hans','ja','ko','fr'],labels))})
special={'Särskrivningar','OpenCompounds','HyphenatedCompounds','ClosedCompounds'}
cats={c['id']:c for c in bank['categories']}
manifest=[];unmatched=[]
overrides=json.loads((ROOT/'content/source/french-support-overrides.json').read_text())
for line in (ROOT/'content/source/french-extra-support.psv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 key,language,hint,vague=line.split('|')
 overrides.setdefault('extension.fr.'+key,{})[language]={'hint':hint,'vagueHint':vague}
for line in (ROOT/'content/source/french-legacy.psv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 suffix,expected,word,kind,hint,vague,english=line.split('|')
 eid='legacy.'+(suffix if '.' in suffix else 'sv.'+suffix)
 source=byid[eid];assert source['displayWord']==expected,(eid,expected,source['displayWord'])
 assert source['reviewStatus']=='published' and source['exerciseType']=='vocabulary',eid
 fid='extension.fr.'+eid.removeprefix('legacy.')
 if fid=='extension.fr.en.0294':
  assert byid['extension.fr.sv.0295']['conceptId']==source['conceptId']
  manifest.append({'sourceEntryId':eid,'sourceWord':expected,'frenchEntryId':'extension.fr.sv.0295','englishPeerIds':[]})
  continue
 original_cat=source['categoryIds'][0]
 category=lexical if cats[original_cat].get('filterKey') in special else original_cat
 part={'a':'adjective','p':'proper-noun','adv':'adverb','prep':'preposition'}.get(kind,'noun')
 # Each old source remains its own explicit concept; no fabricated equivalence
 # to unsupported languages and no mutation of existing source answers.
 e={'entryId':fid,'conceptId':source['conceptId'],'language':'fr','categoryIds':[category],
 'displayWord':word,'acceptedAnswers':[word.replace('’',"'").upper()],
 'hint':hint,'vagueHint':vague,'difficulty':source['difficulty'],
 'exerciseType':'vocabulary','inputAlphabetId':'fr','partOfSpeech':part,
 'partOfSpeechReviewed':True,'reviewStatus':'published','source':'content/source/french-legacy.psv',
 'reviewNote':'Explicit word-guarded meaning adaptation into French; native direct/indirect clues. AI reviewed, not externally certified. French grammar is trained independently.'}
 if part=='noun':e.update(grammaticalGender='feminine' if kind.startswith('f') else 'masculine',grammaticalNumber='plural' if kind.endswith('p') else 'singular')
 for k in ['geoEntityId','requiredMediaId']:
  if k in source:e[k]=source[k]
 e['hintTranslations']={source['language']:{'hint':source['hint'],'vagueHint':source.get('vagueHint',source['hint'])}}
 # Only an explicitly listed, reviewed word within the same subject may supply
 # an English clue. No numeric-ID or neighbouring-row matching.
 peers=[]
 if english:
  peers=[p for p in bank['entries'] if p['language']=='en' and p['reviewStatus']=='published' and p['categoryIds']==source['categoryIds'] and p['displayWord']==english]
  if not peers:unmatched.append((eid,english))
  else:
   e['hintTranslations']['en']={'hint':peers[0]['hint'],'vagueHint':peers[0].get('vagueHint',peers[0]['hint'])}
 e['hintTranslations'].update(overrides.get(fid,{}))
 e['translationEntryIds']={source['language']:source['entryId']}
 if peers:e['translationEntryIds']['en']=sorted(peers,key=lambda p:p['entryId'])[0]['entryId']
 # Reverse hints are explicit, so unchanged legacy IDs do not become guessed
 # translation groups. Same-language clues retain priority in exerciseHint.
 for p in [source,*peers]:
  p.setdefault('hintTranslations',{})['fr']={'hint':hint,'vagueHint':vague}
  p.setdefault('translationEntryIds',{})['fr']=fid
  for language,clue in e['hintTranslations'].items():
   if language!=p['language']:p.setdefault('hintTranslations',{}).setdefault(language,clue)
  for language,target in e['translationEntryIds'].items():
   if language!=p['language']:p.setdefault('translationEntryIds',{}).setdefault(language,target)
 if fid in byid:byid[fid].clear();byid[fid].update(e)
 else:bank['entries'].append(e);byid[fid]=e
 manifest.append({'sourceEntryId':eid,'sourceWord':expected,'frenchEntryId':fid,'englishPeerIds':[p['entryId'] for p in peers]})
assert not unmatched,unmatched
assert len({m['sourceEntryId'] for m in manifest})==len(manifest)
if json.dumps(bank,ensure_ascii=False,sort_keys=True)!=before:
 bank['revision']=bank.get('revision',0)+1;P.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
(ROOT/'content/source/french-coverage.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(f'French legacy extension: {len(manifest)} explicitly checked meanings, native clues and source-language support.')
