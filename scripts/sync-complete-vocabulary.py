"""Reapply the guarded completion after the historical content importers."""
import json,subprocess,sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent
for script in ['prepare-next-geography.py','sync-next-topics.py','sync-legacy-topic-variants.py','sync-swedish-sign-support.py','sync-legacy-tense-support.py']:
 subprocess.run([sys.executable,str(R/'scripts'/script)],check=True,cwd=R)
b=json.load(open(R/'src/content/catalog.json'));by={e['entryId']:e for e in b['entries']}
# Keep historical French guard manifests consistent with explicit corrections.
p=R/'content/source/french-coverage.json';a=json.loads(p.read_text())
for item in a:item['sourceWord']=by[item['sourceEntryId']]['displayWord']
p.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n')
p=R/'content/source/french-legacy.psv';lines=p.read_text().splitlines()
for i,line in enumerate(lines):
 if not line or line.startswith('#'):continue
 row=line.split('|');eid='legacy.'+(row[0] if '.' in row[0] else 'sv.'+row[0]);source=by[eid];row[1]=source['displayWord']
 frid='extension.fr.'+eid.removeprefix('legacy.')
 if frid in by:
  fr=by[frid];row[2]=fr['displayWord'];row[4]=fr['hint'];row[5]=fr['vagueHint']
 if (english:=source.get('translationEntryIds',{}).get('en')):row[6]=by[english]['displayWord']
 lines[i]='|'.join(row)
p.write_text('\n'.join(lines)+'\n')
for script in ['audit-language-sync.py','vocabulary-coverage.py']:
 subprocess.run([sys.executable,str(R/'scripts'/script)],check=True,cwd=R)
subprocess.run(['node','scripts/build-content.cjs'],check=True,cwd=R)
