import { describe, expect, it } from "vitest";
import { resolveObjectEffect } from "../content/swedishEffectResolver";
import { objectSound, objectSoundRounds } from "../content/objectSoundPlay";
import type { ContentLanguage } from "../content/validation";

const languages: ContentLanguage[] = ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];
const approvedIds = ["dog","cat","siren","cow","horse","sheep","duck","bird","bee","engine","phone","clock","drum","flute","waves","keys","clap"];
const approved = Object.fromEntries([...approvedIds,"piano","guitar","knock","rain","snowstorm","ticking","spoken"].map(id=>[id,"approved-"+id]));
const originals = Object.fromEntries(Object.keys(approved).map(id=>[`/src/assets/bornholmslek/ljud/${id}.mp3`,"original-"+id]));
const waves = {"/src/assets/bornholmslek/ljud/storm.wav":"original-storm"};

describe("Shared environmental effect resolver", () => {
  it("uses the same approved clip for the question and picture label in all 12 locales", () => {
    for (const language of languages) {
      const rounds = objectSoundRounds(language);
      expect(rounds).toHaveLength(19);
      for (const round of rounds) {
        const id = round[3]!.clip!;
        expect(objectSound(language, round[1])?.clip).toBe(id);
        const expected = approvedIds.includes(id) ? "approved-"+id : "original-"+id;
        expect(resolveObjectEffect(language,id,originals,waves,true,approved)).toBe(expected);
      }
    }
  });
  it("keeps all originals when no replacement is configured", () => {
    for (const language of languages) for (const id of approvedIds)
      expect(resolveObjectEffect(language,id,originals,waves,true,{})).toBe("original-"+id);
  });
  it("never overrides protected, excluded or spoken IDs", () => {
    for (const language of languages) for (const id of ["piano","guitar","knock","rain","snowstorm","ticking","spoken"])
      expect(resolveObjectEffect(language,id,originals,waves,true,approved)).toBe("original-"+id);
  });
  it("requires the listen stage and preserves WAV and missing fallback", () => {
    expect(resolveObjectEffect("sv","cat",originals,waves,false,approved)).toBe("original-cat");
    expect(resolveObjectEffect("en","cat",originals,waves,undefined,approved)).toBe("original-cat");
    expect(resolveObjectEffect("sv","storm",originals,waves,true,approved)).toBe("original-storm");
    expect(resolveObjectEffect("sv","missing",originals,waves,true,approved)).toBeUndefined();
  });
});
