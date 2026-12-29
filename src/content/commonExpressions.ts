import { soundPlayIllustration } from "./soundPlayPictureBank";
import type { ContentLanguage } from "./validation";

// "Vanliga uttryck" (owner's yes 27 December 2026): phrases that people use every day. The child
// hears one and chooses its picture. Only by its own choice, never in mixed or random exercises.
export type ExpressionLanguage = "sv" | "en";
/** The language that explains the phrase. It is never the language of the phrases, so with two languages it is the other one. */
export const expressionLanguages: readonly ExpressionLanguage[] = ["sv", "en"];
export const expressionAnswerLanguage = (phrases: ExpressionLanguage, chosen?: string): ExpressionLanguage =>
  expressionLanguages.find(language => language === chosen && language !== phrases) ?? expressionLanguages.find(language => language !== phrases)!;
export type ExpressionGroup = "polite" | "help" | "feel" | "play";
export type Expression = { readonly id: string; readonly group: ExpressionGroup } & Readonly<Record<ExpressionLanguage, string>>;

export const commonExpressions: readonly Expression[] = [
  { id: "hej", group: "polite", sv: "Hej!", en: "Hello!" },
  { id: "hej-da", group: "polite", sv: "Hej då!", en: "Goodbye!" },
  { id: "god-morgon", group: "polite", sv: "God morgon!", en: "Good morning!" },
  { id: "god-natt", group: "polite", sv: "God natt!", en: "Good night!" },
  { id: "tack", group: "polite", sv: "Tack!", en: "Thank you!" },
  { id: "varsagod", group: "polite", sv: "Varsågod!", en: "Here you are!" },
  { id: "forlat", group: "polite", sv: "Förlåt!", en: "Sorry!" },
  { id: "hjalpa-mig", group: "help", sv: "Kan du hjälpa mig?", en: "Can you help me?" },
  { id: "forstar-inte", group: "help", sv: "Jag förstår inte.", en: "I don't understand." },
  { id: "hungrig", group: "feel", sv: "Jag är hungrig.", en: "I'm hungry." },
  { id: "torstig", group: "feel", sv: "Jag är törstig.", en: "I'm thirsty." },
  { id: "trott", group: "feel", sv: "Jag är trött.", en: "I'm tired." },
  { id: "ledsen", group: "feel", sv: "Jag är ledsen.", en: "I'm sad." },
  { id: "glad", group: "feel", sv: "Jag är glad.", en: "I'm happy." },
  { id: "ont-i-magen", group: "help", sv: "Jag har ont i magen.", en: "I have a stomach ache." },
  { id: "fryser", group: "feel", sv: "Jag fryser.", en: "I'm cold." },
  { id: "varm", group: "feel", sv: "Jag är varm.", en: "I'm hot." },
  { id: "toaletten", group: "help", sv: "Jag behöver gå på toaletten.", en: "I need the toilet." },
  { id: "vara-med", group: "play", sv: "Får jag vara med?", en: "Can I play too?" },
  { id: "vanta", group: "play", sv: "Vänta på mig!", en: "Wait for me!" },
  { id: "kom-hit", group: "play", sv: "Kom hit!", en: "Come here!" },
  { id: "titta", group: "play", sv: "Titta!", en: "Look!" },
  { id: "var-tyst", group: "play", sv: "Var tyst!", en: "Be quiet!" },
  { id: "sluta", group: "play", sv: "Sluta!", en: "Stop it!" },
  { id: "grattis", group: "polite", sv: "Grattis på födelsedagen!", en: "Happy birthday!" },
  { id: "smaklig-maltid", group: "polite", sv: "Smaklig måltid!", en: "Enjoy your meal!" },
  { id: "jag-vet", group: "play", sv: "Jag kan!", en: "I can do it!" },
  { id: "vill-inte", group: "polite", sv: "Nej tack.", en: "No, thank you." },
  { id: "ja-tack", group: "polite", sv: "Ja, tack.", en: "Yes, please." },
  { id: "bra-jobbat", group: "play", sv: "Bra jobbat!", en: "Well done!" },
  // 20 more, 29 December 2026.
  { id: "vad-heter-du", group: "polite", sv: "Vad heter du?", en: "What's your name?" },
  { id: "hur-mar-du", group: "feel", sv: "Hur mår du?", en: "How are you?" },
  { id: "mar-bra", group: "feel", sv: "Jag mår bra.", en: "I'm fine." },
  { id: "valkommen", group: "polite", sv: "Välkommen!", en: "Welcome!" },
  { id: "ses-i-morgon", group: "polite", sv: "Vi ses i morgon!", en: "See you tomorrow!" },
  { id: "fa-vatten", group: "help", sv: "Kan jag få vatten?", en: "Can I have some water?" },
  { id: "saga-igen", group: "help", sv: "Kan du säga det igen?", en: "Can you say that again?" },
  { id: "prata-langsammare", group: "help", sv: "Prata långsammare, tack.", en: "Please speak more slowly." },
  { id: "vet-inte", group: "feel", sv: "Jag vet inte.", en: "I don't know." },
  { id: "var-ar-min-vaska", group: "help", sv: "Var är min väska?", en: "Where's my bag?" },
  { id: "gor-ont", group: "feel", sv: "Det gör ont.", en: "It hurts." },
  { id: "radd", group: "feel", sv: "Jag är rädd.", en: "I'm scared." },
  { id: "arg", group: "feel", sv: "Jag är arg.", en: "I'm angry." },
  { id: "klar", group: "play", sv: "Jag är klar.", en: "I've finished." },
  { id: "tycker-om-det", group: "feel", sv: "Jag tycker om det.", en: "I like it." },
  { id: "ska-vi-leka", group: "play", sv: "Ska vi leka?", en: "Shall we play?" },
  { id: "min-tur", group: "play", sv: "Det är min tur.", en: "It's my turn." },
  { id: "din-tur", group: "play", sv: "Det är din tur.", en: "It's your turn." },
  { id: "var-forsiktig", group: "play", sv: "Var försiktig!", en: "Be careful!" },
  { id: "ingen-fara", group: "polite", sv: "Ingen fara!", en: "Don't worry!" },
];

export const expressionGroups: readonly { id: ExpressionGroup; icon: string; sv: string; en: string }[] = [
  { id: "polite", icon: "👋", sv: "Hälsa och vara artig", en: "Greetings and manners" },
  { id: "help", icon: "🙋", sv: "Be om hjälp", en: "Asking for help" },
  { id: "feel", icon: "😊", sv: "Så mår jag", en: "How I feel" },
  { id: "play", icon: "⚽", sv: "Leka tillsammans", en: "Playing together" },
];

// Pictures that could both be right are never offered together.
const alike: readonly (readonly string[])[] = [
  ["hej", "hej-da", "kom-hit"], ["tack", "varsagod", "ja-tack", "vill-inte", "grattis"], ["trott", "god-natt", "god-morgon"],
  ["hungrig", "smaklig-maltid", "ont-i-magen", "torstig"], ["varm", "torstig"], ["ledsen", "forlat", "ont-i-magen", "fryser"],
  ["sluta", "vill-inte", "var-tyst"], ["vara-med", "vanta", "bra-jobbat"], ["glad", "bra-jobbat", "jag-vet", "grattis"],
  ["forstar-inte", "hjalpa-mig", "vet-inte", "saga-igen", "prata-langsammare"],
  ["vad-heter-du", "hur-mar-du", "hej", "hej-da", "valkommen", "ses-i-morgon", "kom-hit"],
  ["mar-bra", "glad", "tycker-om-det", "bra-jobbat", "jag-vet", "klar"], ["gor-ont", "ont-i-magen", "ledsen", "radd", "fryser"],
  ["arg", "sluta", "ledsen", "vill-inte"], ["fa-vatten", "torstig", "hungrig", "ja-tack", "varsagod"],
  ["ska-vi-leka", "vara-med", "min-tur", "din-tur", "vanta"], ["var-forsiktig", "sluta", "vanta"], ["ingen-fara", "forlat", "ledsen", "hjalpa-mig", "radd"],
  ["hur-mar-du", "saga-igen", "prata-langsammare", "mar-bra"], ["ska-vi-leka", "kom-hit"], ["vet-inte", "vad-heter-du"],
];
export const mayBeTogether = (a: string, b: string) => a !== b && !alike.some(set => set.includes(a) && set.includes(b));

export const expressionPicture = (id: string) => soundPlayIllustration("uttryck-" + id);
/** The activity is shown when every phrase has its picture. */
export const hasCommonExpressions = (language: ContentLanguage): language is ExpressionLanguage =>
  (language === "sv" || language === "en") && commonExpressions.every(phrase => expressionPicture(phrase.id));

const shuffled = <T,>(items: readonly T[], random: () => number): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};
export type ExpressionRound = { answer: Expression; choices: readonly Expression[] };
/** Every phrase once, in random order, each with two others that cannot be mistaken for it. */
export function expressionRounds(group?: string, last?: string, random: () => number = Math.random): ExpressionRound[] {
  const chosen = commonExpressions.filter(phrase => !group || phrase.group === group);
  const order = shuffled(chosen, random);
  // The same phrase never comes twice in a row when the deck starts again.
  if (order.length > 1 && order[0].id === last) order.push(order.shift()!);
  return order.map(answer => {
    const others: Expression[] = [];
    for (const phrase of shuffled(commonExpressions, random)) {
      if (others.length < 2 && [answer, ...others].every(other => mayBeTogether(phrase.id, other.id))) others.push(phrase);
    }
    return { answer, choices: shuffled([answer, ...others], random) };
  });
}
