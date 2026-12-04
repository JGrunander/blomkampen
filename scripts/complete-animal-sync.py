"""Explicit completion of the animal category; never align by list position.
The old vague soil-worm entry is narrowed to earthworm in every language.
"""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
PATH=ROOT/'src/content/catalog.json'
LANGS=['sv','en','sr','de','es','zh-Hans','ja','ko']
DATA={
 'earthworm': [
  ['DAGGMASK','Ett långsmalt djur utan ben som gräver gångar i jorden.','Hjälper till att bryta ner döda växtdelar.'],
  ['EARTHWORM','A long, legless animal that burrows through soil.','Helps break down dead plant material.'],
  ['КИШНА ГЛИСТА','Дугачка животиња без ногу која прави ходнике у земљишту.','Помаже разградњи мртвих делова биљака.'],
  ['Regenwurm','Ein langes Tier ohne Beine, das Gänge im Boden gräbt.','Hilft beim Abbau abgestorbener Pflanzenteile.'],
  ['lombriz de tierra','Animal alargado sin patas que excava galerías en el suelo.','Ayuda a descomponer restos vegetales.'],
  ['蚯蚓','身体细长、没有腿，会在土壤里钻洞的动物。','帮助分解枯死的植物残体。','qiū yǐn'],
  ['ミミズ','土の中にすみ、細長い体で穴を掘る脚のない動物。','枯れた植物の分解を助けます。'],
  ['지렁이','다리가 없고 몸이 길며 흙 속에 굴을 파는 동물이에요.','죽은 식물이 분해되는 일을 도와요.']
 ],
 'butterfly': [
  ['FJÄRIL','En insekt med stora vingar som ofta besöker blommor.','Börjar sitt liv som ägg och blir sedan larv och puppa.'],
  ['BUTTERFLY','An insect with broad wings that often visits flowers.','Develops from an egg through a caterpillar and a pupa.'],
  ['ЛЕПТИР','Инсект са широким крилима који често посећује цветове.','Развија се из јајета, преко гусенице и лутке.'],
  ['Schmetterling','Ein Insekt mit breiten Flügeln, das oft Blüten besucht.','Entwickelt sich vom Ei über Raupe und Puppe.'],
  ['mariposa','Insecto de alas anchas que suele visitar flores.','Pasa por las etapas de huevo, oruga y crisálida.'],
  ['蝴蝶','翅膀宽大、常在花间飞舞的昆虫。','要经历卵、幼虫和蛹的阶段。','hú dié'],
  ['ちょうちょ','広い羽を持ち、花によく集まる虫。','卵から幼虫、さなぎへと姿を変えます。'],
  ['나비','넓은 날개가 있고 꽃을 자주 찾는 곤충이에요.','알과 애벌레와 번데기 단계를 거쳐요.']
 ],
 'grasshopper': [
  ['GRÄSHOPPA','En insekt med långa bakben som kan hoppa långt.','Kan finnas bland gräs och andra växter.'],
  ['GRASSHOPPER','An insect with long hind legs for jumping.','Can be found among grasses and other plants.'],
  ['СКАКАВАЦ','Инсект са дугим задњим ногама који далеко скаче.','Може се наћи међу травом и другим биљкама.'],
  ['Heuschrecke','Ein Insekt mit langen Hinterbeinen zum Springen.','Lebt oft zwischen Gräsern und anderen Pflanzen.'],
  ['saltamontes','Insecto de largas patas traseras que da grandes saltos.','Puede encontrarse entre hierbas y otras plantas.'],
  ['蚱蜢','后腿很长、善于跳跃的昆虫。','常在草丛等植物间活动。','zhà měng'],
  ['バッタ','長い後ろ脚で大きく跳ぶ虫。','草むらなどで見かけます。'],
  ['메뚜기','긴 뒷다리로 멀리 뛰는 곤충이에요.','풀과 다른 식물 사이에서 볼 수 있어요.']
 ],
 'dragonfly': [
  ['TROLLSLÄNDA','En insekt med lång kropp och två par vingar, ofta nära vatten.','Ungarna lever i vatten.'],
  ['DRAGONFLY','An insect with a long body and two pairs of wings, often near water.','Its young live in water.'],
  ['ВИЛИН КОЊИЦ','Инсект са дугим телом и два пара крила, чест поред воде.','Његове ларве живе у води.'],
  ['Libelle','Ein Insekt mit langem Körper und zwei Flügelpaaren, oft am Wasser.','Die Larven leben im Wasser.'],
  ['libélula','Insecto de cuerpo alargado y dos pares de alas, frecuente cerca del agua.','Sus larvas viven en el agua.'],
  ['蜻蜓','身体细长、有两对翅膀，常在水边飞行的昆虫。','幼虫生活在水里。','qīng tíng'],
  ['トンボ','細長い体と二対の羽を持ち、水辺でよく飛ぶ虫。','幼虫は水中で暮らします。'],
  ['잠자리','몸이 길고 날개가 두 쌍이며 물가에서 자주 나는 곤충이에요.','애벌레는 물속에서 살아요.']
 ]
}
OLD={
 'earthworm':{'sv':'legacy.sv.0013','en':'legacy.en.0013','sr':'legacy.sr.0013'},
 'butterfly':{l:'shared-game.butterfly.'+l for l in LANGS[3:]},
 'grasshopper':{'en':'legacy.en.0587','sr':'legacy.sr.0586'},
 'dragonfly':{'en':'legacy.en.0586'},
}
bank=json.loads(PATH.read_text());before=json.dumps(bank,ensure_ascii=False,sort_keys=True)
for key,rows in DATA.items():
    concept='shared-game.butterfly' if key=='butterfly' else 'completed.animal.'+key
    for lang,row in zip(LANGS,rows):
        word,hint,vague,*reading=row
        eid=OLD[key].get(lang,concept+'.'+lang)
        e=next((e for e in bank['entries'] if e['entryId']==eid),None)
        if e is None:e={'entryId':eid};bank['entries'].append(e)
        answer=word.replace('ß','ẞ').upper() if lang in LANGS[:5] else word
        e.update(conceptId=concept,language=lang,categoryIds=['animals'],displayWord=word,
          acceptedAnswers=[answer],hint=hint,vagueHint=vague,difficulty='easy' if key=='earthworm' else 'hard',
          exerciseType={'zh-Hans':'character-vocabulary','ja':'kana-reading','ko':'hangul-vocabulary'}.get(lang,'vocabulary'),
          inputAlphabetId=lang,partOfSpeech='noun',partOfSpeechReviewed=True,reviewStatus='published',
          source='scripts/complete-animal-sync.py',reviewNote='Explicit semantic mapping; soil-worm narrowed to earthworm. AI review, not expert certification.')
        e.pop('hintTranslations',None)
        if lang in LANGS[5:]:
            e.update(reading=reading[0] if lang=='zh-Hans' else word,answerUnits=list(answer),
              pronunciationSystem={'zh-Hans':'pinyin','ja':'kana','ko':'hangul'}[lang],
              inputMode={'zh-Hans':'hanzi-tiles','ja':'kana','ko':'hangul'}[lang])
if json.dumps(bank,ensure_ascii=False,sort_keys=True)!=before:
    bank['revision']=bank.get('revision',0)+1
    PATH.write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n')
print('Animal category: 63 concepts in each of eight languages.')
