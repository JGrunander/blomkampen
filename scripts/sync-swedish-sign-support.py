"""Localize support for the SAME Swedish sign exercises; never substitute another sign language."""
import json,copy
from pathlib import Path
R=Path(__file__).resolve().parent.parent;p=R/'src/content/catalog.json';b=json.loads(p.read_text());before=json.dumps(b,ensure_ascii=False,sort_keys=True);langs=list(b['languageVariants'])
letters={
 'sv':('Vilken svensk bokstav visar handen?','Jämför handen med det svenska handalfabetet.'),
 'en':('Which Swedish letter does this hand show?','Compare the hand with the Swedish fingerspelling alphabet.'),
 'sr':('Које шведско слово показује рука?','Упореди руку са шведском ручном азбуком.'),
 'de':('Welchen schwedischen Buchstaben zeigt die Hand?','Vergleiche die Hand mit dem schwedischen Fingeralphabet.'),
 'es':('¿Qué letra sueca muestra la mano?','Compara la mano con el alfabeto dactilológico sueco.'),
 'zh-Hans':('这只手表示瑞典语的哪个字母？','请与瑞典手指字母表中的手形比较。'),
 'ja':('この手はスウェーデン語のどの文字を表していますか。','スウェーデンの指文字表の手の形と比べよう。'),
 'ko':('이 손은 스웨덴어의 어떤 글자를 나타낼까요?','스웨덴 지문자의 손 모양과 비교해 보세요.'),
 'fr':('Quelle lettre suédoise cette main représente-t-elle ?','Compare la main avec l’alphabet dactylologique suédois.'),
}
wordclues={
 'HEJ':['Eine schwedische Begrüßung beim Treffen.','Un saludo sueco al encontrarse con alguien.','见面时使用的瑞典语问候语。','会ったときのスウェーデン語のあいさつ。','만났을 때 쓰는 스웨덴어 인사예요.','Une salutation suédoise quand on rencontre quelqu’un.'],
 'HEJDÅ':['Ein schwedischer Abschiedsgruß.','Una despedida en sueco.','分别时使用的瑞典语告别语。','別れるときのスウェーデン語のあいさつ。','헤어질 때 쓰는 스웨덴어 인사예요.','Une salutation suédoise quand on se quitte.'],
 'TACK':['Schwedisches Wort, um Dankbarkeit zu zeigen.','Palabra sueca para expresar agradecimiento.','表达感谢时使用的瑞典语词语。','感謝を伝えるときのスウェーデン語の言葉。','고마움을 전할 때 쓰는 스웨덴어 낱말이에요.','Mot suédois pour exprimer sa gratitude.'],
 'SNÄLL':['Schwedisches Wort für freundlich und hilfsbereit.','Palabra sueca para alguien amable y dispuesto a ayudar.','形容友善、乐于助人的瑞典语词语。','親切で人を助ける様子を表すスウェーデン語の言葉。','친절하고 남을 도와주는 모습을 뜻하는 스웨덴어 낱말이에요.','Mot suédois qui décrit une personne gentille et serviable.'],
 'FÖRLÅT':['Schwedisches Wort, mit dem man sich entschuldigt.','Palabra sueca para pedir disculpas.','向别人道歉时使用的瑞典语词语。','謝るときに使うスウェーデン語の言葉。','사과할 때 쓰는 스웨덴어 낱말이에요.','Mot suédois utilisé pour présenter ses excuses.'],
 'JA':['Schwedisches Wort für Zustimmung.','Palabra sueca para expresar acuerdo.','表示同意时使用的瑞典语词语。','賛成や肯定を表すスウェーデン語の言葉。','동의하거나 긍정할 때 쓰는 스웨덴어 낱말이에요.','Mot suédois qui exprime l’accord.'],
}
newlangs=['de','es','zh-Hans','ja','ko','fr']
indirect=dict(zip(newlangs,['Achte auf das schwedische Wortzeichen im Bild.','Observa el signo de la palabra sueca en la imagen.','观察图片中表示瑞典语词语的手势。','画像のスウェーデン手話の単語の形を見よう。','그림에 있는 스웨덴 수어 단어의 모양을 살펴보세요.','Observe le signe du mot suédois dans l’image.']))
count=0
for source in list(b['entries']):
 if source['reviewStatus']!='published' or source['language']!='sv' or source['exerciseType'] not in ['swedish-sign','swedish-fingerspelling']:continue
 media=source['requiredMediaId'];peers=[]
 for lang in langs:
  matches=[e for e in b['entries'] if e['reviewStatus']=='published' and e['language']==lang and e.get('requiredMediaId')==media and e['exerciseType']==source['exerciseType']]
  assert len(matches)<=1,(lang,media)
  if matches:e=matches[0]
  else:
   e=copy.deepcopy(source);e['entryId']='sign.support.'+media+'.'+lang;e['language']=lang;b['entries'].append(e)
  assert e['acceptedAnswers']==source['acceptedAnswers'],(lang,media)
  e.update(conceptId='sign.shared.'+media,inputAlphabetId='sv',inputMode='alphabet',partOfSpeechReviewed=True)
  e.pop('categoryLabel',None);e.pop('translationEntryIds',None)
  if source['exerciseType']=='swedish-fingerspelling':e['hint'],e['vagueHint']=letters[lang];e['exerciseKey']='swedish-fingerspelling.'+source['displayWord']
  elif lang in newlangs:e.update(hint=wordclues[source['displayWord']][newlangs.index(lang)],vagueHint=indirect[lang])
  if source['exerciseType']=='swedish-sign':e['exerciseKey']='swedish-sign.'+source['displayWord']
  e['source']='scripts/sync-swedish-sign-support.py'
  e['reviewNote']='Same Swedish sign or Swedish fingerspelling image and answer in every UI language. Native support text reviewed by AI. Original reference images preserved, no new sign-execution certification.'
  peers.append(e)
 for e in peers:e['hintTranslations']={t['language']:{'hint':t['hint'],'vagueHint':t['vagueHint']} for t in peers if t is not e}
 count+=1
if json.dumps(b,ensure_ascii=False,sort_keys=True)!=before:
 b['revision']+=1;p.write_text(json.dumps(b,ensure_ascii=False,indent=2)+'\n')
print(count,'Swedish sign meanings, same media and Swedish alphabet, support in all nine UI languages.')
