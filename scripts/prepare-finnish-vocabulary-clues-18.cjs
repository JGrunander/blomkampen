// Explicit editorial links, not matches by array position or answer similarity.
// Only standalone vocabulary meanings are reused; grammar contexts are excluded.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {loadTS}=require('./content-tools.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
const bank=JSON.parse(fs.readFileSync('src/content/published.json','utf8'));
const entries=new Map(bank.entries.map(e=>[e.entryId,e]));
const prior=new Map(fs.readFileSync('content/source/finnish-vocabulary-clues-17.tsv','utf8').trim().split('\n').map(line=>{const [id,answer,hint,vagueHint]=line.split('|');return [id,{answer,hint,vagueHint}];}));
const sourceRows=`large|beginner.de.20261104.basic.adjective.big|GROẞ
small|beginner.de.20261104.basic.adjective.small|KLEIN
long|beginner.de.20261104.basic.adjective.long|LANG
short|beginner.de.20261104.basic.adjective.short|KURZ
wide|beginner.de.20261104.basic.adjective.wide|BREIT
narrow|beginner.de.20261104.basic.adjective.narrow|SCHMAL
thick|beginner.de.20261104.basic.adjective.thick|DICK
thin|beginner.de.20261104.basic.adjective.thin|DÜNN
heavy|beginner.de.20261104.basic.adjective.heavy|SCHWER
light|beginner.de.20261104.basic.adjective.light|LEICHT
high|beginner.de.20261104.basic.adjective.high|HOCH
low|beginner.de.20261104.basic.adjective.low|NIEDRIG
fast|beginner.de.20261104.basic.adjective.fast|SCHNELL
slow|beginner.de.20261104.basic.adjective.slow|LANGSAM
warm|beginner.de.20261104.basic.adjective.warm|WARM
cold|beginner.de.20261104.basic.adjective.cold|KALT
new|beginner.de.20261104.basic.adjective.new|NEU
old|beginner.de.20261104.basic.adjective.old|ALT
young|beginner.de.20261104.basic.adjective.young|JUNG
clean|beginner.de.20261104.basic.adjective.clean|SAUBER
dirty|beginner.de.20261104.basic.adjective.dirty|SCHMUTZIG
wet|beginner.de.20261104.basic.adjective.wet|NASS
dry|beginner.de.20261104.basic.adjective.dry|TROCKEN
soft|beginner.de.20261104.basic.adjective.soft|WEICH
hard|beginner.de.20261104.basic.adjective.hard|HART
walk|beginner.de.20261104.basic.verb.walk|GEHEN
crawl|beginner.de.20261104.basic.verb.crawl|KRABBELN
talk|beginner.de.20261104.basic.verb.talk|REDEN
cry|beginner.de.20261104.basic.verb.cry|WEINEN
listenSounds|beginner.sr.20261104.verb.listen|СЛУШАТИ
look|beginner.de.20261104.basic.verb.look|SCHAUEN
ask|beginner.de.20261104.basic.verb.ask|FRAGEN
give|beginner.de.20261104.basic.verb.give|GEBEN
take|beginner.de.20261104.basic.verb.take|NEHMEN
carry|beginner.de.20261104.basic.verb.carry|TRAGEN
hold|beginner.de.20261104.basic.verb.hold|HALTEN
wash|beginner.de.20261104.basic.verb.wash|WASCHEN
washHands|beginner.sr.20261104.verb.wash|ПРАТИ
stand|beginner.de.20261104.basic.verb.stand|STEHEN
hat|beginner.de.20261104.noun.01|HUT
rope|beginner.de.20261104.noun.02|SEIL
soap|beginner.de.20261104.noun.03|SEIFE
vase|beginner.de.20261104.noun.04|VASE
comb|beginner.de.20261104.noun.06|KAMM
needle|beginner.de.20261104.noun.07|NADEL
thread|beginner.de.20261104.noun.08|FADEN
scissors|beginner.de.20261104.noun.09|SCHERE
box|beginner.sr.20261104.noun.10|КУТИЈА
cup|beginner.de.20261104.noun.12|TASSE
basket|beginner.de.20261104.noun.13|KORB
playShelter|beginner.de.20261104.noun.16|HÜTTE
axe|beginner.de.20261104.noun.17|AXT
metalNail|beginner.de.20261104.noun.18|NAGEL
steeringWheel|beginner.de.20261104.noun.19|LENKRAD
snout|beginner.sr.20261104.noun.20|ЊУШКА
animalTail|beginner.de.20261104.noun.21|SCHWANZ
beak|beginner.de.20261104.noun.22|SCHNABEL
claw|beginner.de.20261104.noun.23|KRALLE
calf|beginner.de.20261104.noun.24|KALB
nest|beginner.de.20261104.noun.25|NEST
birdNest|beginner.sr.20261104.noun.25|ГНЕЗДО
seed|beginner.de.20261104.noun.26|SAMEN
root|beginner.de.20261104.noun.27|WURZEL
treeTrunk|beginner.de.20261104.noun.28|STAMM
branch|beginner.de.20261104.noun.29|AST
panda|beginner.de.20261104.noun.30|PANDA
flyInsect|beginner.de.20261104.noun.31|FLIEGE
rat|beginner.de.20261104.noun.32|RATTE
magpie|beginner.de.20261104.noun.33|ELSTER
robot|beginner.de.20261104.noun.34|ROBOTER
rocket|beginner.de.20261104.noun.35|RAKETE
pirate|beginner.de.20261104.noun.36|PIRAT
king|beginner.de.20261104.noun.37|KÖNIG
frame|beginner.de.20261104.noun.39|RAHMEN`;
const meanings=new Map();
for(const line of sourceRows.split('\n')){
 const [key,id,answer]=line.split('|');const source=prior.get(id);assert.ok(source);assert.equal(source.answer,answer);
 const e=entries.get(id);assert.equal(e.acceptedAnswers[0],answer);assert.equal(e.exerciseType,'vocabulary');
 const actual=exerciseHint(bank,e,'fi');assert.equal(actual.hint,source.hint);assert.equal(actual.vagueHint,source.vagueHint);
 meanings.set(key,{...source,sourceEntryId:id});
}
const custom={
 lukewarm:['Hieman lämmin, mutta ei kuuma eikä kylmä.','Juoma voi tuntua tällaiselta, kun se on jäähtynyt kuumasta sopivaksi.'],
 creepGround:['Edetä aivan maanpinnan tuntumassa, esimerkiksi vatsallaan.','Näin voi päästä hyvin matalan esteen alta.'],
 creepHandsFeet:['Edetä matalana käsien ja jalkojen varassa.','Vauva voi liikkua näin lattialla ennen ensimmäisiä askeliaan.'],
 sitDown:['Laskeutua tuolille tai muulle alustalle takamuksen varaan.','Tee näin, kun seisot tuolin edessä ja haluat levätä siinä.'],
 grasp:['Tarttua johonkin kädellä ja ottaa siitä kiinni.','Näin saat otteen hyllyllä olevasta kirjasta ennen sen nostamista.'],
 grip:['Pitää jotakin tiukasti käden otteessa.','Sormet sulkeutuvat ilmapallon narun ympärille, jotta se ei karkaa.'],
 study:['Perehtyä johonkin aiheeseen ja työskennellä sen oppimiseksi.','Teet tätä tutkiessasi oppikirjaa ja harjoitellessasi uusia asioita.'],
 bowl:['Syvä ruoka-astia esimerkiksi keitolle.','Sen korkeat reunat pitävät ruoan sisällä.'],
 soupBowl:['Syvä astia, josta voidaan syödä keittoa.','Lämmin liemi pysyy sen reunojen sisäpuolella.'],
 buildingBlock:['Pieni lelujen rakentamiseen ja pinoamiseen tarkoitettu palikka.','Useasta tällaisesta osasta voi tehdä tornin lattialle.']
};
for(const [key,[hint,vagueHint]] of Object.entries(custom))meanings.set(key,{hint,vagueHint,sourceEntryId:null});
const links=fs.readFileSync('content/source/finnish-vocabulary-clues-18-links.tsv','utf8').trim().split('\n');
const rows=[],review=[];
for(const line of links){
 const cells=line.split('|');assert.equal(cells.length,4);const [language,key,answer,meaningKey]=cells;
 const id=`beginner.${language}.20261104.basic.${key}`;const e=entries.get(id);
 assert.ok(e,id);assert.equal(e.language,language);assert.equal(e.acceptedAnswers[0],answer);assert.equal(e.exerciseType,'vocabulary');
 assert.ok(!exerciseHint(bank,e,'fi'),'Already has Finnish: '+id);
 const meaning=meanings.get(meaningKey);assert.ok(meaning,meaningKey);assert.notEqual(meaning.hint,meaning.vagueHint);
 rows.push([id,answer,meaning.hint,meaning.vagueHint].join('|'));
 const signature=crypto.createHash('sha256').update(JSON.stringify([e.entryId,e.acceptedAnswers,e.hint,e.vagueHint])).digest('hex');
 review.push({entryId:id,answer,meaningKey,sourceEntryId:meaning.sourceEntryId,sourceHint:e.hint,sourceVagueHint:e.vagueHint,sourceSignature:signature,finnishHint:meaning.hint,finnishVagueHint:meaning.vagueHint});
}
assert.equal(rows.length,242);assert.equal(new Set(review.map(r=>r.entryId)).size,242);
fs.writeFileSync('content/source/finnish-vocabulary-clues-18.tsv',rows.join('\n')+'\n');
fs.writeFileSync('content/source/finnish-vocabulary-clues-18-review.json',JSON.stringify({scope:'Finnish clues for individually read standalone vocabulary entries; no grammar equivalence or new entries.',review:'AI editorial review, no external native-speaker certification.',references:['https://www.dictionnaire-academie.fr/article/A9T1165','https://www.dictionnaire-academie.fr/article/A9R0416'],entries:review},null,2)+'\n');
console.log('Prepared 242 explicitly linked and answer-guarded Finnish pairs');
