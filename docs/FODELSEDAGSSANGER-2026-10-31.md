# Födelsedagssånger – ord för ord

Användaren aktiverade denna punkt före fortsatt ordutbyggnad och bad om välkända lokala födelsedagssånger samt flera varianter där sådana finns. Ingen statistisk rangordning av popularitet påstås.

## Levererat i koden

- Ny menyknapp i vanliga ordspelet och lazy-laddad sida `/fodelsedag`.
- Ett ord löses med befintligt tangentbord. Korrekt färdigt ord läggs omedelbart till sången. Nästa-knappen börjar nästa ord och nollställer endast dess bokstäver. Upprepningar är separata omgångar.
- Sång-/ledtrådsspråk är oberoende. Befintliga nio språk och flaggväljare återanvänds. Språkbyte startar första tillgängliga sången från början; ledtrådsspråkbyte bevarar framsteg.
- Texten byggs i rätt ordning och med radbrytningar. Framtida ord visas inte i uppbyggnaden. Kinesiska övningsord segmenteras manuellt (t.ex. 生日), medan färdig text inte får extra mellanslag. Japanska övar den vanliga engelska sången transkriberad till katakana, tydligt märkt.
- Namnplatser fylls från ett lokalt fält, standard Alex. Namnet visas automatiskt när föregående ord är löst och blir inte ett extra ord som barnet måste gissa. Inga uppgifter skickas eller lagras på server.
- Direkt betydelseledtråd på alla nio språk för varje ord; alternativ bildledtråd använder symboler. Detta är inte en separat modersmålsattesterad vag textledtråd. Ordformen i sången bevaras även när ledtråden beskriver grundbetydelsen.
- Visa en bokstav visas bara när minst två bokstavsfält återstår. Fel bokstav ger återkoppling, inte förlust av hela sången.
- Slutförd sång visar hela den valda versionen och kan startas om. Ljudspelaren visas endast när en verklig rättighetsdokumenterad ljudkälla finns. Alla audio-fält är nu null: ingen sånginspelning, talsyntes eller påhittad ljudlänk läggs in som ersättning.

## Urval: 17 sånger/textvarianter, 423 ordomgångar

| Språk | Spelbart urval |
|---|---|
| Svenska | Ja må han leva / Ja må hon leva, traditionell grundvers |
| Engelska | Happy Birthday to You; For he's / she's a Jolly Good Fellow, brittisk version |
| Tyska | Hoch soll er leben / Hoch soll sie leben |
| Franska | Joyeux anniversaire; Bonne fête à toi (Québec) |
| Spanska | Cumpleaños feliz, två vanliga textvarianter; Las mañanitas, inledningsvers och refräng (Mexiko) |
| Serbiska | Данас нам је диван дан, pojk-/flickvariant i kyrilliska |
| Kinesiska | 祝你生日快乐, den vanliga frasen fyra gånger |
| Koreanska | 생일 축하합니다, kort standardversion med namnplats |
| Japanska | ハッピーバースデー, engelska standardtexten med katakana och namnplats |

Hela den valda kortversionen spelas; t.ex. Las mañanitas anges uttryckligen som inledningsvers plus refräng, inte som samtliga verser i alla traditioner. Könsvarianter är varianter av samma sång och räknas inte som helt olika kompositioner.

## Källor och rättighetsavgränsning

Sångernas `source` och `rights` finns i songs.json. Materialet bygger på traditionella originaltexter eller det fria engelska originalet; moderna arrangemang, moderna översättningar och inspelningar kopieras inte. Klassningen traditional är källornas uppgift, inte ett formellt juridiskt intyg. Författarskap och inspelningsrätt får inte blandas ihop.

- Svenskt visarkiv/Musikverket: https://katalog.visarkiv.se/lib/views/visolat/ShowRecord.aspx?id=1365071 och https://musikverket.se/wp-content/uploads/2018/11/DANIELSO.pdf (traditionell text/melodi och historik).
- Happy Birthday: https://hymnary.org/text/happy_birthday_to_you och https://www.wipo.int/en/web/wipo-magazine/articles/in-the-courts-court-confirms-legal-status-of-happy-birthday-to-you-55581 ; EU-tidsperspektivet: https://anwaltauskunft.de/themenwelten/happy-birthday-bekanntester-song-der-welt-jetzt-rechtefrei/ .
- Jolly Good Fellow: https://www.lieder-archiv.de/for_he_is_a_jolly_good_fellow-notenblatt_700100.html och https://singpraises.net/texts/5150/for-hes-a-jolly-good-fellow?lang=eng .
- Tysk traditionell sång: https://www.deutschland-lese.de/streifzuege/lieder/geburtstagslieder/hoch-soll-er-leben/ .
- Franska traditionella ord: https://portenotes.lacultureataporte.fr/guitare/repertoire/joyeux-anniversaire ; Québec-varianten: https://www.omniglot.com/songs/multilingual/birthday/french.htm .
- Spanska varianter: https://www.omniglot.com/songs/multilingual/birthday/spanish.htm ; Las mañanitas: https://www.hymnary.org/text/que_linda_esta_la_manana (public domain), https://www.whistlefritz.com/las-mananitas/?lang=es (vald traditionell textvariant), https://databases.lib.utk.edu/songdb/songdb.php?title=LAS+MANANITAS&word=0 (anonym folkvisa). Den moderna notsättningen/arrangemanget används inte.
- Serbiska: https://pevajsasandrom.bandcamp.com/track/danas-nam-je-divan-dan-ro-endanska-za-de-ake-2 och https://pevajsasandrom.bandcamp.com/track/danas-nam-je-divan-dan-ro-endanska-za-devoj-ice anger traditionell musik/text. Deras inspelning och arrangemang används inte.
- Kinesiska: https://studycli.org/zh-CN/learn-chinese/happy-birthday-in-chinese/ beskriver den vanliga födelsedagsfrasen upprepad fyra gånger.
- Koreanska kortversionen skiljs från moderna tillägg i artistversioner. Traditionell/okänd text anges i barnmusikkatalogerna https://www.kidkids.net/eduinfo_new/clips_list_sub.htm?lid=5&page=3 och https://music.bugs.co.kr/track/30638413 . Ingen inspelning används.
- Japanska: https://www.yumearu-ehon.com/rhymes/1321/ visar engelska standardtextens användning. Endast egen katakana-transkription av den fria engelska texten används; sidans moderna japanska sångtext och media kopieras inte.

`pending.json` bevarar ytterligare efterfrågade kandidater utan deras skyddade sångtexter. Den vanliga tyska Zum Geburtstag viel Glück tillskrivs Egon L. Frauenberger av musikförlag och får därför inte automatiskt klassas fri bara för att melodin/engelska originalet är fritt.

## Verifiering och kvarvarande arbete

- Åtta riktade Vitest-test: successiv visning, upprepningar/namnplatser, kinesisk segmentering, alla nio språks ledtrådar och nåbara tangentbordstecken, apostrof, verklig tangentbordsinteraktion och återställning, skydd mot gissningar från namninput, språkbyte med oberoende ledtrådsspråk samt fullföljd sång och omstart.
- TypeScript-kontroll för appen passerar (`tsc --noEmit -p tsconfig.app.json`).
- Separat produktionsbygge av födelsedagssidan med dess riktiga komponentberoenden. Detta ersätter inte hela appens innehållsbygge/PWA-bygge eller visuell granskning av den publicerade sidan.
- Befintlig ordkatalog, ordnivåer och granskningssignaturer är orörda. De 423 sångomgångarna ska inte adderas till katalogens antal granskade ord.
- Full sånguppspelning återstår: skaffa eller skapa inspelningar med rätt att använda både underliggande verk och inspelning, språkgranska uttal och kontrollera mobiluppspelning. Betalda licenser har inte köpts och inga meddelanden har skickats till rättighetshavare.
- Inga garantier om modersmålsgranskning; slutlig språklig och visuell genomgång återstår, inklusive svenska ålderdomliga ord och lokala sångvarianter.
- Endast sparande till GitHub main, ingen Lovable-AI eller publicering.
