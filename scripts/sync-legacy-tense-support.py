"""Native support for each legacy grammatical form; no cross-language tense equivalence."""
import json
from pathlib import Path
R=Path(__file__).resolve().parent.parent;P=R/'src/content/catalog.json';b=json.loads(P.read_text());before=json.dumps(b,ensure_ascii=False,sort_keys=True);by={e['entryId']:e for e in b['entries']}
L=['sv','en','sr','de','es','zh-Hans','ja','ko','fr']
actions='''run|röra sig snabbt till fots|move quickly on foot|брзо се кретати пешке|sich schnell zu Fuß bewegen|desplazarse rápidamente a pie|用双脚快速前进|足で速く進む|발로 빠르게 나아가다|se déplacer rapidement à pied
 eat|ta in mat|take in food|узимати храну|Nahrung zu sich nehmen|tomar alimentos|把食物吃进身体|食べ物を口に入れる|음식을 먹다|prendre de la nourriture
 sleep|vila med slutna ögon under natten|rest with closed eyes at night|одмарати затворених очију ноћу|nachts mit geschlossenen Augen ruhen|descansar con los ojos cerrados por la noche|夜里闭眼休息|夜に目を閉じて休む|밤에 눈을 감고 쉬다|se reposer les yeux fermés la nuit
 jump|ta sig upp från marken i ett språng|leave the ground in a leap|одвојити се од тла скоком|sich mit einem Satz vom Boden abheben|elevarse del suelo de un salto|用力跃离地面|地面から勢いよく上がる|땅에서 힘껏 뛰어오르다|quitter le sol d’un bond
 play|ägna sig åt en lek|take part in a game|учествовати у игри|sich an einem Spiel beteiligen|participar en un juego|进行游戏活动|遊びに参加する|놀이에 참여하다|participer à un jeu
 sing|göra musik med rösten|make music with the voice|стварати музику гласом|mit der Stimme Musik machen|hacer música con la voz|用嗓音唱出旋律|声で音楽を奏でる|목소리로 음악을 만들다|faire de la musique avec la voix
 read|ta till sig skriven text|understand written text|разумети написани текст|geschriebenen Text erfassen|comprender un texto escrito|理解书面文字|書かれた文を理解する|쓰인 글을 읽고 이해하다|comprendre un texte écrit
 drink|ta in vätska genom munnen|take liquid through the mouth|уносити течност кроз уста|Flüssigkeit durch den Mund aufnehmen|tomar líquido por la boca|经口喝下液体|口から液体をとる|입으로 액체를 마시다|absorber du liquide par la bouche
 draw|göra en bild med linjer|make a picture with lines|правити слику линијама|ein Bild mit Linien gestalten|hacer una imagen con líneas|用线条画出图像|線を使って絵を作る|선으로 그림을 그리다|faire une image avec des traits
 swim|förflytta sig i vatten med kroppen|move through water using the body|кретати се кроз воду телом|sich mit dem Körper im Wasser fortbewegen|desplazarse por el agua con el cuerpo|用身体在水中前进|体を動かして水の中を進む|몸을 움직여 물속을 나아가다|se déplacer dans l’eau avec le corps
 write|forma bokstäver eller text|form letters or text|обликовати слова или текст|Buchstaben oder Text bilden|formar letras o un texto|写出字母或文字|文字や文章を記す|글자나 문장을 쓰다|former des lettres ou un texte
 throw|skicka iväg något genom luften med handen|send something through the air with a hand|послати нешто кроз ваздух руком|etwas mit der Hand durch die Luft befördern|lanzar algo por el aire con la mano|用手把物体抛向空中|手で物を空中へ飛ばす|손으로 물건을 공중에 던지다|envoyer un objet en l’air avec la main
 build|sätta ihop delar till något|join parts into a structure|спојити делове у целину|Teile zu einem Bauwerk zusammenfügen|unir piezas para formar una estructura|把零件组合成结构|部品を組み合わせて構造を作る|부분들을 조합해 구조물을 만들다|assembler des éléments en une construction
 think|använda tankarna för att fundera|use the mind to consider something|користити ум за размишљање|über etwas nachdenken|usar la mente para reflexionar|运用头脑思考事情|頭を使って物事を考える|머리를 써서 생각하다|utiliser son esprit pour réfléchir
 climb|ta sig upp med händer och fötter|go upwards using hands and feet|пењати се рукама и ногама|mit Händen und Füßen nach oben gelangen|subir usando manos y pies|用手脚向上攀爬|手足を使って上へ進む|손발로 위로 오르다|monter en utilisant les mains et les pieds
 dance|röra kroppen till musik|move the body to music|покретати тело уз музику|den Körper zu Musik bewegen|mover el cuerpo al ritmo de la música|随着音乐活动身体|音楽に合わせて体を動かす|음악에 맞추어 몸을 움직이다|bouger le corps sur de la musique
 dream|uppleva bilder och händelser i sömnen|experience images and events while asleep|доживљавати слике и догађаје у сну|im Schlaf Bilder und Ereignisse erleben|experimentar imágenes y sucesos al dormir|睡觉时经历图像和事件|眠っている間に映像や出来事を体験する|잠자는 동안 장면이나 사건을 경험하다|vivre des images et des événements pendant le sommeil
 paint|göra en bild med färg|make a picture using colored paint|стварати слику бојама|mit Farben ein Bild gestalten|hacer una imagen con pintura|用颜料创作图画|絵の具で絵を作る|물감으로 그림을 그리다|faire une image avec de la peinture
 fly|röra sig genom luften med vingar|move through the air using wings|кретати се кроз ваздух крилима|sich mit Flügeln durch die Luft bewegen|desplazarse por el aire con alas|用翅膀在空中前进|翼を使って空中を進む|날개로 공중을 이동하다|se déplacer dans les airs avec des ailes'''
D={}
for line in actions.splitlines():
 a=line.strip().split('|');assert len(a)==10;D[a[0]]=dict(zip(L,a[1:]))
labels={
 'present':['presens, tredje person singular','present, third person singular','презент, треће лице једнине','Präsens, dritte Person Singular','presente, tercera persona singular','现在时，第三人称单数','現在形、三人称単数','현재형, 삼인칭 단수','présent, troisième personne du singulier'],
 'present-plural':['presens, tredje person plural','present, third person plural','презент, треће лице множине','Präsens, dritte Person Plural','presente, tercera persona plural','现在时，第三人称复数','現在形、三人称複数','현재형, 삼인칭 복수','présent, troisième personne du pluriel'],
 'past':['enkel dåtid','simple past','просто прошло време','einfache Vergangenheitsform','pasado simple','简单过去时','単純過去形','단순 과거형','prétérit anglais'],
 'ing':['ing-form, particip','ing participle form','партицип на ing','Partizipform auf ing','forma de participio en ing','以 ing 结尾的分词形式','ing で終わる分詞形','ing로 끝나는 분사형','participe en ing'],
 'part-m':['aktivt dåtidsparticip, maskulinum singular','active past participle, masculine singular','радни глаголски придев, мушки род једнине','aktives Vergangenheitspartizip, Maskulinum Singular','participio pasado activo, masculino singular','主动过去分词，阳性单数','能動過去分詞、男性単数','능동 과거분사, 남성 단수','participe passé actif, masculin singulier'],
 'part-f':['aktivt dåtidsparticip, femininum singular','active past participle, feminine singular','радни глаголски придев, женски род једнине','aktives Vergangenheitspartizip, Femininum Singular','participio pasado activo, femenino singular','主动过去分词，阴性单数','能動過去分詞、女性単数','능동 과거분사, 여성 단수','participe passé actif, féminin singulier'],
}
# Swedish presens is not person-inflected. Its task is not relabeled as English agreement.
svpresent=['presens','present tense','презент','Präsens','presente','现在时','現在形','현재형','présent']
svpast=['preteritum','preterite','претерит','Präteritum','pretérito','过去时','過去形','과거형','prétérit suédois']
names={'sv':['svenska','Swedish','шведски','Schwedisch','sueco','瑞典语','スウェーデン語','스웨덴어','suédois'],'en':['engelska','English','енглески','Englisch','inglés','英语','英語','영어','anglais'],'sr':['serbiska','Serbian','српски','Serbisch','serbio','塞尔维亚语','セルビア語','세르비아어','serbe']}
prefix=['Språk och form','Language and form','Језик и облик','Sprache und Form','Idioma y forma','语言和词形','言語と語形','언어와 형태','Langue et forme'];meaning=['Betydelse','Meaning','Значење','Bedeutung','Significado','含义','意味','뜻','Sens']
vague=['Tänk på hur verbet böjs i det här språket.','Think about how the verb is formed in this language.','Размисли како се глагол мења у овом језику.','Denke an die Verbform in dieser Sprache.','Piensa en la forma verbal de este idioma.','请思考这个语言中动词的相应形式。','この言語の動詞の形を考えよう。','이 언어의 동사 형태를 생각해 보세요.','Pense à la forme du verbe dans cette langue.']
keys=['run','eat','sleep','jump','play','sing','read','drink','draw','swim','write','run','throw','build','think','climb','dance','dream','paint','fly']
expected={'sv':'SPRANG|ÄTER|SOVER|HOPPADE|LEKER|SJÖNG|LÄSTE|DRICKER|RITADE|SIMMAR|SKREV|SPRINGER|KASTADE|BYGGDE|TÄNKTE|KLÄTTRAR|DANSADE|DRÖMDE|MÅLADE|FLYGER'.split('|'),'en':'RAN|EATING|SLEPT|JUMPED|PLAYING|SANG|READ|DRINKING|DREW|SWIMMING|WROTE|RUNNING|THREW|BUILT|THOUGHT|CLIMBING|DANCED|DREAMT|PAINTED|FLYING'.split('|'),'sr':'ТРЧАО|ЈЕДЕ|СПАВАО|СКОЧИО|ИГРАЈУ|ПЕВАЛА|ЧИТАО|ПИЈЕ|ЦРТАО|ПЛИВА|ПИСАО|ТРЧИ|БАЦИО|ГРАДИО|МИСЛИО|ПЕЊЕ|ПЛЕСАЛА|САЊАО|СЛИКАО|ЛЕТИ'.split('|')}
manifest=[]
for source_lang in ['sv','en','sr']:
 for i,key in enumerate(keys):
  e=by[f'legacy.{source_lang}.{366+i:04}'];assert e['displayWord']==expected[source_lang][i]
  if source_lang=='sv':forms=svpresent if i in [1,2,4,7,9,11,15,19] else svpast
  elif source_lang=='en':forms=labels['ing' if i in [1,4,7,9,11,15,19] else 'past']
  else:forms=labels['present-plural' if i==4 else 'present' if i in [1,7,9,11,15,19] else 'part-f' if i in [5,16] else 'part-m']
  clues={l:{'hint':f'{prefix[j]}: {names[source_lang][j]} — {forms[j]}. {meaning[j]}: {D[key][l]}.','vagueHint':vague[j]} for j,l in enumerate(L)}
  e.update(hint=clues[source_lang]['hint'],vagueHint=clues[source_lang]['vagueHint'],hintTranslations={l:h for l,h in clues.items() if l!=source_lang},reviewNote='Native grammatical form independently identified; nine support languages describe the source language and its actual morphology. No claim of grammatical equivalence across languages.')
  e.pop('translationEntryIds',None)
  manifest.append({'entryId':e['entryId'],'expectedWord':e['displayWord'],'sourceLanguage':source_lang,'action':key,'form':forms[1]})
if json.dumps(b,ensure_ascii=False,sort_keys=True)!=before:
 b['revision']+=1;P.write_text(json.dumps(b,ensure_ascii=False,indent=2)+'\n')
(R/'content/source/legacy-tense-review.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('60 native grammatical forms with support in nine languages; original answers retained.')
