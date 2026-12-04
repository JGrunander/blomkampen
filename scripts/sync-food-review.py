"""Five further food concepts with explicit guards for corrected legacy meanings."""
import json
import subprocess
import sys
from pathlib import Path
root=Path(__file__).resolve().parent.parent
p=root/'src/content/catalog.json'
b=json.loads(p.read_text()); before=json.dumps(b,ensure_ascii=False,sort_keys=True)
byid={e['entryId']:e for e in b['entries']}
# General mushroom and blueberry labels were too broad for the reviewed meanings.
# Serbian's old word meant a frankfurter rather than sausages in general.
renames={'legacy.en.0133':('MUSHROOM','BUTTON MUSHROOM'),
         'legacy.sr.0133':('ПЕЧУРКА','ШАМПИЊОН'),
         'legacy.en.0128':('BLUEBERRY','BILBERRY'),
         'legacy.sr.0091':('ВИРШЛА','КОБАСИЦА')}
for eid,(old,new) in renames.items():
    e=byid[eid]; assert e['displayWord'] in (old,new),(eid,e['displayWord'])
    e['displayWord']=new;e['acceptedAnswers']=[new]
clues={
 '0091': ['Kryddad färs som fyllts i ett avlångt skinn.','Seasoned minced meat packed into a long casing.','Зачињено млевено месо напуњено у издужени омотач.'],
 '0128': ['Litet mörkblått skogsbär vars mörka fruktkött kan färga tungan och fingrarna.','A small dark-blue European woodland berry whose dark flesh can stain your tongue and fingers.','Мала тамноплава шумска бобица чије тамно месо може обојити језик и прсте.'],
 '0129': ['Stor frukt med grönt skal och mycket saftigt, oftast rött fruktkött.','A large fruit with a green rind and very juicy, usually red flesh.','Велико воће са зеленом кором и веома сочним, најчешће црвеним месом.'],
 '0133': ['Vanlig odlad matsvamp med rundad vit eller brun hatt.','A commonly cultivated edible fungus with a rounded white or brown cap.','Често гајена јестива гљива са заобљеним белим или смеђим шеширом.'],
 '0134': ['Små röda syrliga skogsbär på låga vintergröna ris, ofta kokta till sylt.','Small tart red woodland berries on low evergreen shrubs, often made into jam.','Мале киселкасте црвене шумске бобице на ниском зимзеленом жбуњу, често куване у џем.'],
}
for suffix,hints in clues.items():
    for lang,hint in zip(['sv','en','sr'],hints):byid[f'legacy.{lang}.{suffix}']['hint']=hint
# Update guards as part of the same review; never blindly substitute all words.
gp=root/'content/source/grammar-classification.json'; grammar=json.loads(gp.read_text())
rows=grammar if isinstance(grammar,list) else grammar.get('entries',[])
for row in rows:
    if row.get('entryId') in renames:row['expectedWord']=renames[row['entryId']][1]
gp.write_text(json.dumps(grammar,ensure_ascii=False,indent=2)+'\n')
fp=root/'content/source/french-legacy.psv'; lines=fp.read_text().splitlines()
for i,line in enumerate(lines):
    r=line.split('|')
    if r[0] in ['0128','0133']:r[6]={'0128':'BILBERRY','0133':'BUTTON MUSHROOM'}[r[0]];lines[i]='|'.join(r)
fp.write_text('\n'.join(lines)+'\n')
if json.dumps(b,ensure_ascii=False,sort_keys=True)!=before:
    b['revision']+=1;p.write_text(json.dumps(b,ensure_ascii=False,indent=2)+'\n')
# Feed the reviewed explicit words into the existing reciprocal nine-language sync.
source=root/'content/source/shared-food-next.psv'
lines=source.read_text().splitlines()
for line in (root/'content/source/shared-food-review.psv').read_text().splitlines():
    if line and not line.startswith('#') and line not in lines:lines.append(line)
source.write_text('\n'.join(lines)+'\n')
subprocess.run([sys.executable,str(root/'scripts/sync-food-next.py')],check=True)
subprocess.run([sys.executable,str(root/'scripts/repair-food-variants.py')],check=True)
