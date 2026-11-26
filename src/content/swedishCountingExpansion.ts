import initial from "./soundPlay/sv-oral-20261119-111-draft.json";
import moreSentences from "./soundPlay/sv-oral-sentences-next40-20261119-draft.json";
import moreSyllables from "./soundPlay/sv-oral-syllables-next49-20261119-draft.json";
import next from "./soundPlay/sv-oral-next100-20261120-draft.json";
import second from "./soundPlay/sv-oral-next100b-20261120-draft.json";
import third from "./soundPlay/sv-oral-next100c-20261120-draft.json";
import fourth from "./soundPlay/sv-oral-next100d-20261120-draft.json";
import fifth from "./soundPlay/sv-oral-next100e-20261120-draft.json";
import sixth from "./soundPlay/sv-oral-next100f-20261120-draft.json";

export const swedishCountingExpansion = {
  sentence: [
    ...initial.sentence, ...moreSentences.sentence, ...next.sentence,
    ...second.sentence, ...third.sentence, ...fourth.sentence, ...fifth.sentence, ...sixth.sentence,
  ],
  syllables: [
    ...initial.syllables, ...moreSyllables.syllables, ...next.syllables,
    ...second.syllables, ...third.syllables, ...fourth.syllables, ...fifth.syllables, ...sixth.syllables,
  ],
};
