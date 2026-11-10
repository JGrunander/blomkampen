import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel,wordLevelDecisions} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import source01 from '../../content/source/finnish-grammar-expansion-01.json';
import source02 from '../../content/source/finnish-grammar-expansion-02.json';
import source03 from '../../content/source/finnish-grammar-expansion-03.json';
it('accepts the120 native extension tasks against exact canonical levels,distinct contexts and preserved exceptions',()=>{
 const sources=[...source01.rows,...source02.rows,...source03.rows];expect(sources).toHaveLength(120);expect(new Set(sources.map(r=>r.entry.entryId)).size).toBe(120);expect(new Set(sources.map(r=>r.entry.exercisePrompt)).size).toBe(120);
 const words=publishedWords('fi'),ordinary=words.filter(w=>!isSeparateLevelWord(w));expect(words).toHaveLength(1297);expect(ordinary).toHaveLength(1291);
 for(const w of ordinary){const d=wordLevelDecisions.fi[w.entryId!]!;expect(d.word,w.entryId).toBe(w.word.normalize('NFC').replace(/ß/g,'ẞ').toUpperCase());expect(gameplayWordLevel(w,'fi'),w.entryId).toBe(d.level);}
 for(const r of sources){const w=words.find(w=>w.entryId===r.entry.entryId)!;expect(gameplayWordLevel(w,'fi')).toBe(r.level);expect(w.exerciseType).toBe('grammar-completion');}
 const easy=eligibleGameplayWords(words,'easy','fi');expect(easy.length).toBeGreaterThanOrEqual(400);const uniqueEasyAnswers=new Set(easy.map(w=>w.word)).size;expect(uniqueEasyAnswers).toBeGreaterThanOrEqual(400);
 const grammar=publishedCatalog.entries.filter(e=>e.language==='fi'&&e.exerciseType==='grammar-completion');expect(grammar).toHaveLength(150);
 const separate=words.filter(isSeparateLevelWord);expect(separate).toHaveLength(6);for(const w of separate)expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);
 console.log({finnishEntries:words.length,ordinaryAssessedEntries:ordinary.length,nativeExtensionTasks:sources.length,grammarEntries:grammar.length,activeEasyEntries:easy.length,uniqueActiveEasyAnswers:uniqueEasyAnswers,deviceAcceptance:'OPEN'});
});
