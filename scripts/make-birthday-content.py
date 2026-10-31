import json
from pathlib import Path

LANGS=['sv','en','es','fr','de','sr','zh-Hans','ko','ja']
# Original pedagogical definitions; no lyrics from commercial recordings.
rows='''happy|Glad och nöjd|Feeling glad|Alegre y contento|Content et gai|Froh und zufrieden|Радостан и задовољан|高兴、愉快|기쁘고 즐거운|うれしい気持ち
birthday|Dagen då man fyller år|The day you turn a year older|El día en que cumples un año más|Le jour où tu as un an de plus|Der Tag, an dem man ein Jahr älter wird|Дан када постајеш годину старији|每年庆祝出生的那一天|태어난 날을 해마다 기념하는 날|生まれた日を毎年祝う日
to|Visar vem en hälsning riktas mot|Shows who a greeting is directed toward|Indica a quién se dirige un saludo|Indique vers qui va un souhait|Zeigt, an wen sich ein Gruß richtet|Показује коме је честитка упућена|表示祝福送给谁|인사가 누구에게 향하는지 나타내요|あいさつを向ける相手を示す語
you|Personen jag talar med|The person I am speaking to|La persona con quien hablo|La personne à qui je parle|Die Person, mit der ich spreche|Особа којој говорим|我正在对话的那个人|내가 지금 말을 건네는 사람|今話しかけている相手
dear|Så kallar vi någon vi tycker om|A loving way to address someone|Una forma cariñosa de dirigirse a alguien|Un mot affectueux pour s’adresser à quelqu’un|Eine liebevolle Anrede|Нежан начин обраћања некоме|对喜欢的人的亲切称呼|좋아하는 사람을 다정하게 부르는 말|大切な人を親しく呼ぶ言葉
yes|Motsatsen till nej|The opposite of no|Lo contrario de no|Le contraire de non|Das Gegenteil von nein|Супротно од не|表示同意，不是拒绝|아니요의 반대말|いいえの反対
may|Ett litet ord som uttrycker en önskan|A small word expressing a wish|Una palabra que expresa un deseo|Un petit mot qui exprime un souhait|Ein kleines Wort für einen Wunsch|Кратка реч која изражава жељу|表达愿望的词|바람을 나타내는 짧은 말|願いを表す短い語
he|Pronomen för en pojke eller man|A pronoun for a boy or man|Pronombre para un niño o un hombre|Pronom pour un garçon ou un homme|Fürwort für einen Jungen oder Mann|Заменица за дечака или мушкарца|指男性的代词|남자아이 또는 남자를 가리키는 대명사|男の子や男性を指す代名詞
she|Pronomen för en flicka eller kvinna|A pronoun for a girl or woman|Pronombre para una niña o una mujer|Pronom pour une fille ou une femme|Fürwort für ein Mädchen oder eine Frau|Заменица за девојчицу или жену|指女性的代词|여자아이 또는 여자를 가리키는 대명사|女の子や女性を指す代名詞
live|Vara vid liv|To be alive|Estar con vida|Être en vie|Am Leben sein|Бити у животу|有生命地存在|목숨을 이어 가다|命があること
until|Anger slutpunkten i tiden|Marks the end point in time|Marca el límite de un tiempo|Indique la limite dans le temps|Bezeichnet einen zeitlichen Endpunkt|Означава крајњу тачку у времену|表示时间的终点|시간의 끝 지점을 나타내요|時間の終わりの点を示す語
hundred|Tio gånger tio, skrivet med bokstäver|Ten times ten, written in letters|Diez por diez, escrito con letras|Dix fois dix, écrit en lettres|Zehn mal zehn, als Wort|Десет пута десет, написано словима|十乘以十，用文字写|십 곱하기 십을 글자로 써요|十かける十を文字で書く
years|Tidsperioder med tolv månader|Periods of twelve months|Periodos de doce meses|Périodes de douze mois|Zeiträume von zwölf Monaten|Периоди од дванаест месеци|每段有十二个月的时间|각각 열두 달로 이루어진 기간|それぞれ十二か月の期間
certainly|Ett ord som förstärker att något är sant|A word stressing that something is true|Palabra que refuerza que algo es cierto|Mot qui renforce une affirmation|Ein Wort, das eine Aussage bekräftigt|Реч која појачава тврдњу|加强肯定语气的词|사실임을 강조하는 말|本当だと強く言う語
today|Dagen som är just nu|The day happening now|El día en que estamos|Le jour où nous sommes|Der jetzige Tag|Дан који је сада|正在度过的这一天|바로 지금의 날|今過ごしている日
us|Mig och de andra tillsammans|Me and the others together|A mí y a los demás juntos|Moi et les autres ensemble|Mich und die anderen zusammen|Мени и осталима заједно|我和其他人一起|나와 다른 사람들을 함께 가리켜요|私とほかの人たちを一緒に指す語
is|Vara, i nutid för en person eller sak|To be, in the present for one person or thing|Ser o estar, en presente y singular|Être, au présent pour une personne ou chose|Sein, in der Gegenwart für eine Person oder Sache|Облик глагола бити за једнину у садашњости|表示一个人或事物当前的状态|한 사람이나 사물의 현재 상태를 나타내요|一人や一つのものの今の状態を表す語
wonderful|Mycket härlig eller fantastisk|Really lovely or splendid|Muy bonito o magnífico|Très agréable ou magnifique|Sehr schön oder großartig|Веома леп или изузетан|非常美好|아주 멋지고 훌륭한|とてもすばらしい
day|Tiden från en midnatt till nästa|The time from one midnight to the next|Tiempo entre dos medianoches|Temps entre deux minuits|Zeit von Mitternacht bis Mitternacht|Време од једне поноћи до следеће|两次午夜之间的时间|자정부터 다음 자정까지의 시간|真夜中から次の真夜中までの時間
our|Tillhör mig och de andra|Belonging to me and the others|Que pertenece a mí y a los demás|Qui appartient à moi et aux autres|Gehört mir und den anderen|Припада мени и осталима|属于我和其他人的|나와 다른 사람들에게 속한|私とほかの人たちのもの
and|Binder ihop två saker|Joins two things together|Une dos cosas|Relie deux choses|Verbindet zwei Dinge|Повезује две ствари|连接两个事物|두 가지를 이어 주는 말|二つのものをつなぐ語
be|Vara eller bli, här i en önskan|To be or become, here in a wish|Ser o estar, aquí en un deseo|Être ou devenir, ici dans un souhait|Sein oder werden, hier in einem Wunsch|Бити, овде у жељи|在祝愿中表示成为或处于某种状态|바라는 상태가 됨을 나타내요|願う状態になることを表す語
wish|Önska något gott åt någon|Want something good for someone|Desear algo bueno a alguien|Souhaiter du bien à quelqu’un|Jemandem etwas Gutes wünschen|Желети некоме нешто добро|希望好事发生在别人身上|누군가에게 좋은 일이 있기를 바라다|誰かに良いことを願う
all|Varenda en i gruppen|Every person in the group|Cada persona del grupo|Chaque personne du groupe|Jede Person in der Gruppe|Свака особа у групи|群体里的每一个人|모임의 모든 사람|グループの一人一人、全員
congratulate|Säga grattis på ett högtidligt sätt|Offer someone good wishes on a special day|Felicitar a alguien por un día especial|Féliciter quelqu’un pour une occasion|Jemandem zu einem Anlass gratulieren|Честитати некоме посебан дан|向别人表示祝贺|기쁜 날을 맞은 사람에게 좋은 말을 전하다|お祝いの気持ちを伝える
loving|Som man håller mycket kär|Someone you love very much|A quien quieres mucho|Que l’on aime beaucoup|Den man sehr gern hat|Кога много волимо|自己非常喜爱的|마음으로 아끼고 좋아하는|心から大切に思う
friend|Någon man tycker om att vara med|Someone you like spending time with|Alguien con quien te gusta estar|Quelqu’un avec qui on aime passer du temps|Jemand, mit dem man gern zusammen ist|Неко с ким волиш да проводиш време|喜欢一起相处的人|함께 지내기 좋아하는 사람|一緒に過ごすのが好きな相手
good|Motsatsen till dålig|The opposite of bad|Lo contrario de malo|Le contraire de mauvais|Das Gegenteil von schlecht|Супротно од лош|坏的反义词|나쁘다의 반대|悪いの反対
celebration|Ett tillfälle då vi firar|An occasion when we celebrate|Una ocasión para celebrar|Une occasion où l’on célèbre|Ein Anlass zum Feiern|Прилика када славимо|大家庆祝的场合|함께 기뻐하며 기념하는 자리|みんなで祝う機会
because|Ger en förklaring eller orsak|Introduces a reason|Introduce una razón|Introduit une raison|Leitet einen Grund ein|Уводи разлог|引出原因|까닭을 알려 주는 말|理由を示す語
heis|Kortform av han är|A contraction of he is|Contracción inglesa de él es|Contraction anglaise de il est|Englische Kurzform von er ist|Енглески скраћени облик за он је|英语中表示他是的缩写|그는 이다를 줄인 영어 표현|彼は～ですを縮めた英語
sheis|Kortform av hon är|A contraction of she is|Contracción inglesa de ella es|Contraction anglaise de elle est|Englische Kurzform von sie ist|Енглески скраћени облик за она је|英语中表示她是的缩写|그녀는 이다를 줄인 영어 표현|彼女は～ですを縮めた英語
article|Obestämd artikel framför ett enda substantiv|An indefinite article before one noun|Artículo indefinido ante un sustantivo singular|Article indéfini devant un nom singulier|Unbestimmter Artikel vor einem einzelnen Nomen|Неодређени члан испред именице у једнини|放在单数名词前的不定冠词|단수 명사 앞에 오는 부정관사|単数名詞の前の不定冠詞
jolly|Glad och munter|Cheerful and merry|Alegre y jovial|Gai et enjoué|Fröhlich und heiter|Весeо и ведар|愉快又活泼|명랑하고 쾌활한|陽気で楽しそうな
fellow|En person eller kamrat, ett äldre ord|An old-fashioned word for a person or companion|Palabra inglesa antigua para persona o compañero|Ancien mot anglais pour une personne ou un camarade|Älteres englisches Wort für einen Menschen oder Kameraden|Старија енглеска реч за особу или друга|英语中表示人或伙伴的旧式说法|사람이나 동료를 뜻하는 옛 영어 표현|人や仲間を表す昔風の英語
so|På det sättet|In that way|De esa manera|De cette façon|Auf diese Weise|На тај начин|以那种方式|그런 방식으로|そのように
say|Uttrycka något med ord|Express something in words|Expresar algo con palabras|Exprimer quelque chose avec des mots|Etwas in Worten ausdrücken|Изразити нешто речима|用语言表达|말로 표현하다|言葉で表す
of|Visar vilken grupp någon hör till|Shows the group someone belongs to|Indica el grupo al que alguien pertenece|Indique le groupe auquel on appartient|Zeigt die Gruppe, zu der jemand gehört|Показује којој групи неко припада|表示属于哪个群体|어느 집단에 속하는지 나타내요|属するグループを示す語'''
glossary={}
symbols=['🙂','🎂🕯️','🎁 → 👤','🫵','💌','👍','🙏','👦','👧','🌱❤️','⏳ → 🏁','10 × 10','🌍☀️🔁','✅✅','📅👇','👥','＝','✨🤩','☀️🌙','👥🎁','➕','🙏 → 🙂','🙏🎁','👥∀','🎉👏','❤️','🤝','👍⭐','🎈🎊','❓ → 💡','👦＝','👧＝','1️⃣ 📦','😄🎈','🧑🤝','👉 ↪️','🗣️','👤 ∈ 👥']
for row,symbol in zip(rows.splitlines(),symbols,strict=True):
    key,*values=row.split('|')
    assert len(values)==9
    glossary[key]={'direct':dict(zip(LANGS,values)),'picture':symbol}

extra_rows='''high|Uppåt, långt från marken|Upwards, far from the ground|Hacia arriba, lejos del suelo|Vers le haut, loin du sol|Nach oben, weit vom Boden|Нагоре, далеко од тла|向上，离地面很远|땅에서 멀리 위로|地面から離れた上の方へ
thrice|Tre gånger|Three times|Tres veces|Trois fois|Drei Mal|Три пута|三次|세 번|三回
within|Ett gammalt ord för i|An old word meaning in|Una palabra antigua que significa en|Un ancien mot qui signifie dans|Ein altes Wort für in|Стара реч са значењем у|意思是在某段时间里的古老用词|안에를 뜻하는 옛 표현|中でという意味の古い語
shall|Uttrycker vad som kommer att hända|Expresses what will happen|Expresa lo que va a ocurrir|Exprime ce qui va arriver|Drückt aus, was geschehen wird|Изражава шта ће се десити|表示将要发生的事|앞으로 일어날 일을 나타내요|これから起こることを表す語'''
for row,symbol in zip(extra_rows.splitlines(),['⬆️','3 ×','📦 ↳','🔮 →'],strict=True):
    key,*values=row.split('|');assert len(values)==9
    glossary[key]={'direct':dict(zip(LANGS,values)),'picture':symbol}
songs=[]
def add(id,lang,title,variant,text,mapping,source,rights='traditional'):
    lines=[]
    for line in text.split('\n'):
        tokens=[]
        for w in line.split(' '):
            if w=='{name}': tokens.append({'text':'Alex','name':True}); continue
            assert w in mapping,(id,w)
            tokens.append({'text':w,'concept':mapping[w]})
        lines.append(tokens)
    songs.append(dict(id=id,language=lang,title=title,variant=variant,lines=lines,source=source,rights=rights,audio=None))

for pronoun in ['han','hon']:
    add('sv-leva-'+pronoun,'sv','Ja må '+pronoun+' leva','Traditionell grundvers',
        f'Ja må {pronoun} leva\nJa må {pronoun} leva\nJa må {pronoun} leva uti hundrade år\nJavisst ska {pronoun} leva\nJavisst ska {pronoun} leva\nJavisst ska {pronoun} leva uti hundrade år',
        {'Ja':'yes','må':'may',pronoun:'he' if pronoun=='han' else 'she','leva':'live','uti':'within','hundrade':'hundred','år':'years','Javisst':'certainly','ska':'shall'},
        'https://musikverket.se/wp-content/uploads/2018/11/DANIELSO.pdf')

add('en-happy','en','Happy Birthday to You','Traditional',
    'Happy birthday to you\nHappy birthday to you\nHappy birthday dear {name}\nHappy birthday to you',
    {'Happy':'happy','birthday':'birthday','to':'to','you':'you','dear':'dear'},
    'https://hymnary.org/text/happy_birthday_to_you','public-domain')
for p in ["he's","she's"]:
    line=f"For {p} a jolly good fellow"
    add('en-jolly-'+p[:2],'en',f"For {p} a Jolly Good Fellow",'British celebration song',
        '\n'.join([line]*3+['And so say all of us']*3+[line]*3+['And so say all of us']),
        {'For':'because',p:'heis' if p=="he's" else 'sheis','a':'article','jolly':'jolly','good':'good','fellow':'fellow','And':'and','so':'so','say':'say','all':'all','of':'of','us':'us'},
        'https://www.lieder-archiv.de/for_he_is_a_jolly_good_fellow-notenblatt_700100.html','public-domain')

for pronoun in ['er','sie']:
    add('de-hoch-'+pronoun,'de','Hoch soll '+pronoun+' leben','Traditionelles Geburtstagslied',
        f'Hoch soll {pronoun} leben\nHoch soll {pronoun} leben\nDreimal hoch\nHoch soll {pronoun} leben\nHoch soll {pronoun} leben\nDreimal hoch\n{pronoun.capitalize()} lebe hoch\n{pronoun} lebe hoch\n{pronoun} lebe dreimal hoch',
        {'Hoch':'high','hoch':'high','soll':'may',pronoun:'he' if pronoun=='er' else 'she',pronoun.capitalize():'he' if pronoun=='er' else 'she','leben':'live','lebe':'live','Dreimal':'thrice','dreimal':'thrice'},
        'https://www.deutschland-lese.de/streifzuege/lieder/geburtstagslieder/hoch-soll-er-leben/')

add('fr-joyeux','fr','Joyeux anniversaire','France',
    'Joyeux anniversaire\nJoyeux anniversaire\nJoyeux anniversaire {name}\nJoyeux anniversaire',
    {'Joyeux':'happy','anniversaire':'birthday'},'https://portenotes.lacultureataporte.fr/guitare/repertoire/joyeux-anniversaire')
add('fr-fete','fr','Bonne fête à toi','Québec',
    'Bonne fête à toi\nBonne fête à toi\nBonne fête à {name}\nBonne fête à toi',
    {'Bonne':'good','fête':'celebration','à':'to','toi':'you'},'https://www.omniglot.com/songs/multilingual/birthday/french.htm')

add('es-cumple','es','Cumpleaños feliz','Te deseamos todos',
    'Cumpleaños feliz\nCumpleaños feliz\nTe deseamos todos\nCumpleaños feliz',
    {'Cumpleaños':'birthday','feliz':'happy','Te':'you','deseamos':'wish','todos':'all'},'https://cristobaldemorales.net/repertorio-canciones?field_actividad_repertorio_value=0&field_clasificacion_repertorio_tid=37&field_epoca_tid=45&page=1')
add('es-cumple-repeat','es','Cumpleaños feliz','Versión sin nombre',
    'Cumpleaños feliz\nCumpleaños feliz\nCumpleaños cumpleaños\nCumpleaños feliz',
    {'Cumpleaños':'birthday','cumpleaños':'birthday','feliz':'happy'},'https://www.omniglot.com/songs/multilingual/birthday/spanish.htm')

for female in [False,True]:
    live='Живела' if female else 'Живео'; happy='срећна' if female else 'срећан'; be='била' if female else 'био'; our='Нашој' if female else 'Нашем'; dear='драгој' if female else 'драгом'
    add('sr-divan-'+('f' if female else 'm'),'sr','Данас нам је диван дан','За девојчице' if female else 'За дечаке',
        f'Данас нам је диван дан\nДиван дан диван дан\n{our} {dear} рођендан\nРођендан рођендан\n{live} {live.lower()}\nИ {happy} нам {be}\n{live} {live.lower()}\nИ {happy} нам {be}',
        {'Данас':'today','нам':'us','је':'is','диван':'wonderful','Диван':'wonderful','дан':'day',our:'our',dear:'dear','рођендан':'birthday','Рођендан':'birthday',live:'live',live.lower():'live','И':'and',happy:'happy',be:'be'},
        'https://pevajsasandrom.bandcamp.com/track/danas-nam-je-divan-dan-ro-endanska-za-de-ake-2')

add('zh-birthday','zh-Hans','祝你生日快乐','普通话',
    '\n'.join(['祝 你 生日 快乐']*4),{'祝':'wish','你':'you','生日':'birthday','快乐':'happy'},'https://studycli.org/zh-CN/learn-chinese/happy-birthday-in-chinese/')
add('ko-birthday','ko','생일 축하합니다','생일 축하 노래',
    '생일 축하합니다\n생일 축하합니다\n사랑하는 {name}\n생일 축하합니다',
    {'생일':'birthday','축하합니다':'congratulate','사랑하는':'loving'},'https://www.kidkids.net/eduinfo_new/clips_list_sub.htm?lid=5&page=3')
add('ja-birthday','ja','ハッピーバースデー','英語の歌をカタカナで',
    'ハッピー バースデー トゥー ユー\nハッピー バースデー トゥー ユー\nハッピー バースデー ディア {name}\nハッピー バースデー トゥー ユー',
    {'ハッピー':'happy','バースデー':'birthday','トゥー':'to','ユー':'you','ディア':'dear'},'https://www.yumearu-ehon.com/rhymes/1321/','public-domain-transliteration')

mananitas_rows='''these|De här sakerna, feminin plural|These things, feminine plural|Demostrativo femenino plural: las cosas de aquí|Ces choses-ci, féminin pluriel|Diese Dinge, weibliche Mehrzahl|Ове ствари, женски род множине|这些事物，阴性复数|이것들을 뜻하는 여성 복수형|これらを表す女性複数形
are|Vara i nutid för flera|To be, present tense for more than one|Forma de ser para ellos o ellas|Être au présent pour plusieurs|Sein in der Gegenwart für mehrere|Бити у садашњости за множину|表示多个事物是|여럿에 대해 이다를 나타내요|複数のものが～である
thef|Bestämd artikel, feminin plural|Definite article, feminine plural|Artículo determinado femenino plural|Article défini féminin pluriel|Bestimmter Artikel, weibliche Mehrzahl|Одређени члан, женски род множине|阴性复数定冠词|여성 복수 정관사|女性複数の定冠詞
mornings|Små morgnar, här en morgonserenad|Little mornings, here a morning serenade|Diminutivo plural de mañana; aquí una serenata|Petits matins, ici une sérénade|Kleine Morgen, hier ein Morgenständchen|Мала јутра, овде јутарња серенада|小小的清晨，这里指清晨小夜曲|작은 아침들, 여기서는 아침 축하 노래|小さな朝、この歌では朝の祝い歌
that|Binder här en sak till vad någon gjorde|Links something to what someone did|Pronombre que enlaza lo anterior con una acción|Relie une chose à ce que quelqu’un faisait|Verbindet etwas mit einer vergangenen Handlung|Повезује нешто са радњом|连接前面的事物和后面的动作|앞의 대상을 뒤의 행동과 잇는 말|前のものを後の動作につなぐ語
sang|Brukade sjunga, i dåtid|Used to sing, in the past|Entonaba una canción, en pasado|Chantait autrefois|Sang früher regelmäßig|Некада је певао|过去常常唱|예전에 노래하곤 했다|昔よく歌っていた
them|Bestämd artikel, maskulin singular|Definite article, masculine singular|Artículo determinado masculino singular|Article défini masculin singulier|Bestimmter Artikel, männliche Einzahl|Одређени члан, мушки род једнине|阳性单数定冠词|남성 단수 정관사|男性単数の定冠詞
king|Manlig monark med krona|A male monarch with a crown|Monarca que lleva corona|Monarque masculin avec une couronne|Männlicher Monarch mit Krone|Мушки владар са круном|戴王冠的男性君主|왕관을 쓴 남성 군주|王冠をかぶる男性の君主
david|Biblisk kung som besegrade Goliat|The biblical king who defeated Goliath|Rey bíblico que venció a Goliat|Roi biblique qui a vaincu Goliath|Biblischer König, der Goliath besiegte|Библијски краљ који је победио Голијата|击败歌利亚的圣经国王|골리앗을 물리친 성경 속 왕|ゴリアテを倒した聖書の王
being|Vara, grundform|To be, infinitive|Verbo que expresa identidad, en infinitivo|Être, à l’infinitif|Sein, Grundform|Бити, основни облик|表示是的动词原形|이다를 뜻하는 동사 원형|～であるを表す動詞の原形
your|Tillhör personen jag talar med|Belonging to the person I speak to|Que pertenece a la persona con quien hablo|Qui appartient à la personne à qui je parle|Gehört der angesprochenen Person|Припада особи којој говорим|属于我对话的那个人|내가 말을 건네는 사람의 것|話しかけている相手のもの
saint|Helig person, här knuten till en namnsdag|A holy person, here linked to a name day|Persona santa; aquí relacionada con la onomástica|Personne sainte, ici liée à la fête du prénom|Heilige Person, hier beim Namenstag|Света особа, овде повезана са именданом|圣人，这里与命名日有关|성인, 여기서는 이름 축일과 관련돼요|聖人、ここでは名前の祝日に関係する
wesing|Vi framför en melodi med rösten|We make music with our voices|Nosotros entonamos una melodía|Nous produisons une mélodie avec la voix|Wir tragen eine Melodie mit der Stimme vor|Ми изводимо мелодију гласом|我们用声音唱出旋律|우리가 목소리로 가락을 불러요|私たちが声でメロディーを奏でる
wake|Sluta sova, en uppmaning|Stop sleeping, a command|Deja de dormir, una orden|Arrête de dormir, un ordre|Hör auf zu schlafen, eine Aufforderung|Престани да спаваш, заповест|停止睡觉的指令|잠에서 깨라는 말|眠るのをやめてという呼びかけ
my|Tillhör den som talar|Belonging to the speaker|Que pertenece a quien habla|Qui appartient à la personne qui parle|Gehört der sprechenden Person|Припада ономе ко говори|属于说话的人|말하는 사람의 것|話している人のもの
beloved|Ett ömt ord för den man älskar|An affectionate word for a loved one|Palabra cariñosa para una persona amada|Mot tendre pour une personne aimée|Zärtliches Wort für einen geliebten Menschen|Нежна реч за вољену особу|对心爱的人的亲切称呼|사랑하는 사람을 다정하게 부르는 말|愛する人への優しい呼び方
look|Använd ögonen, en uppmaning|Use your eyes, a command|Usa los ojos, una orden|Utilise tes yeux, un ordre|Benutze deine Augen, eine Aufforderung|Употреби очи, заповест|用眼睛看的指令|눈으로 보라는 말|目で見てという呼びかけ
already|Det har hänt före denna stund|It has happened before this moment|Ha ocurrido antes de este momento|Cela s’est produit avant ce moment|Es ist vor diesem Moment geschehen|Десило се пре овог тренутка|在此刻之前就发生了|지금보다 앞서 일어났음을 나타내요|今より前に起こったことを示す語
dawned|Morgonen blev ljus, i dåtid|Morning became light, in the past|Empezó a aparecer la luz del día|Le jour s’est levé|Der Morgen wurde hell|Свaнуло је|天亮了|날이 밝았다|夜が明けた
themp|Bestämd artikel, maskulin plural|Definite article, masculine plural|Artículo determinado masculino plural|Article défini masculin pluriel|Bestimmter Artikel, männliche Mehrzahl|Одређени члан, мушки род множине|阳性复数定冠词|남성 복수 정관사|男性複数の定冠詞
birds|Små djur med fjädrar och vingar|Little animals with feathers and wings|Animalitos con plumas y alas|Petits animaux à plumes et à ailes|Kleine Tiere mit Federn und Flügeln|Мале животиње са перјем и крилима|有羽毛和翅膀的小动物|깃털과 날개가 있는 작은 동물들|羽毛と翼がある小さな動物たち
theysing|De framför melodier med rösten|They make melodies with their voices|Ellos entonan melodías|Ils produisent des mélodies avec la voix|Sie tragen Melodien mit der Stimme vor|Они изводе мелодије гласом|它们用声音唱出旋律|그들이 목소리로 가락을 불러요|彼らが声でメロディーを奏でる
thefs|Bestämd artikel, feminin singular|Definite article, feminine singular|Artículo determinado femenino singular|Article défini féminin singulier|Bestimmter Artikel, weibliche Einzahl|Одређени члан, женски род једнине|阴性单数定冠词|여성 단수 정관사|女性単数の定冠詞
moon|Himlakroppen som kretsar runt jorden|The body that orbits Earth|El astro que gira alrededor de la Tierra|L’astre qui tourne autour de la Terre|Der Himmelskörper, der die Erde umkreist|Небеско тело које кружи око Земље|围绕地球运行的天体|지구 주위를 도는 천체|地球の周りを回る天体
self|Kort reflexivt pronomen|A short reflexive pronoun|Pronombre reflexivo de tercera persona|Court pronom réfléchi|Kurzes rückbezügliches Fürwort|Кратка повратна заменица|简短的反身代词|짧은 재귀 대명사|短い再帰代名詞
set|Gick ner bakom horisonten, om månen|Went below the horizon, about the moon|Se ocultó bajo el horizonte, dicho de la luna|S’est cachée sous l’horizon, pour la lune|Ging unter den Horizont, vom Mond gesagt|Зашао иза хоризонта, за месец|月亮落到地平线以下|달이 지평선 아래로 졌다|月が地平線の下に沈んだ'''
icons=['👉📦📦','👥＝','♀️📦📦','🌅🎶','🔗','🗣️🎶⏪','♂️📦','👑','👑🪨','＝','🫵🎁','😇','👥🎶','😴 → 👀','🙋🎁','❤️🧑','👀','⏱️✅','🌅','♂️📦📦','🐦🐦','🐦🎶','♀️📦','🌙','↩️','🌙 ↘️']
for row,symbol in zip(mananitas_rows.splitlines(),icons,strict=True):
    key,*values=row.split('|');assert len(values)==9
    glossary[key]={'direct':dict(zip(LANGS,values)),'picture':symbol}
add('es-mananitas','es','Las mañanitas','México · estrofa inicial y estribillo',
    'Estas son las mañanitas\nQue cantaba el rey David\nHoy por ser día de tu santo\nTe las cantamos a ti\nDespierta mi bien despierta\nMira que ya amaneció\nYa los pajarillos cantan\nLa luna ya se metió',
    {'Estas':'these','son':'are','las':'thef','mañanitas':'mornings','Que':'that','que':'that','cantaba':'sang','el':'them','rey':'king','David':'david','Hoy':'today','por':'because','ser':'being','día':'day','de':'of','tu':'your','santo':'saint','Te':'you','cantamos':'wesing','a':'to','ti':'you','Despierta':'wake','despierta':'wake','mi':'my','bien':'beloved','Mira':'look','ya':'already','Ya':'already','amaneció':'dawned','los':'themp','pajarillos':'birds','cantan':'theysing','La':'thefs','luna':'moon','se':'self','metió':'set'},
    'https://www.hymnary.org/text/que_linda_esta_la_manana','public-domain')
# In the fourth line las is an object pronoun (the songs), not an article.
glossary['themSongs']={'direct':dict(zip(LANGS,['Syftar tillbaka på sångerna','Refers back to the songs','Pronombre que se refiere a las canciones','Pronom qui reprend les chansons','Bezieht sich auf die Lieder','Односи се на песме','指代前面提到的歌曲','앞서 나온 노래들을 가리켜요','前に出た歌を指す代名詞'])),'picture':'🎶 ↩️'}
songs[-1]['lines'][3][1]['concept']='themSongs'
glossary['relation']={'direct':dict(zip(LANGS,['Visar sambandet mellan dagen och det som firas','Links the day to the occasion being celebrated','Enlaza el día con la ocasión que se celebra','Relie le jour à l’occasion célébrée','Verbindet den Tag mit dem gefeierten Anlass','Повезује дан са поводом славља','连接这一天和所庆祝的事情','날과 기념하는 일을 이어 주는 말','日と祝う事柄をつなぐ語'])),'picture':'📅 🔗 🎉'}
glossary['notice']={'direct':dict(zip(LANGS,['Binder här ihop uppmaningen att titta med det man ska lägga märke till','Links the instruction to look with what should be noticed','Conjunción que introduce lo que hay que observar','Relie l’invitation à regarder à ce qu’il faut remarquer','Verbindet die Aufforderung hinzusehen mit dem zu Bemerkenden','Повезује позив да погледамо са оним што треба приметити','连接看的指令和要注意的事情','보라는 말과 주목할 사실을 잇는 말','見るようにという呼びかけと気づく内容をつなぐ語'])),'picture':'👀 → 💡'}
songs[-1]['lines'][2][5]['concept']='relation'
songs[-1]['lines'][5][1]['concept']='notice'
out=Path('src/content/birthday');out.mkdir(parents=True,exist_ok=True)
(out/'songs.json').write_text(json.dumps(songs,ensure_ascii=False,indent=2)+'\n')
(out/'clues.json').write_text(json.dumps(glossary,ensure_ascii=False,indent=2)+'\n')
print(len(songs),'songs;',sum(sum(not t.get('name') for line in s['lines'] for t in line) for s in songs),'word rounds')
