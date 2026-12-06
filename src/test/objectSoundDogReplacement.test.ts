import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {objectSound,objectSoundRounds} from '../content/objectSoundPlay';
import {playableSoundRounds} from '../content/playableSoundRounds';
import type {ContentLanguage} from '../content/validation';
const labels:ReadonlyArray<readonly[ContentLanguage,string,string]>=[['sv','Hund','Kamera'],['en','Dog','Camera'],['fi','Koira','Kamera'],['nb','Hund','Kamera'],['da','Hund','Kamera'],['de','Hund','Kamera'],['es','Perro','Cámara'],['fr','Chien','Appareil photo'],['sr','Пас','Фотоапарат'],['zh-Hans','狗','照相机'],['ja','犬','カメラ'],['ko','개','카메라']];
for(const [language,dog,camera]of labels)it(language+': dog replaces camera both as target and distractor',()=>{
 expect(objectSound(language,dog)).toEqual({clip:'dog',picture:'🐕'});expect(objectSound(language,camera)).toBeUndefined();
 const rounds=objectSoundRounds(language);expect(rounds).toHaveLength(29);expect(rounds.some(round=>round[3]?.clip==='knock')).toBe(false);expect(rounds.filter(r=>r[3]?.clip==='dog')).toHaveLength(1);expect(playableSoundRounds(language,'listen')).toEqual(rounds);
 for(const r of rounds){expect(r[3]?.clip).not.toBe('shutter');expect(r[2]).not.toContain(camera);expect(r[2].filter(x=>x===r[1])).toHaveLength(1);expect(new Set(r[2].map(x=>objectSound(language,x)?.picture)).size).toBe(3);}
});
it('ships the dog recording and its attribution',()=>{
 const b=readFileSync('src/assets/bornholmslek/ljud/dog.mp3');expect(b.length).toBeGreaterThan(1000);
 const credit=readFileSync('public/sound-play/audio-credits.txt','utf8');expect(credit).toContain('Amada44');expect(credit).toContain('https://creativecommons.org/licenses/by-sa/3.0/');
});
