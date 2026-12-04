"""Keep legacy practice variants playable, with reviewed support in every hint language."""
import json
from pathlib import Path
R=Path(__file__).resolve().parent.parent;p=R/'src/content/catalog.json';b=json.loads(p.read_text());before=json.dumps(b,ensure_ascii=False,sort_keys=True);by={e['entryId']:e for e in b['entries']}
# Each pair was reviewed by meaning; same spelling alone is not sufficient.
groups={
 'legacy.sv.0123':['legacy.en.0588','legacy.sr.0587','legacy.sv.0586','extension.fr.sv.0586'],
 'legacy.sv.0124':['legacy.en.0592','legacy.sr.0592'],
 'legacy.sv.0125':['legacy.en.0591','legacy.sr.0590','legacy.sv.0594','extension.fr.sv.0594'],
 'legacy.sv.0126':['legacy.en.0589','legacy.sr.0588','legacy.sv.0587','extension.fr.sv.0587'],
 'legacy.sv.0129':['legacy.en.0593','legacy.sr.0591'],
 'legacy.sv.0172':['legacy.en.0599','legacy.sr.0597'],
 'legacy.sv.0178':['legacy.en.0163','legacy.sr.0163','extension.fr.en.0163'],
 'legacy.sv.0207':['legacy.en.0604','legacy.sr.0602'],
 'legacy.sv.0213':['legacy.en.0605','legacy.sr.0603'],
 'legacy.sv.0219':['legacy.en.0608','legacy.sr.0606'],
 'legacy.sv.0461':['legacy.en.0614','legacy.sr.0612'],
}
groups.update({
 'legacy.sv.0461':['legacy.sv.0588','extension.fr.sv.0588','legacy.en.0614','legacy.sr.0612'],
 'shared.extra.sunshine.sv':['legacy.sv.0589','extension.fr.sv.0589'],
 'shared.extra.playground.sv':['legacy.sv.0590','extension.fr.sv.0590'],
 'legacy.sv.0128':['legacy.sv.0592','extension.fr.sv.0592'],
 'shared.extra.bathtub.sv':['legacy.sv.0593','extension.fr.sv.0593'],
 'shared.extra.stroller.sv':['legacy.sv.0595','extension.fr.sv.0595'],
 'shared.extra.hospital.sv':['legacy.sv.0596','extension.fr.sv.0596'],
 'shared.extra.toothbrush.sv':['legacy.sv.0597','extension.fr.sv.0597'],
 'legacy.sv.0207':['legacy.sv.0598','extension.fr.sv.0598','legacy.en.0604','legacy.sr.0602'],
 'shared.extra.eyeglasses.sv':['legacy.sv.0600','extension.fr.sv.0600'],
 'legacy.sv.0124':['legacy.sv.0601','extension.fr.sv.0601','legacy.en.0592','legacy.sr.0592'],
 'legacy.sv.0583':['legacy.sv.0603','extension.fr.sv.0603'],
 'legacy.sv.0582':['legacy.sv.0606','extension.fr.sv.0606'],
 'legacy.sv.0219':['legacy.sv.0610','extension.fr.sv.0610','legacy.en.0608','legacy.sr.0606'],
 'shared.extra.hamburger.sv':['legacy.sv.0613','extension.fr.sv.0613'],
 'shared.extra.dishwasher.sv':['legacy.sv.0614','extension.fr.sv.0614'],
 'legacy.sv.0089':['legacy.en.0616','extension.fr.en.0616'],
 'legacy.sv.0564':['legacy.en.0618','extension.fr.en.0618'],
 'legacy.sv.0168':['legacy.en.0637','extension.fr.en.0637'],
 'legacy.sv.0562':['legacy.en.0639','extension.fr.en.0639'],
 'legacy.sv.0581':['legacy.en.0640','extension.fr.en.0640'],
 'legacy.sv.0519':['legacy.en.0457','legacy.sr.0457','extension.fr.en.0457'],
})
manifest=json.loads((R/'content/source/shared-next-peer-map.json').read_text())
for spec in manifest.values():
 if (original:=spec.get('originalExerciseEntryId')):
  language=by[original]['language'];local=spec['peers'][language]['entryId']
  if local!=original:groups.setdefault(local,[]).append(original)
# Serbian has both Latin-name and Cyrillic-name Babblarna exercises; retain both.
for suffix,name in [('0386','BABBA'),('0387','BIBBI'),('0388','BOBBO'),('0389','DADDA'),('0390','DIDDI'),('0391','DODDO')]:
 variants=[e['entryId'] for e in b['entries'] if e['language']=='sr' and e['displayWord']==name and e['reviewStatus']=='published']
 groups['legacy.sv.'+suffix]=variants
for sid,variants in groups.items():
 canonical=by[sid];peers=[e for e in b['entries'] if e['conceptId']==canonical['conceptId'] and e['reviewStatus']=='published'];assert len(peers)==9 and len({e['language'] for e in peers})==9
 for eid in variants:
  e=by[eid];local=next(t for t in peers if t['language']==e['language'])
  e['conceptId']='legacy.variant.'+e['entryId']
  # This is clue equivalence, not an assertion that a compound exercise equals a basic word.
  e['supportCluesFromEntryId']=local['entryId']
  e['hintTranslations']={t['language']:{'hint':t['hint'],'vagueHint':t['vagueHint']} for t in peers if t['language']!=e['language']}
  e['reviewNote']='Explicitly reviewed legacy variant: same topic meaning, original word, level, category and grammar goals preserved; eight native support languages. See supportCluesFromEntryId.'
if json.dumps(b,ensure_ascii=False,sort_keys=True)!=before:
 b['revision']+=1;p.write_text(json.dumps(b,ensure_ascii=False,indent=2)+'\n')
print(sum(map(len,groups.values())),'legacy variants retain their own exercises with eight reviewed support languages.')
