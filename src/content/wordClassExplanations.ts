import type { ContentLanguage } from './validation';
import type { WordClass } from '@/utils/wordClassHelper';

// Short child-facing explanations. Foreign grammar examples are explicitly identified.
export const wordClassExplanations: Record<WordClass, Record<ContentLanguage, string>> = {
"pronoun": {"sv": "Pronomen används för att syfta på personer eller saker. I ”Maja läser. Hon ler.” syftar hon på Maja. Andra exempel är jag, du och vi.", "en": "Pronouns refer to people or things. In “Maya reads. She smiles.”, she refers to Maya. Other examples are I, you and we.", "sr": "Заменице упућују на лица или ствари. У „Маја чита. Она се смеје.” реч она упућује на Мају. Примери су и ја, ти и ми.", "de": "Pronomen verweisen auf Personen oder Dinge. In „Maja liest. Sie lächelt.“ verweist sie auf Maja. Weitere Beispiele: ich, du, wir.", "es": "Los pronombres se refieren a personas o cosas. En «Maya lee. Ella sonríe», ella se refiere a Maya. Otros ejemplos: yo, tú, nosotros.", "zh-Hans": "代词用来指代人或事物。例如：“小明在看书。他笑了。”中的“他”指小明。还有“我”“你”“我们”。", "ja": "代名詞は、人やものなどを指す言葉です。例えば「わたし」「あなた」「これ」です。相手の名前を使うほうが自然な場面もあります。", "ko": "대명사는 사람이나 사물을 가리키는 말이에요. 나, 저, 우리, 이것 등이 있어요. 상대와 상황에 맞는 표현을 골라요.", "fr": "Un pronom désigne une personne ou une chose. Dans « Maya lit. Elle sourit. », elle désigne Maya. Autres exemples : je, tu, nous.", "fi": "Pronomini viittaa henkilöön tai asiaan. Esimerkiksi lauseissa ”Maija lukee. Hän hymyilee.” sana hän viittaa Maijaan. Muita esimerkkejä ovat minä, sinä ja me."},
"conjunction": {"sv": "Konjunktioner binder ihop ord eller satser av samma slag. Exempel: katt och hund, te eller vatten, liten men stark.", "en": "Conjunctions link words or clauses. Examples: cats and dogs, tea or water, small but strong. Some introduce a dependent clause, such as because.", "sr": "Везници повезују речи или реченице. Примери: мачка и пас, чај или вода, мали али снажан.", "de": "Konjunktionen verbinden Wörter oder Sätze: Katze und Hund, Tee oder Wasser, klein aber stark. Bei weil steht das Verb im Nebensatz am Ende.", "es": "Las conjunciones unen palabras u oraciones: gato y perro, té o agua, pequeño pero fuerte. Porque introduce una causa.", "zh-Hans": "连词连接词语或分句。例如：猫和狗、茶或水。因为可以引出原因。", "ja": "接続詞は、前と後の文などをつなぐ言葉です。例えば「そして」「しかし」です。「パンと水」の「と」は助詞です。", "ko": "한국어에서는 그리고, 그러나 같은 연결 표현을 보통 접속 부사로 다뤄요. 조사나 어미와 구별해요.", "fr": "Les conjonctions relient des mots ou des propositions : chat et chien, thé ou eau, petit mais fort. Parce que introduit une cause.", "fi": "Konjunktio yhdistää sanoja tai lauseita. Esimerkkejä ovat kissa ja koira, tee tai vesi sekä pieni mutta vahva."},
"subjunction": {"sv": "Subjunktioner inleder bisatser. Exempel: Jag stannar hemma eftersom det regnar. Ordet eftersom förklarar orsaken.", "en": "A subordinating conjunction introduces a dependent clause: I stay home because it is raining.", "sr": "Подређени везник уводи зависну реченицу: Остајем код куће јер пада киша.", "de": "Eine Subjunktion leitet einen Nebensatz ein: Ich bleibe zu Hause, weil es regnet. Das Verb steht am Ende.", "es": "Una conjunción subordinante introduce una oración subordinada: Me quedo en casa porque llueve.", "zh-Hans": "从属连词引出从句或表示分句间的关系。例如：因为下雨，我留在家里。", "ja": "従属節を導く表現です。日本語では接続助詞なども使います。「雨が降るので、家にいます」が例です。", "ko": "종속절을 연결하는 표현이에요. 한국어에서는 연결 어미 등으로 나타내요. 비가 와서 집에 있어요.", "fr": "Une conjonction de subordination introduit une proposition subordonnée : Je reste à la maison parce qu’il pleut.", "fi": "Alistuskonjunktio aloittaa sivulauseen. Esimerkiksi: Jään kotiin, koska sataa. Sana koska kertoo syyn."},
"numeral": {"sv": "Räkneord anger antal eller ordning. Två anger antal; andra anger ordning. Här skriver du talen med bokstäver.", "en": "Numerals express number or order: two and second. Here you spell numbers in words.", "sr": "Бројеви означавају количину или редослед: два и други. Овде бројеве пишеш речима.", "de": "Zahlwörter geben Anzahl oder Reihenfolge an: zwei und zweite. Hier schreibst du Zahlen als Wörter.", "es": "Los numerales expresan cantidad u orden: dos y segundo. Aquí escribes los números con palabras.", "zh-Hans": "数词表示数目或顺序，例如二、第二。注意：两本书中的“两”和二不能总是互换。", "ja": "数詞は数などを表す言葉です。例えば「いち」「に」です。数えるものによって助数詞や読み方が変わります。", "ko": "수사는 수량이나 순서를 나타내요. 일·이와 하나·둘이라는 두 수 체계가 있어요. 이 숫자 연습에서는 일·이 계열을 써요.", "fr": "Les numéraux expriment un nombre ou un ordre : deux et deuxième. Ici, tu écris les nombres en lettres.", "fi": "Lukusana ilmaisee määrää tai järjestystä. Kaksi kertoo määrän ja toinen järjestyksen. Tässä luvut kirjoitetaan sanoina."},
"adnominal": {"sv": "I japanska och koreanska finns ord som står direkt före substantiv. Japanska この本 och koreanska 이 책 betyder den här boken.", "en": "Japanese and Korean have words that directly modify nouns: この本 and 이 책 mean this book.", "sr": "У јапанском и корејском постоје речи које стоје непосредно испред именице: この本 и 이 책 значе ова књига.", "de": "Japanisch und Koreanisch haben Wörter direkt vor Nomen: この本 und 이 책 bedeuten dieses Buch.", "es": "En japonés y coreano hay palabras que modifican directamente al sustantivo: この本 e 이 책 significan este libro.", "zh-Hans": "日语连体词和韩语冠形词直接修饰名词。例如：この本、이 책，意思是这本书。", "ja": "連体詞は名詞を修飾します。例えば「この本」の「この」、「大きな木」の「大きな」です。", "ko": "관형사는 체언 앞에서 꾸며 주는 말이에요. 이 책의 이, 새 옷의 새가 그 예예요. 형용사와 구별해요.", "fr": "En japonais et en coréen, certains mots modifient directement le nom : この本 et 이 책 signifient ce livre.", "fi": "Japanissa ja koreassa on sanoja, jotka määrittävät suoraan substantiivia. Japanin この本 ja korean 이 책 tarkoittavat tätä kirjaa."},

  "substantiv": {
    "sv": "Ett substantiv är ett ord för en sak, ett djur, en person, en plats eller en känsla. Till exempel: boll, katt, lärare och glädje.",
    "en": "A noun names a thing, animal, person, place or feeling. For example: ball, cat, teacher and joy.",
    "sr": "Именица именује ствар, животињу, особу, место или осећање. На пример: лопта, мачка, учитељ и радост.",
    "de": "Ein Substantiv nennt ein Ding, ein Tier, eine Person, einen Ort oder ein Gefühl. Zum Beispiel: Ball, Katze, Schule und Freude. Substantive schreibt man groß.",
    "es": "Un sustantivo nombra una cosa, un animal, una persona, un lugar o un sentimiento. Por ejemplo: pelota, gato, escuela y alegría.",
    "zh-Hans": "名词是事物、动物、人物、地点或感受的名称。例如：球、猫、老师、学校、快乐。",
    "ja": "名詞は、もの・動物・人・場所などの名前を表す言葉です。例えば「ボール」「ねこ」「先生」「学校」です。",
    "ko": "명사는 사물, 동물, 사람, 장소 등의 이름을 나타내는 말이에요. 예를 들면 공, 고양이, 선생님, 학교가 있어요.",
    "fr": "Un nom désigne une chose, un animal, une personne, un lieu ou un sentiment. Par exemple : ballon, chat, école et joie.",
    "fi": "Substantiivi nimeää esineen, eläimen, henkilön, paikan tai tunteen. Esimerkkejä ovat pallo, kissa, opettaja ja ilo."
  },
  "adjektiv": {
    "sv": "Ett adjektiv beskriver hur någon eller något är. Till exempel: en röd boll, en stor hund och ett glatt barn.",
    "en": "An adjective describes someone or something. For example: a red ball, a big dog and a happy child.",
    "sr": "Придев описује какво је нешто или неко. На пример: црвена лопта, велики пас и срећно дете.",
    "de": "Ein Adjektiv beschreibt, wie jemand oder etwas ist. Zum Beispiel: Der Ball ist rot, der Hund ist groß und das Kind ist fröhlich.",
    "es": "Un adjetivo dice cómo es alguien o algo. Por ejemplo: una pelota roja, un perro grande y una niña contenta.",
    "zh-Hans": "形容词说明人或事物是什么样的。例如：红色的球、大大的房子、开心的孩子。",
    "ja": "ものの様子や気持ちを表します。イ形容詞は「大きい犬」の「大きい」、ナ形容詞は「静かな部屋」の「静か」です。名詞につなぐ形に気をつけましょう。",
    "ko": "형용사는 모습이나 상태, 느낌을 나타내는 말이에요. 예를 들면 빨갛다, 크다, 기쁘다가 있어요.",
    "fr": "Un adjectif décrit une personne, un animal ou une chose. Par exemple : une balle rouge, un grand chien et un enfant joyeux.",
    "fi": "Adjektiivi kuvailee, millainen joku tai jokin on. Esimerkkejä ovat punainen pallo, suuri koira ja iloinen lapsi."
  },
  "verb": {
    "sv": "Ett verb berättar vad någon gör eller vad som händer. Det kan också beskriva ett tillstånd. Till exempel: springa, sova och vara.",
    "en": "A verb tells us what someone does, what happens or how something is. For example: run, sleep and be.",
    "sr": "Глагол говори шта неко ради, шта се дешава или у каквом је стању. На пример: трчати, спавати и бити.",
    "de": "Ein Verb sagt, was jemand tut, was geschieht oder wie etwas ist. Zum Beispiel: laufen, schlafen und sein.",
    "es": "Un verbo expresa lo que alguien hace, lo que sucede o un estado. Por ejemplo: correr, dormir y estar.",
    "zh-Hans": "动词表示动作或行为等。例如：跑、吃、睡觉。想一想：小猫在做什么？小猫在睡觉。",
    "ja": "動詞は、動きや、ものがあることなどを表す言葉です。例えば「走る」「食べる」「いる」です。",
    "ko": "동사는 움직임이나 행동 등을 나타내는 말이에요. 예를 들면 달리다, 먹다, 자다가 있어요.",
    "fr": "Un verbe indique une action ou un état. Par exemple : courir, dormir et être. Dans « Le chat dort », le verbe est « dort ».",
    "fi": "Verbi kertoo tekemisestä, tapahtumisesta tai olemisesta. Esimerkkejä ovat juosta, nukkua ja olla."
  },
  "adverb": {
    "sv": "Ett adverb kan berätta hur, när eller var något händer. Till exempel: hon springer snabbt, vi kommer snart och katten är här.",
    "en": "An adverb can tell us how, when or where something happens. For example: she runs quickly, we arrive soon and the cat is here.",
    "sr": "Прилог може да каже како, када или где се нешто дешава. На пример: трчи брзо, долази сутра и чека овде.",
    "de": "Ein Adverb kann sagen, wie, wann oder wo etwas geschieht. Zum Beispiel: gern, morgen und hier. Wir spielen morgen hier.",
    "es": "Un adverbio puede decir cómo, cuándo o dónde sucede algo. Por ejemplo: canta bien, viene mañana y espera aquí.",
    "zh-Hans": "副词常放在动词或形容词前面，补充说明。例如：“慢慢走”中的“慢慢”，“很高”中的“很”。",
    "ja": "副詞は、動きや様子をもっと詳しくする言葉です。例えば「ゆっくり歩く」の「ゆっくり」、「とても大きい」の「とても」です。",
    "ko": "부사는 움직임이나 상태를 더 자세히 설명해요. '빨리 달려요'의 '빨리', '아주 커요'의 '아주'가 그 예예요.",
    "fr": "Un adverbe peut préciser comment, quand ou où quelque chose se passe. Par exemple : elle court vite, il vient demain et tu restes ici.",
    "fi": "Adverbi voi kertoa, miten, milloin tai missä jotakin tapahtuu. Esimerkiksi: hän juoksee nopeasti, tulee huomenna ja odottaa täällä."
  },
  "preposition": {
    "sv": "En preposition visar hur något hör ihop med något annat, till exempel var något finns. Exempel: på bordet, under stolen och i väskan.",
    "en": "A preposition shows a relationship, such as where something is. For example: on the table, under the chair and in the bag.",
    "sr": "Предлог показује однос између речи, на пример где се нешто налази. Примери: на столу, испод столице и у торби.",
    "de": "Eine Präposition zeigt eine Beziehung, zum Beispiel wo etwas ist. Beispiele: auf dem Tisch, unter dem Stuhl und in der Tasche.",
    "es": "Una preposición relaciona palabras. Puede indicar un lugar o una dirección. Por ejemplo: en la caja, bajo la mesa y hacia la escuela.",
    "zh-Hans": "介词常和后面的词一起说明地点、对象等。例如：“在学校学习”中的“在”，“给朋友写信”中的“给”。",
    "ja": "英語などの前置詞は、名詞の前に置いて関係を表します。例えば in the box の in です。日本語では「箱の中に」のように表します。",
    "ko": "영어 등의 전치사는 명사 앞에서 위치나 관계를 나타내요. 예를 들어 in the box의 in이에요. 한국어로는 '상자 안에'처럼 표현해요.",
    "fr": "Une préposition relie des mots. Elle peut indiquer un lieu ou une direction. Par exemple : dans le sac, sous la table et vers l’école.",
    "fi": "Prepositio ilmaisee sanojen välistä suhdetta esimerkiksi englannissa. Se voi kertoa paikasta tai suunnasta, kuten in the bag ja under the table."
  },
  "interjection": {
    "sv": "En interjektion är ett utrop eller en hälsning. Den kan visa en känsla. Till exempel: oj, aj, hurra och hej!",
    "en": "An interjection is a short exclamation or greeting. It can show a feeling. For example: oh, ouch, hooray and hello!",
    "sr": "Узвик је кратка реч којом изражавамо осећање или се оглашавамо. На пример: јао, ох и ура!",
    "de": "Eine Interjektion ist ein kurzer Ausruf. Sie kann ein Gefühl zeigen. Zum Beispiel: oh, aua und hurra!",
    "es": "Una interjección expresa una emoción o una reacción. Por ejemplo: ¡ay!, ¡oh! y ¡uf!",
    "zh-Hans": "叹词可以表达惊讶、疼痛等感受。例如：哇！哎哟！哦！",
    "ja": "感動詞は、驚きや返事、あいさつなどを表す言葉です。例えば「わあ」「はい」「こんにちは」です。",
    "ko": "감탄사는 놀람이나 느낌, 대답 등을 나타내는 말이에요. 예를 들면 와, 아야, 네가 있어요.",
    "fr": "Une interjection est un petit mot qui exprime une émotion ou une réaction. Par exemple : oh ! aïe ! ouf !",
    "fi": "Interjektio on huudahdus tai tervehdys, joka voi ilmaista tunnetta tai reaktiota. Esimerkkejä ovat oi, ai, hurraa ja hei."
  },
  "particle": {
    "sv": "En partikel är ett litet ord som kan ändra betydelsen eller visa hur ord hör ihop. I ”tyck om” hör ”om” till verbet. I ”ät upp” hör ”upp” till verbet.",
    "en": "A particle is a small word that helps build meaning. For example: up in eat up and off in take off. These words work with the verb.",
    "sr": "Речца је мала реч која додаје значење реченици. На пример: „не” у „Не спавам” и „ли” у „Да ли долазиш?”.",
    "de": "Eine Partikel ist ein kleines Wort, das eine Aussage verändern oder betonen kann. Zum Beispiel: sehr in „sehr schön“ und nur in „nur ein Ball“.",
    "es": "Una partícula es una palabra pequeña que ayuda a construir el significado. Su función cambia según la lengua. En inglés, up forma parte de eat up: comerlo todo.",
    "zh-Hans": "助词帮助词语连接，也能补充意思。例如：“我的书”中的“的”，“吃了饭”中的“了”。",
    "ja": "助詞は、言葉と言葉の関係などを表します。例えば「ねこがいる」の「が」、「パンを食べる」の「を」です。",
    "ko": "조사는 다른 말 뒤에 붙어 그 말의 역할이나 뜻을 나타내요. '고양이가'의 '가', '빵을'의 '을', '학교에서'의 '에서'가 그 예예요.",
    "fr": "Une particule est un petit mot qui aide à construire le sens. Son rôle dépend de la langue. En anglais, up dans eat up indique qu’on mange tout.",
    "fi": "Partikkeli on pieni sana, joka täydentää merkitystä tai osoittaa sanojen suhteita. Sen tehtävä vaihtelee kielittäin."
  },
  "determiner": {
    "sv": "Ett bestämningsord hjälper oss att förstå vilken sak eller hur många vi menar. Till exempel: denna bok, min boll och några äpplen.",
    "en": "A determiner helps show which thing or how many we mean. For example: this book, my ball and some apples.",
    "sr": "Детерминатив помаже да разумемо на шта или на колико нечега мислимо. На пример: ова књига, моја лопта и неколико јабука.",
    "de": "Ein Determinativ steht bei einem Substantiv und hilft zu zeigen, was gemeint ist. Zum Beispiel: dieses Buch, mein Ball und einige Äpfel.",
    "es": "Un determinante acompaña a un sustantivo y ayuda a saber de qué hablamos. Por ejemplo: este libro, mi pelota y algunas manzanas.",
    "zh-Hans": "限定词帮助说明指的是哪一个或多少个。例如：“这本书”中的“这”，“那些苹果”中的“那些”。不同语言的分类可能不同。",
    "ja": "限定詞は、英語などで、どれを指すかを名詞と一緒に示す言葉です。例えば this book の this です。日本語では「この本」と言います。",
    "ko": "한정사는 영어 등에서 명사와 함께 쓰여 무엇을 가리키는지 알려 줘요. this book의 this가 그 예예요. 한국어로는 '이 책'이라고 해요.",
    "fr": "Un déterminant accompagne un nom et aide à savoir de quoi on parle. Par exemple : ce livre, mon ballon et quelques pommes.",
    "fi": "Määrite auttaa kertomaan, mistä tai kuinka monesta asiasta puhutaan. Esimerkkejä ovat tämä kirja, minun palloni ja muutamat omenat."
  },
  "classifier": {
    "sv": "Vissa språk använder särskilda måttord när man räknar. På kinesiska betyder 三只猫 tre katter. 只 är måttordet som här används för katter.",
    "en": "Some languages use classifiers when counting things. In Chinese, 三只猫 means three cats. 只 is the classifier used here for cats.",
    "sr": "Неки језици користе класификаторе при бројању. На кинеском 三只猫 значи три мачке. 只 је класификатор који се овде користи за мачке.",
    "de": "Manche Sprachen verwenden Zählwörter beim Zählen. Auf Chinesisch bedeutet 三只猫 drei Katzen. 只 ist hier das Zählwort für Katzen.",
    "es": "Algunas lenguas usan clasificadores al contar. En chino, 三只猫 significa tres gatos. 只 es el clasificador que se usa aquí para los gatos.",
    "zh-Hans": "量词和数字一起表示人或事物的数量。例如：一只猫、两本书、三杯水。“只”“本”“杯”都是量词。",
    "ja": "助数詞は、数えるものに合わせて数字につける言葉です。例えば「ねこ三匹」「本二冊」「水一杯」の「匹」「冊」「杯」です。",
    "ko": "분류사는 수와 함께 쓰여 무엇을 세는지 나타내요. 고양이 세 마리, 책 두 권, 물 한 잔에서 마리, 권, 잔이 그 예예요.",
    "fr": "Certaines langues utilisent des classificateurs pour compter. En chinois, 三只猫 signifie trois chats. 只 est le classificateur utilisé ici pour les chats.",
    "fi": "Joissakin kielissä käytetään luokittelusanoja laskettaessa. Kiinan 三只猫 tarkoittaa kolmea kissaa, ja 只 on tässä kissojen luokittelusana."
  },
  "tempus": {
    "sv": "Tempus hjälper oss att visa när något händer. Till exempel: jag leker nu, jag lekte i går och jag ska leka i morgon. Titta på hur verbet används.",
    "en": "Tense helps show when something happens. For example: I play now, I played yesterday and I will play tomorrow. Look at how the verb changes.",
    "sr": "Глаголско време показује када се нешто дешава. На пример: сада се играм, јуче сам се играо и сутра ћу се играти.",
    "de": "Zeitformen helfen zu zeigen, wann etwas geschieht. Zum Beispiel: Ich spiele jetzt. Ich habe gestern gespielt. Ich werde morgen spielen.",
    "es": "Los tiempos verbales ayudan a indicar cuándo sucede algo. Por ejemplo: hoy juego, ayer jugué y mañana jugaré.",
    "zh-Hans": "我们可以用时间词说明事情什么时候发生。例如：我昨天玩、我今天玩、我明天玩。汉语的动词不会像英语那样随时态变形。",
    "ja": "動詞の形や時を表す言葉で、いつのことかを伝えます。例えば「昨日遊んだ」「今日遊ぶ」「明日遊ぶ」です。",
    "ko": "동사의 형태와 시간 표현으로 언제 일어나는 일인지 알려 줘요. 예를 들면 어제 놀았어요, 지금 놀아요, 내일 놀 거예요.",
    "fr": "Le temps du verbe aide à dire quand une action se passe. Par exemple : aujourd’hui je joue, hier j’ai joué et demain je jouerai.",
    "fi": "Aikamuoto kertoo, milloin jotakin tapahtuu. Esimerkiksi: leikin nyt, leikin eilen ja leikin huomenna. Tarkkaile verbin muotoa ja ajanilmauksia."
  },
  "särskrivning": {
    "sv": "Ett sammansatt ord består av flera ord som satts ihop. På svenska skriver vi till exempel fot + boll som fotboll. Ett mellanrum kan ändra betydelsen!",
    "en": "In this Swedish exercise, join words that belong together. For example: fot + boll becomes fotboll, meaning football. A misplaced space can change the meaning.",
    "sr": "У овој шведској вежби спајамо речи које чине једну реч. На пример: fot + boll постаје fotboll, што значи фудбал. Размак може променити значење!",
    "de": "In dieser schwedischen Übung verbindest du Wörter. Zum Beispiel: fot + boll wird fotboll, also Fußball. Ein falsches Leerzeichen kann die Bedeutung ändern.",
    "es": "En este ejercicio de sueco unimos palabras. Por ejemplo: fot + boll forma fotboll, que significa fútbol. Un espacio puede cambiar el significado.",
    "zh-Hans": "这个瑞典语练习要把词正确地连写。例如：fot + boll 组成 fotboll，意思是足球。多加空格可能改变意思。",
    "ja": "このスウェーデン語の練習では、言葉をつなげて一つの単語にします。例えば fot + boll は fotboll（サッカー）です。空白で意味が変わることがあります。",
    "ko": "이 스웨덴어 연습에서는 낱말을 붙여 써요. fot + boll은 fotboll(축구)이 돼요. 잘못 띄어 쓰면 뜻이 달라질 수 있어요.",
    "fr": "Dans cet exercice de suédois, on assemble des mots. Par exemple : fot + boll donne fotboll, qui signifie football. Une espace peut changer le sens.",
    "fi": "Tässä ruotsin harjoituksessa yhdistetään yhteen kuuluvat sanat. Esimerkiksi fot + boll muodostaa sanan fotboll. Välilyönti voi muuttaa merkityksen."
  },
  "open compound": {
    "sv": "I engelskan kan två ord med ett mellanrum tillsammans bilda ett begrepp. Till exempel: ice cream betyder glass och post office betyder postkontor.",
    "en": "An open compound has separate words that together name one thing or idea. For example: ice cream, post office and living room.",
    "sr": "У енглеском две одвојене речи могу заједно означавати један појам. На пример: ice cream значи сладолед, а post office пошта.",
    "de": "Im Englischen können getrennte Wörter zusammen einen Begriff bilden. Zum Beispiel: ice cream bedeutet Eis, post office bedeutet Postamt.",
    "es": "En inglés, varias palabras separadas pueden nombrar una sola cosa. Por ejemplo: ice cream significa helado y post office significa oficina de correos.",
    "zh-Hans": "英语中，有些词组分开写，却一起表示一个事物。例如：ice cream（冰淇淋）、post office（邮局）。",
    "ja": "英語には、間に空白を入れて書く複合語があります。例えば ice cream（アイスクリーム）、post office（郵便局）です。",
    "ko": "영어에는 여러 단어를 띄어 써서 하나의 뜻을 나타내는 말이 있어요. ice cream(아이스크림), post office(우체국)가 그 예예요.",
    "fr": "En anglais, plusieurs mots séparés peuvent désigner une seule chose. Par exemple : ice cream signifie glace et post office signifie bureau de poste.",
    "fi": "Englannissa erilleen kirjoitetut sanat voivat muodostaa yhden käsitteen. Esimerkiksi ice cream tarkoittaa jäätelöä ja post office postitoimistoa."
  },
  "hyphenated compound": {
    "sv": "I engelskan skrivs vissa sammansättningar med bindestreck. Till exempel: mother-in-law betyder svärmor. Bindestrecken binder ihop delarna.",
    "en": "Some English compounds use hyphens to join their parts. For example: mother-in-law and merry-go-round. The little lines keep the parts together.",
    "sr": "Неке енглеске сложенице пишу се са цртицама. На пример: mother-in-law и merry-go-round. Цртице повезују делове.",
    "de": "Manche englischen Zusammensetzungen haben Bindestriche. Zum Beispiel: mother-in-law bedeutet Schwiegermutter. Die Striche verbinden die Teile.",
    "es": "Algunas palabras compuestas inglesas llevan guiones. Por ejemplo: mother-in-law significa suegra. Los guiones unen sus partes.",
    "zh-Hans": "英语中，有些复合词用连字符连接。例如：mother-in-law（岳母或婆婆）、merry-go-round（旋转木马）。",
    "ja": "英語には、ハイフンでつなぐ複合語があります。例えば mother-in-law（義理の母）、merry-go-round（メリーゴーラウンド）です。",
    "ko": "영어에는 붙임표로 연결하는 합성어가 있어요. mother-in-law(시어머니 또는 장모님), merry-go-round(회전목마)가 그 예예요.",
    "fr": "Certains mots composés anglais utilisent des traits d’union. Par exemple : mother-in-law signifie belle-mère. Les traits relient les différentes parties.",
    "fi": "Joissakin englannin yhdyssanoissa osat yhdistetään yhdysmerkeillä. Esimerkkejä ovat mother-in-law ja merry-go-round."
  },
  "closed compound": {
    "sv": "I engelskan skrivs vissa sammansättningar som ett enda ord. Till exempel: tooth + brush blir toothbrush, som betyder tandborste.",
    "en": "A closed compound joins words without a space. For example: tooth + brush makes toothbrush, and sun + flower makes sunflower.",
    "sr": "Неке енглеске сложенице пишу се као једна реч. На пример: tooth + brush даје toothbrush, што значи четкица за зубе.",
    "de": "Manche englischen Zusammensetzungen schreibt man zusammen. Zum Beispiel: tooth + brush wird toothbrush, also Zahnbürste.",
    "es": "Algunas palabras compuestas inglesas se escriben sin espacios. Por ejemplo: tooth + brush forma toothbrush, que significa cepillo de dientes.",
    "zh-Hans": "英语中，有些复合词连在一起写，中间没有空格。例如：tooth + brush 组成 toothbrush（牙刷）。",
    "ja": "英語には、空白を入れずにつなげる複合語があります。例えば tooth + brush は toothbrush（歯ブラシ）になります。",
    "ko": "영어에는 단어들을 붙여 쓰는 합성어가 있어요. tooth + brush는 toothbrush(칫솔)가 돼요. 중간에 빈칸을 넣지 않아요.",
    "fr": "Certains mots composés anglais s’écrivent sans espace. Par exemple : tooth + brush donne toothbrush, qui signifie brosse à dents.",
    "fi": "Englannissa jotkin yhdyssanat kirjoitetaan ilman välilyöntiä. Esimerkiksi tooth + brush muodostaa sanan toothbrush eli hammasharja."
  }
};

export const learningGoalLabels: Partial<Record<WordClass, Record<ContentLanguage, string>>> = {
  "tempus": {
    "sv": "Tempus",
    "en": "Tense",
    "sr": "Глаголско време",
    "de": "Zeitformen",
    "es": "Tiempos verbales",
    "zh-Hans": "时间表达",
    "ja": "時の表し方",
    "ko": "시제",
    "fr": "Temps verbaux",
    "fi": "Aikamuodot"
  },
  "särskrivning": {
    "sv": "Sammansatta ord",
    "en": "Swedish compounds",
    "sr": "Шведске сложенице",
    "de": "Schwedische Zusammensetzungen",
    "es": "Palabras compuestas suecas",
    "zh-Hans": "瑞典语复合词",
    "ja": "スウェーデン語の複合語",
    "ko": "스웨덴어 합성어",
    "fr": "Mots composés suédois",
    "fi": "Ruotsin yhdyssanat"
  },
  "open compound": {
    "sv": "Öppen sammansättning",
    "en": "Open compound",
    "sr": "Отворена сложеница",
    "de": "Offene Zusammensetzung",
    "es": "Compuesto abierto",
    "zh-Hans": "分写复合词",
    "ja": "空白のある複合語",
    "ko": "띄어 쓰는 합성어",
    "fr": "Composé avec espaces",
    "fi": "Erilleen kirjoitettava yhdyssana"
  },
  "hyphenated compound": {
    "sv": "Sammansättning med bindestreck",
    "en": "Hyphenated compound",
    "sr": "Сложеница са цртицом",
    "de": "Zusammensetzung mit Bindestrich",
    "es": "Compuesto con guion",
    "zh-Hans": "带连字符的复合词",
    "ja": "ハイフンのある複合語",
    "ko": "붙임표가 있는 합성어",
    "fr": "Composé avec traits d’union",
    "fi": "Yhdysmerkillinen yhdyssana"
  },
  "closed compound": {
    "sv": "Sluten sammansättning",
    "en": "Closed compound",
    "sr": "Затворена сложеница",
    "de": "Geschlossene Zusammensetzung",
    "es": "Compuesto cerrado",
    "zh-Hans": "连写复合词",
    "ja": "空白のない複合語",
    "ko": "붙여 쓰는 합성어",
    "fr": "Composé sans espaces",
    "fi": "Yhteen kirjoitettava yhdyssana"
  }
};

