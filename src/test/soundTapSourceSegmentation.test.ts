import { expect, it } from "vitest";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { soundTapReveal } from "../content/soundTapReveal";
import type { ContentLanguage } from "../content/validation";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

// A structural source-integrity test, NOT an actual native-speech or device test.
// The same answer data must be shared by standalone and mixed/course modes.
const locales: ContentLanguage[] = ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];
for (const language of locales) {
  it(language + ": shows only count-consistent, exact authored clap boundaries",()=>{
    const rounds=playableSoundRounds(language,"syllables");
    expect(rounds.length).toBeGreaterThan(0);
    let available=0;
    for(const round of rounds){
      const displayed=soundTapReveal(round,language);
      const expected=round[3]?.taps;
      expect(displayed?.countLabel).toContain(String(expected));
      if(!displayed?.exactBreaks)continue;
      available++;
      expect(displayed.parts).toHaveLength(expected!);
      const spoken=round[0].normalize("NFC").replace(/[.!?。！？]+\s*$/u,"").trim().replace(/\s+/gu,"");
      expect(displayed.parts.join("").normalize("NFC").replace(/\s+/gu,"")).toEqual(spoken);
    }
    expect(available).toBeGreaterThan(0);
  });
  if(language!=="ja")it(language + ": shows only exact authored spoken-word boundaries",()=>{
    const rounds=playableSoundRounds(language,"sentence");
    expect(rounds.length).toBeGreaterThan(0);
    let available=0;
    for(const round of rounds){
      const displayed=soundTapReveal(round,language);
      if(!displayed?.exactBreaks)continue;
      available++;
      expect(displayed.parts).toHaveLength(round[3]?.taps);
      const joiner=language==="zh-Hans"?"":" ";
      const actual=displayed.parts.join(joiner).normalize("NFC").replace(/\s+/gu," ").trim();
      expect(actual).toBe(round[0].normalize("NFC").replace(/[.!?。！？]+\s*$/u,"").replace(/\s+/gu," ").trim());
    }
    expect(available).toBeGreaterThan(0);
  });
}
