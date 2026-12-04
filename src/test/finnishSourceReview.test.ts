import {expect,it} from 'vitest';import {readFileSync} from 'node:fs';
import {playableSoundRounds} from '@/content/playableSoundRounds';import {finnishPictures,finnishPictureOverrides} from '@/content/finnishListeningPath';
const review=JSON.parse(readFileSync('docs/content-review/sound-play-fi-02.json','utf8'));
it('checks all3312 Finnish variants against312 explicit source facts and6624 phonological distractor reasons',()=>{
 expect(review.sourceRows).toHaveLength(312);const facts=new Map(review.sourceRows.map((r:any)=>[r.question,r]));let links=0;const errors:string[]=[];
 for(const mode of ['rhyme','onset','blend']as const)for(const [question,answer,options]of playableSoundRounds('fi',mode)){
  const f:any=facts.get(question);if(!f||f.mode!==mode||f.answer!==answer){errors.push(question);continue;}
  for(const word of options){if(word===answer)continue;links++;if(!f.actualWrongWordReasons[word])errors.push('reason '+question+' '+word);
   if(mode==='rhyme'&&review.phonology.rhymeParts[f.cue]===review.phonology.rhymeParts[word])errors.push('rhyme '+word);
   if(mode==='onset'&&review.phonology.initialPhonemes[f.cue]===review.phonology.initialPhonemes[word])errors.push('onset '+word);
   if(mode==='blend'&&f.segments.join('')!==answer)errors.push('segments '+question);
  }
 }
 expect(errors).toEqual([]);expect(links).toBe(6624);
 // Plausible alternatives with the same Finnish sound are deliberately rejected by the review criterion.
 expect(review.phonology.rhymeParts.kuu).toBe(review.phonology.rhymeParts.luu);
 expect(review.phonology.initialPhonemes.mato).toBe(review.phonology.initialPhonemes.muna);
});
it('uses the real nail asset for naula and keeps the picture free of answer text',()=>{
 expect(finnishPictures.naula).toBe('/sound-play/nail.svg');expect(finnishPictureOverrides.naula).toBe(finnishPictures.naula);
 const svg=readFileSync('public/sound-play/nail.svg','utf8');expect(svg).toContain('viewBox="0 0 96 96"');expect(svg).not.toMatch(/<text|naula|nail|<script|https?:\/\/[^w]/);
});
