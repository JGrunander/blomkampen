import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import pictures from '@/content/swedishListeningPictures.json';
import {soundPlayPictures} from '@/content/swedishSoundPlayWords';
import {playableSoundRounds} from '@/content/playableSoundRounds';
it('ties300 final atlas captions and the corrected nodding face to inspected pixels',()=>{
 const r=JSON.parse(readFileSync('docs/content-review/sound-play-sv-08.json','utf8'));
 expect(r.entries.map(e=>e.index)).toEqual(Array.from({length:300},(_,i)=>700+i));expect(r.entries.filter(e=>e.changed)).toHaveLength(42);
 for(const e of r.entries)expect(pictures[e.index]).toEqual([e.after,e.symbol]);
 for(const [path,sha]of Object.entries(r.atlasHashes)){const b=readFileSync(path);expect(createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex')).toBe(sha);}
 expect(pictures[645][0]).toBe('ansikte som nickar');expect(pictures[975][0]).toBe('ansikte som skakar på huvudet');
 expect(pictures[890][0]).toBe('fjärilslarv');expect(pictures[753][0]).toBe('avtagande måne med stor ljus del');
 expect(new Set(pictures.map(r=>r[0])).size).toBe(1000);expect(Object.keys(soundPlayPictures)).toHaveLength(1300);
 const bank=playableSoundRounds('sv','memory');expect(bank).toHaveLength(5559);
 for(const round of bank){expect(round[3]!.sequence![round[3]!.position!]).toBe(round[1]);expect(round[2]).toHaveLength(3);expect(new Set(round[2]).size).toBe(3);expect(round[3]!.sequence!.every(w=>round[2].includes(w))).toBe(true);expect(round[2].filter(w=>!round[3]!.sequence!.includes(w))).toHaveLength(3-round[3]!.sequence!.length);}
});
