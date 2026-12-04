import type {ContentLanguage} from '../validation';
const order:ContentLanguage[]=['sv','en','es','fr','de','sr','zh-Hans','ko','ja'];
const rows={
 title:['Födelsedagssånger','Birthday songs','Canciones de cumpleaños','Chansons d’anniversaire','Geburtstagslieder','Рођенданске песме','生日歌','생일 노래','誕生日の歌'],
 back:['Tillbaka till ordspelet','Back to words','Volver al juego','Retour au jeu','Zurück zum Wortspiel','Назад на игру','返回猜词游戏','단어 게임으로','単語ゲームへ'],
 instructions:['Lös ett ord i taget. Varje färdigt ord bygger vidare på sången.','Solve one word at a time. Each solved word builds the song.','Resuelve una palabra cada vez para construir la canción.','Trouve un mot à la fois pour construire la chanson.','Löse ein Wort nach dem anderen und baue das Lied auf.','Решавај реч по реч и састави песму.','一次猜一个词，逐步拼出整首歌。','한 단어씩 맞혀 노래를 완성해요.','一つずつ単語を当てて、歌を完成させよう。'],
 language:['Sångspråk','Song language','Idioma de la canción','Langue de la chanson','Liedsprache','Језик песме','歌曲语言','노래 언어','歌の言語'],
 hintLanguage:['Ledtrådsspråk','Clue language','Idioma de las pistas','Langue des indices','Hinweissprache','Језик наговештаја','提示语言','힌트 언어','ヒントの言語'],
 choose:['Välj sång','Choose a song','Elige una canción','Choisis une chanson','Lied wählen','Изабери песму','选择歌曲','노래 선택','歌を選ぶ'],
 name:['Namn i sången','Name in the song','Nombre en la canción','Prénom dans la chanson','Name im Lied','Име у песми','歌中的名字','노래 속 이름','歌に入れる名前'],
 next:['Nästa ord','Next word','Siguiente palabra','Mot suivant','Nächstes Wort','Следећа реч','下一个词','다음 단어','次の単語'],
 hint:['Ledtråd','Clue','Pista','Indice','Hinweis','Наговештај','提示','힌트','ヒント'],
 picture:['Bildledtråd','Picture clue','Pista visual','Indice visuel','Bildhinweis','Сликовни наговештај','图像提示','그림 힌트','絵のヒント'],
 reveal:['Visa en bokstav','Reveal a letter','Mostrar una letra','Révéler une lettre','Buchstaben zeigen','Покажи слово','显示一个字','한 글자 보기','一文字見る'],
 progress:['Din sång växer fram','Your song is growing','Tu canción va creciendo','Ta chanson se construit','Dein Lied entsteht','Твоја песма настаје','你的歌正在成形','노래가 완성되어 가요','歌ができていくよ'],
 empty:['Ditt första ord hamnar här.','Your first word will appear here.','Aquí aparecerá tu primera palabra.','Ton premier mot apparaîtra ici.','Hier erscheint dein erstes Wort.','Овде ће се појавити твоја прва реч.','第一个猜对的词会出现在这里。','첫 번째로 맞힌 단어가 여기에 나타나요.','最初に当てた単語がここに出るよ。'],
 done:['Hela sången är klar!','The whole song is complete!','¡Has completado la canción!','Toute la chanson est terminée !','Das ganze Lied ist fertig!','Цела песма је готова!','整首歌完成了！','노래를 모두 완성했어요!','歌が全部完成したよ！'],
 again:['Börja om sången','Restart song','Reiniciar canción','Recommencer la chanson','Lied neu beginnen','Почни песму поново','重新开始','노래 다시 시작','歌を最初から'],
 word:['Ord','Word','Palabra','Mot','Wort','Реч','词','단어','単語'],
 unavailable:['Sånger på detta språk är inte klara ännu. Välj ett annat sångspråk.','Songs in this language are not ready yet. Choose another song language.','Las canciones en este idioma aún no están listas. Elige otro idioma.','Les chansons dans cette langue ne sont pas encore prêtes. Choisis une autre langue.','Die deutschen Liedtexte sind noch nicht verfügbar. Wähle eine andere Liedsprache.','Песме на овом језику још нису спремне. Изабери други језик песме.','这个语言的歌曲尚未准备好，请选择其他语言。','이 언어의 노래는 아직 준비 중이에요. 다른 언어를 선택해 주세요.','この言語の歌はまだ準備中です。別の言語を選んでください。'],
 audio:['Lyssna på hela sången','Listen to the whole song','Escuchar toda la canción','Écouter toute la chanson','Das ganze Lied anhören','Слушај целу песму','听整首歌','노래 전체 듣기','歌を全部聴く'],
 wrong:['Försök med en annan bokstav.','Try another letter.','Prueba otra letra.','Essaie une autre lettre.','Versuche einen anderen Buchstaben.','Пробај друго слово.','试试另一个字。','다른 글자를 골라 보세요.','別の文字を試してみよう。'],
 correct:['Rätt bokstav!','Correct letter!','¡Letra correcta!','Bonne lettre !','Richtiger Buchstabe!','Тачно слово!','这个字对了！','맞는 글자예요!','正しい文字だよ！'],
 audioError:['Ljudet kunde inte laddas.','The audio could not be loaded.','No se pudo cargar el audio.','Le son n’a pas pu être chargé.','Der Ton konnte nicht geladen werden.','Звук није могао да се учита.','无法加载音频。','소리를 불러올 수 없어요.','音声を読み込めませんでした。'],
};
export const birthdayText=(language:ContentLanguage,key:keyof typeof rows)=>rows[key][order.indexOf(language)];
