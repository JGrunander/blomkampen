const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'../src/content/soundPlay/uk-UA-sound-copy-source-20261125-1346.json');
function verify(b){
 let n=0;const ok=(x,m)=>{n++;if(!x)throw Error(m)};
 ok(b.locale==='uk-UA','locale');ok(Object.values(b.acceptance).every(x=>x===false),'inactive');ok(b.clips.length===9,'clip count');ok(b.modes.length===17,'mode count');
 const expected=['phone','piano','drum','clock','flute','siren','engine','guitar','dog'];const modeIds=['beginner','course','all','listen','rhyme','sentence','syllables','compounds','removePart','onset','oddOnset','ending','phonemes','memory','first','middle','last'];
 ok(JSON.stringify(b.clips.map(x=>x.id))===JSON.stringify(expected),'IDs');ok(JSON.stringify(b.modes.map(x=>x.id))===JSON.stringify(modeIds),'mode IDs');
 ok(new Set(b.clips.map(x=>x.label)).size===9,'distinct labels');ok(new Set(b.clips.map(x=>x.picture)).size===9,'distinct icons');const positions=[0,0,0];
 for(const c of b.clips){ok(/^[0-9a-f]{40}$/.test(c.blob),'blob');ok(!b.excluded.includes(c.id)&&!b.notIncluded.includes(c.id),'allowed');
 ok(c.options.length===3&&new Set(c.options).size===3&&c.options.includes(c.id),'three options');ok(c.options.every(id=>expected.includes(id)),'only existing sound');ok(c.options.filter(id=>['phone','clock','siren'].includes(id)).length<=1,'bell ambiguity');ok(Boolean(c.label&&c.picture&&c.review),'metadata');positions[c.options.indexOf(c.id)]++;}
 ok(positions.every(n=>n===3),'balanced');for(const m of b.modes){ok(Boolean(m.title&&m.question),'mode copy');ok(['course','all'].includes(m.id)?m.replay===null:typeof m.replay==='string'&&m.replay.length>0,'replay copy');}
 ok(b.uiCopy.title==='МОВНІ ІГРИ','display name');ok(b.soundCopy.question==='Що ти чуєш?','short prompt');return {assertions:n,positions};
}
function run(b){const v=verify(b);let rejected=0;for(const mutate of [x=>x.acceptance.actualAudioVerified=true,x=>x.clips.pop(),x=>x.clips[0].options=['phone','clock','engine'],x=>x.clips[0].options=['phone','rain','engine'],x=>x.clips[1].label=x.clips[0].label,x=>x.modes.pop(),x=>x.modes[0].replay=null]){const c=JSON.parse(JSON.stringify(b));mutate(c);try{verify(c)}catch(e){rejected++;continue}throw Error('mutation accepted')}return {...v,rejected};}
if(require.main===module)console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(file,'utf8')))));
module.exports={verify,run};
