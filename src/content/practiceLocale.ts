import type {ContentLanguage} from './validation';
const french:Record<string,string>={
 'Rätt!':'Correct !', 'Bra!':'Bravo !','Försök igen.':'Réessaie.', 'Ledtråd':'Indice','Ljud på':'Activer le son','Ljud av':'Couper le son',
 'Läs upp ledtråd':'Lire l’indice','↻ Nytt ord':'↻ Nouveau mot',
 'Granskad ledtråd saknas på detta stödspråk. Välj ordets språk för att fortsätta.':'Aucun indice vérifié dans cette langue. Choisis la langue du mot pour continuer.',
 'Laddar karta…':'Chargement de la carte…','Antal fel':'Nombre d’erreurs','Fel:':'Erreurs :','av':'sur',
 'Ditt svar':'Ta réponse','Kontrollera svar':'Vérifier la réponse','Visa svar och läsning':'Afficher la réponse et la lecture',
 'Stora och små bokstäver skiljer sig i denna övning.':'Cette activité distingue les majuscules et les minuscules.',
 'Skriv hela ordet. Accenter och andra betydelseskiljande tecken räknas.':'Écris le mot entier. Les accents et les signes qui distinguent les mots comptent.',
 'Övningen är slut. Prova ett nytt ord.':'La partie est terminée. Essaie un nouveau mot.',
 'Bokstäver':'Lettres','Hela ord':'Mots entiers','Textstorlek':'Taille du texte',
 'Träna hela ord och växla språk med samma begrepp.':'Entraîne-toi avec des mots entiers et change de langue en gardant le même sens.',
 'Ord på:':'Mot en :','Ledtråd på:':'Indice en :','↔ Byt riktning':'↔ Inverser les langues',
 'Kategori':'Catégorie','Alla':'Tout','Vald kategori saknas på detta språk':'Cette catégorie n’existe pas dans cette langue',
 'Svårighetsgrad':'Difficulté','Lätt':'Facile','Svår':'Difficile',
 'Välj ett nytt ord för att fortsätta.':'Choisis un nouveau mot pour continuer.',
 'Inga språkgranskade övningar finns för detta språk och urval ännu.':'Aucune activité vérifiée n’est disponible pour cette langue et cette sélection.',
 'Nytt ord':'Nouveau mot',
 'Samma begrepp behålls. Svaret börjar om på det nya språket.':'Le sens est conservé. La réponse recommence dans la nouvelle langue.',
 'Motsvarande granskade övning saknas. Välj Nytt ord för att börja en annan övning på det valda språket.':'Il n’existe pas d’activité équivalente vérifiée. Choisis Nouveau mot pour commencer une autre activité dans la langue sélectionnée.',
};
export const practiceText=(language:ContentLanguage,text:string):string=>language==='fr'?french[text]??text:text;
