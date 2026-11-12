import {it,expect} from 'vitest';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import pictures from '@/content/swedishListeningPictures.json';
import {playableSoundRounds} from '@/content/playableSoundRounds';
it('binds100 new caption decisions to the unchanged atlas6 and all actual memory answers',()=>{
 const report=JSON.parse(readFileSync('docs/content-review/sound-play-sv-07.json','utf8'));
 expect(report.entries).toHaveLength(100);expect(report.entries.filter(e=>e.changed)).toHaveLength(11);
 const b=readFileSync('src/assets/bornholmslek/bilder-6.webp');expect(createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex')).toBe(report.atlasHash);
 const memory=playableSoundRounds('sv','memory');expect(memory).toHaveLength(5309);
 // Sv08 corrects the historical Sv07 decision for645 after magnifying its motion strokes.
 for(const e of report.entries)expect(pictures[e.index]).toEqual([e.index===645?'ansikte som nickar':e.after,e.symbol]);
 expect(pictures[605][0]).toBe('pennspets');expect(pictures[607][0]).toBe('växande månskära');expect(pictures[685][0]).toBe('sammanförda handflator');
 for(const r of memory)expect(r[3]!.sequence![r[3]!.position!]).toBe(r[1]);
 if(process.env.SV07_AUDIT)writeFileSync(process.env.SV07_AUDIT,JSON.stringify({main:playableSoundRounds('sv','all').map(r=>JSON.stringify([r[0],r[1],[...r[2]].sort()])),memory:memory.map(r=>JSON.stringify([r[0],r[1],[...r[2]].sort()]))}));
});
