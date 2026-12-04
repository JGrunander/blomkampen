"""Write an honest per-category inventory; equal counts do not prove equivalence."""
import json
from pathlib import Path
from collections import defaultdict
root=Path(__file__).resolve().parent.parent
bank=json.loads((root/'src/content/catalog.json').read_text())
langs=list(bank['languageVariants'])
entries=[e for e in bank['entries'] if e['reviewStatus']=='published']
by_concept=defaultdict(dict)
for e in entries:
    by_concept[e['conceptId']].setdefault(e['language'],[]).append(e)
shared={k for k,v in by_concept.items() if all(len(v.get(l,[]))==1 for l in langs)}
lines=['# Ordsynkning – aktuell täckning','',
'Automatiskt inventerad ur katalogen. Antal ord är inte ett intyg om språklig korrekthet.',
'Gemensamt betyder exakt en publicerad post per språk för samma begrepp. Saknade översättningar syns som luckor; de ersätts inte med svenska kopior.','',
'| Kategori | '+' | '.join(langs)+' | Gemensamma begrepp |',
'|---|'+'---:|'*(len(langs)+1)]
for c in bank['categories']:
    selected=[e for e in entries if c['id'] in e['categoryIds']]
    counts=[sum(e['language']==l for e in selected) for l in langs]
    common={e['conceptId'] for e in selected if e['conceptId'] in shared and all(c['id'] in by_concept[e['conceptId']][l][0]['categoryIds'] for l in langs)}
    lines.append('| '+c.get('filterKey',c['id'])+' | '+' | '.join(map(str,counts))+' | '+str(len(common))+' |')
lines+=['',f'Totalt: {len(shared)} gemensamma begrepp; {len(entries)} publicerade poster.',
'', '## Fortsatt arbete', '',
'- Publicerade ämnesord, geografi, kultur och uttryck har inventerats över hela unionen av språk. Se LANGUAGE-SYNC-AUDIT.json för kvarvarande luckor.',
'- Den äldre jordlevande MASK/WORM-posten har preciserats till DAGGMASK/EARTHWORM. Djur har nu 63 gemensamma begrepp.',
'- Nya djur- och kroppsposter har direkta och indirekta ledtrådar. Indirekta ledtrådar är avsiktligt bredare och delar ibland betydelsegrupp.',
'- Engelska och serbiska extraord ingår. Granskade legacyvarianter behåller sina övningar med åtta översatta stödledtrådar; de räknas separat från de unika gemensamma begreppen.',
'- Ordklasser, tempus, sammansättningar och teckenspråk kräver språkegna regler. Se SPRAKMODELL-2026-10-25.md.',
'- Likadant stavade ord kan vara olika begrepp: japanska あし för fot respektive ben har separata ledtrådar.',
'- Publicerade poster har explicit ordklass. Filter och ledtrådskort härleder inte ordklass från ämnet; tempus och sammansättningar har separata träningsmål.',
'- Svenska teckenbilder och svenska svar behålls oavsett gränssnittsspråk. Stödtexten är lokaliserad; bilden byts aldrig till ett annat lands teckenspråk.',
'- Utkast publiceras inte automatiskt av synken. Full täckning är inte ett intyg om extern språkgranskning.']
(root/'docs').mkdir(exist_ok=True)
(root/'docs/ORDSYNKNING-TACKNING.md').write_text('\n'.join(lines)+'\n')
print('\n'.join(lines))

