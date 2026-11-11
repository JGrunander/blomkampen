// Reviewed Swedish word-final sound classes for this bounded task pool.
// These are linguistic labels, not a claim that a device voice has been listened to.
export const swedishFinalSounds:Record<string,string>={
 pil:'l',sol:'l',bil:'l',smal:'l',stol:'l',hjul:'l',cykel:'l',skal:'l',skål:'l',
 vas:'s',mus:'s',hus:'s',gris:'s',buss:'s',ris:'s',ljus:'s',
 vit:'t',katt:'t',hatt:'t',fot:'t',natt:'t',ost:'t',slut:'t',häst:'t',
 tak:'k',bok:'k',lek:'k',fisk:'k',sak:'k',mask:'k',ram:'m',lamm:'m',
 fin:'n',ren:'n',ben:'n',svan:'n',vän:'n',banan:'n',päron:'n',citron:'n',melon:'n',lejon:'n',
 kniv:'v',brev:'v',räv:'v',löv:'v',jacka:'a',mössa:'a',apa:'a',groda:'a',duva:'a',myra:'a',fluga:'a',panda:'a',lama:'a',papegoja:'a',krabba:'a',räka:'a',gurka:'a',uggla:'a',
 ko:'u',sko:'u',bro:'u',bi:'i',kiwi:'i',drake:'e',ö:'ö',snö:'ö',hund:'d',tåg:'g',
};
export function swedishFinalSound(word:string){const sound=swedishFinalSounds[word];if(!sound)throw new Error('Unreviewed final sound: '+word);return sound;}
