import type {ContentLanguage} from '@/content/validation';
const order:ContentLanguage[]=['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
const rows={
 title:['Barnvisor','Nursery rhymes','Дечје песмице','Kinderlieder','Canciones infantiles','儿歌','こどものうた','동요','Comptines'],
 back:['Tillbaka till ordspelet','Back to word game','Назад на игру речи','Zurück zum Wortspiel','Volver al juego de palabras','返回猜词游戏','ことばゲームに戻る','단어 게임으로 돌아가기','Retour au jeu de mots'],
 instructions:['Läs visan. Några rader saknas! Gissa ett ord för att fylla i varje tom rad.','Read the rhyme. Some lines are missing! Guess a word to fill each blank line.','Прочитај песмицу. Неки стихови недостају! Погоди реч и откриј празан стих.','Lies das Lied. Einige Zeilen fehlen! Errate ein Wort, um jede leere Zeile aufzudecken.','Lee la canción. ¡Faltan versos! Adivina una palabra para completar cada verso vacío.','读一读儿歌，猜出词语，补全空白的诗句。','うたをよんで、ことばをあてて、あいている行をうめよう。','동요를 읽고 단어를 맞혀 빈 줄을 채워요.','Lis la comptine et devine un mot pour compléter chaque ligne vide.'],
 language:['Sångspråk','Song language','Језик песме','Liedsprache','Idioma de la canción','儿歌语言','うたのことば','노래 언어','Langue de la chanson'],
 choose:['Välj barnvisa','Choose a rhyme','Изабери песмицу','Lied auswählen','Elige una canción','选择儿歌','うたをえらぶ','동요 고르기','Choisis une comptine'],
 progress:['Fyllda rader','Completed lines','Попуњени стихови','Ausgefüllte Zeilen','Versos completados','已填好的诗句','うめた行','완성한 줄','Lignes complétées'],
 word:['Gissa ordet på den tomma raden','Guess the word in the blank line','Погоди реч у празном стиху','Wort in der leeren Zeile erraten','Adivina la palabra del verso vacío','猜出空白诗句中的词','あいている行のことばをあてよう','빈 줄의 단어를 맞혀요','Devine le mot de la ligne vide'],
 next:['Nästa tomma rad','Next blank line','Следећи празан стих','Nächste leere Zeile','Siguiente verso vacío','下一空行','つぎのあいている行','다음 빈 줄','Ligne vide suivante'],
 reveal:['Visa en bokstav','Reveal a letter','Откриј слово','Buchstaben zeigen','Mostrar una letra','显示一个字','一文字見る','한 글자 보기','Révéler une lettre'],
 again:['Börja om visan','Restart rhyme','Почни поново','Lied neu beginnen','Reiniciar canción','重新开始','はじめから','다시 시작','Recommencer'],
 done:['Alla rader är ifyllda!','All lines are complete!','Сви стихови су попуњени!','Alle Zeilen sind vollständig!','¡Todos los versos están completos!','所有诗句都填好了！','ぜんぶの行ができた！','모든 줄을 완성했어요!','Toutes les lignes sont complètes !'],
 empty:['Tom rad','Blank line','Празан стих','Leere Zeile','Verso vacío','空白诗句','あいている行','빈 줄','Ligne vide'],
 right:['Bra, raden är ifylld!','Great, the line is filled!','Браво, стих је попуњен!','Toll, die Zeile ist ausgefüllt!','¡Bien, verso completado!','答对了，这一行完成啦！','せいかい！行がうまったよ！','정답! 한 줄을 채웠어요!','Bravo, la ligne est complétée !'],
 try:['Prova en annan bokstav.','Try a different letter.','Пробај друго слово.','Versuche einen anderen Buchstaben.','Prueba otra letra.','试试别的字。','ほかのもじをためしてね。','다른 글자를 눌러 봐요.','Essaie une autre lettre.'],
 traditional:['Traditionell eller historisk visa','Traditional or historical rhyme','Традиционална или стара песмица','Traditionelles oder historisches Lied','Canción tradicional o histórica','传统或历史儿歌','むかしからのうた','전래 또는 옛 동요','Comptine traditionnelle ou ancienne'],
 original:['Nyskriven barnvisa','Newly written rhyme','Нова ауторска песмица','Neu geschriebenes Kinderlied','Canción infantil original','原创儿歌','あたらしく作ったうた','새로 쓴 동요','Comptine originale'],
};
export const nurseryText=(language:ContentLanguage,key:keyof typeof rows)=>rows[key][order.indexOf(language)];
