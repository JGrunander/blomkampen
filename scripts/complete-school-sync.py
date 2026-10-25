"""Complete reviewed school meanings without conflating legacy extra words.

Run after sync-school.py. IDs are preserved; duplicate angle-tool entries remain
as reviewed history. Maths, quantity, wax crayons and written tests each get
their own complete concept instead of being conflated with similar school words.
"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
P = ROOT / 'src/content/catalog.json'
b = json.loads(P.read_text())
before = json.dumps(b, sort_keys=True, ensure_ascii=False)
category = 'legacy-536b6f6c61'
by_id = {e['entryId']: e for e in b['entries']}
langs = list(b['languageVariants'])

# Explicit IDs, words and original hints were checked before these mappings.
# Each row: source key, concept/Swedish ID, English ID, Serbian ID, French ID,
# then native word + direct hint in the four existing languages.
rows = [
 ('VAXKRITOR','shared.school.wax-crayons.sv','legacy.en.0270','shared.school.wax-crayons.sr','shared.school.wax-crayons.fr',
  [('VAXKRITOR','Små stavar av färgat vax som används för att rita.'),('CRAYONS','Small sticks of colored wax used for drawing.'),('ВОШТАНЕ БОЈИЦЕ','Штапићи од обојеног воска којима се црта.'),('crayons de cire','Bâtonnets de cire colorée utilisés pour dessiner.')]),
 ('MATEMATIK','shared.school.mathematics.sv','legacy.en.0271','shared.school.mathematics.sr','extension.fr.en.0271',
  [('MATEMATIK','Skolämnet där man arbetar med tal, former och beräkningar.'),('MATH','The school subject about numbers, shapes and calculations.'),('МАТЕМАТИКА','Школски предмет о бројевима, облицима и рачунању.'),('mathématiques','Matière scolaire qui étudie les nombres, les formes et les calculs.')]),
 ('ANTAL','shared.school.number.sv','legacy.en.0277','legacy.sr.0277','extension.fr.en.0277',
  [('ANTAL','Hur många det finns av något, till exempel elever i en klass.'),('NUMBER','A quantity that tells you how many things there are.'),('БРОЈ','Количина која показује колико нечега има.'),('nombre',"Quantité qui indique combien il y a d'objets ou de personnes.")]),
 ('SKRIFTLIGT PROV','shared.school.written-test.sv','shared.school.written-test.en','legacy.sr.0291','extension.fr.sr.0291',
  [('SKRIFTLIGT PROV','En kunskapskontroll där man skriver sina svar.'),('WRITTEN TEST','A test where you write your answers.'),('ПИСМЕНИ','Школска провера знања на којој се одговори пишу.'),('contrôle écrit','Épreuve scolaire où les réponses sont données par écrit.')]),
 ('BÄNK','legacy.sv.0264','legacy.en.0264','legacy.sr.0264','extension.fr.sv.0264',
  [('BÄNK','Arbetsbordet som en elev sitter vid i klassrummet.'),('DESK','The table a pupil sits at to write and study.'),('КЛУПА','Сто за којим ученик седи и пише у учионици.'),('bureau',"Table à laquelle un élève s'assoit pour travailler.")]),
 ('TAVLA','legacy.sv.0265','legacy.en.0265','legacy.sr.0265','extension.fr.sv.0265',
  [('TAVLA','Stor mörk yta där läraren skriver med krita.'),('BLACKBOARD','A dark classroom surface used for writing with chalk.'),('ТАБЛА','Велика тамна површина на којој се у учионици пише кредом.'),('tableau noir','Grande surface sombre sur laquelle on écrit à la craie.')]),
 ('FÄRGPENNOR','legacy.sv.0270','shared.school.colored-pencils.en','legacy.sr.0270','extension.fr.sv.0270',
  [('FÄRGPENNOR','Pennor med olikfärgade stift som används för att rita.'),('COLORED PENCILS','Wooden drawing tools with cores in different colors.'),('БОЈИЦЕ','Дрвене оловке са језгрима различитих боја за цртање.'),('crayons de couleur','Crayons à mine de différentes couleurs pour dessiner.')]),
 ('RÄKNEUPPGIFT','legacy.sv.0271','shared.school.arithmetic-problem.en','legacy.sr.0271','extension.fr.sv.0271',
  [('RÄKNEUPPGIFT','En fråga där du använder tal och räknesätt för att hitta svaret.'),('MATH PROBLEM','An exercise where you calculate with numbers to find an answer.'),('РАЧУНСКИ ЗАДАТАК','Питање у коме рачунањем са бројевима треба наћи одговор.'),('problème de calcul','Exercice où des opérations sur des nombres permettent de trouver une réponse.')]),
 ('LEKTION','legacy.sv.0276','legacy.en.0276','legacy.sr.0276','extension.fr.sv.0276',
  [('LEKTION','En stund då elever får undervisning i ett ämne.'),('LESSON','A period when a teacher helps pupils learn about a subject.'),('ЧАС','Време током којег наставник учи ученике неком предмету.'),('leçon',"Moment où un enseignant fait apprendre un sujet aux élèves.")]),
 ('SIFFRA','legacy.sv.0277','shared.school.digit.en','shared.school.digit.sr','extension.fr.sv.0277',
  [('SIFFRA','Ett enda tecken, till exempel 0 eller 7, som används för att skriva tal.'),('DIGIT','A single symbol such as 0 or 7 used to write numbers.'),('ЦИФРА','Један знак, на пример 0 или 7, којим се записују бројеви.'),('chiffre','Un seul signe, comme 0 ou 7, utilisé pour écrire les nombres.')]),
 ('IDROTT','legacy.sv.0281','legacy.en.0281','legacy.sr.0281','extension.fr.sv.0281',
  [('IDROTT','Skolämnet där elever tränar rörelse och olika sporter.'),('PHYSICAL EDUCATION','The school subject where pupils practise movement and sports.'),('ФИЗИЧКО ВАСПИТАЊЕ','Школски предмет на коме ученици вежбају кретање и спортове.'),('éducation physique','Matière scolaire où les élèves pratiquent des activités physiques et sportives.')]),
 ('GLOSOR','legacy.sv.0291','shared.school.vocabulary.en','shared.school.vocabulary.sr','extension.fr.sv.0291',
  [('GLOSOR','Ord på ett språk som man övar på att förstå och stava.'),('VOCABULARY WORDS','Words in a language whose meanings and spellings you are learning.'),('НОВЕ РЕЧИ','Речи у језику чије значење и писање тек учиш.'),('mots de vocabulaire',"Mots d'une langue dont on apprend le sens et l'orthographe.")]),
 ('PASSARE','legacy.sv.0294','shared.school.drawing-compass.en','legacy.sr.0294','extension.fr.sv.0294',
  [('PASSARE','Ritverktyg med två ben som används för att rita cirklar.'),('DRAWING COMPASS','A tool with two arms used to draw circles on paper.'),('ШЕСТАР','Прибор са два крака којим се цртају кругови.'),('compas','Instrument à deux branches utilisé pour tracer des cercles.')]),
 ('GRADSKIVA','legacy.sv.0295','legacy.en.0294','legacy.sr.0295','extension.fr.sv.0295',
  [('GRADSKIVA','Redskap med grader som används för att mäta vinklar.'),('PROTRACTOR','A tool marked in degrees for measuring angles.'),('УГЛОМЕР','Прибор са означеним степенима за мерење углова.'),('rapporteur','Instrument gradué qui permet de mesurer les angles.')]),
 ('KORTPROV','shared.school.short-test.sv','legacy.en.0291','shared.school.short-test.sr','extension.fr.en.0291',
  [('KORTPROV','Ett kort test med några frågor om något man har lärt sig.'),('QUIZ','A short test with a few questions about what you have learned.'),('КРАТАК ТЕСТ','Неколико питања којима се брзо проверава научено градиво.'),('quiz','Petit test de quelques questions pour vérifier ce que l’on a appris.')]),
]
vague = {
 'room':['Tänk på det som finns i klassrummet.','Think of things inside a classroom.','Размисли о стварима у учионици.','Pense aux objets dans une salle de classe.'],
 'art':['Det hjälper dig att skapa en bild.','It helps you make a picture.','Помаже ти да направиш слику.','Cela aide à créer une image.'],
 'numbers':['Tänk på arbetet med tal.','Think about working with numbers.','Размисли о раду са бројевима.','Pense au travail avec les nombres.'],
 'day':['Det är en del av skoldagen.','It is part of the school day.','То је део школског дана.','Cela fait partie de la journée scolaire.'],
 'movement':['Här får kroppen vara aktiv.','Your body gets to be active.','Тело је тада активно.','Le corps est en activité.'],
 'study':['De hjälper dig att uttrycka fler saker.','They help you express more ideas.','Помажу ти да изразиш више мисли.','Ils aident à exprimer davantage de choses.'],
 'measure':['Du kan använda det på geometrin.','You can use it in geometry.','Можеш га користити на геометрији.','On peut l’utiliser en géométrie.'],
 'assessment':['Du får visa vad du har lärt dig.','You get to show what you have learned.','Показујеш шта си научио.','On montre ce que l’on a appris.'],
}
other_vague = {
 'de':'Denke an das Lernen und Arbeiten in der Schule.',
 'es':'Piensa en las actividades y los materiales de la escuela.',
 'zh-Hans':'想想学校里学习时用到的东西和做的事情。',
 'ja':'学校で勉強するときのことを思い出そう。',
 'ko':'학교에서 공부할 때의 모습을 떠올려 보세요.',
}
sources = {}
for line in (ROOT/'content/source/shared-school.psv').read_text().splitlines():
 if line and not line.startswith('#'):
  parts=line.split('|');sources[parts[0]]=parts

changed_ids=set()
for key,sv_id,en_id,sr_id,fr_id,native in rows:
 # Preserve four meanings already synchronized on main while this batch was
 # waiting for approval. Their canonical IDs and reviewed wording take priority.
 if by_id.get(sv_id,{}).get('conceptId') in {
  'subject.school.school-desk','subject.school.classroom-board',
  'subject.school.lesson','subject.school.physical-education'}:
  continue
 source=sources[key]
 concept=sv_id
 difficulty=by_id.get(sv_id,{}).get('difficulty','hard')
 specs=[]
 for index,(lang,eid,(word,hint)) in enumerate(zip(['sv','en','sr','fr'],[sv_id,en_id,sr_id,fr_id],native)):
  specs.append((lang,eid,word,hint,vague[source[-1]][index]))
 for lang,word,hint in zip(['de','es','zh-Hans','ja','ko'],[source[3],source[4],source[5],source[7],source[8]],source[9:14]):
  specs.append((lang,'shared.school.'+sv_id+'.'+lang,word,hint,other_vague[lang]))
 peers=[]
 for lang,eid,word,hint,indirect in specs:
  if eid not in by_id:
   by_id[eid]={'entryId':eid};b['entries'].append(by_id[eid])
  e=by_id[eid]
  answer=word.replace('ß','ẞ').upper() if lang not in ['zh-Hans','ja','ko'] else word
  e.update(conceptId=concept,language=lang,categoryIds=[category],displayWord=word,
   acceptedAnswers=[answer],hint=hint,vagueHint=indirect,difficulty=difficulty,
   exerciseType={'ja':'kana-reading','ko':'hangul-vocabulary','zh-Hans':'character-vocabulary'}.get(lang,'vocabulary'),
   inputAlphabetId=lang,partOfSpeech='noun',partOfSpeechReviewed=True,reviewStatus='published',
   source='scripts/complete-school-sync.py',
   reviewNote='Explicit meaning review and native clues by AI, not external expert certification. See docs/SCHOOL-SYNC-2026-10-25.md.')
  if lang in ['zh-Hans','ja','ko']:
   e.update(reading=source[6] if lang=='zh-Hans' else word,answerUnits=list(answer),
    pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],
    inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
  peers.append(e);changed_ids.add(eid)
 for e in peers:
  e['translationEntryIds']={p['language']:p['entryId'] for p in peers if p is not e and p['exerciseType']==e['exerciseType']=='vocabulary'}
  e['hintTranslations']={p['language']:{'hint':p['hint'],'vagueHint':p['vagueHint']} for p in peers if p is not e}

# ANGLERULER and the second French rapporteur are duplicate angle-tool records.
# Keep their IDs/history but remove them from play and retarget incoming links.
redirects={'legacy.en.0295':'legacy.en.0294','extension.fr.en.0294':'extension.fr.sv.0295'}
for old,new in redirects.items():
 e=by_id[old];e['reviewStatus']='reviewed'
 e['reviewNote']='Duplicate angle-measuring tool; superseded by '+new+'. ID retained for history.'
 e.pop('translationEntryIds',None);e.pop('hintTranslations',None)
for e in b['entries']:
 for lang,target in list(e.get('translationEntryIds',{}).items()):
  if target in redirects:e['translationEntryIds'][lang]=redirects[target]
  target_id=e['translationEntryIds'][lang]
  if e['reviewStatus']=='published' and target_id in changed_ids and by_id[target_id]['conceptId']!=e['conceptId']:
   del e['translationEntryIds'][lang]
   e.get('hintTranslations',{}).pop(lang,None)

# Refresh all school hint links, including the four newer canonical groups.
school_groups={}
for e in b['entries']:
 if e['reviewStatus']=='published' and category in e['categoryIds']:
  school_groups.setdefault(e['conceptId'],[]).append(e)
for peers in school_groups.values():
 assert len(peers)==9 and len({e['language'] for e in peers})==9
 for e in peers:
  e['translationEntryIds']={p['language']:p['entryId'] for p in peers if p is not e and p['exerciseType']==e['exerciseType']=='vocabulary'}
  e['hintTranslations']={p['language']:{'hint':p['hint'],'vagueHint':p['vagueHint']} for p in peers if p is not e}
if json.dumps(b,sort_keys=True,ensure_ascii=False)!=before:
 b['revision']+=1;P.write_text(json.dumps(b,ensure_ascii=False,indent=2)+'\n')
print(f'{len(rows)} additional school concepts synchronized across nine languages.')
