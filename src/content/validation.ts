export type ContentLanguage = "sv" | "en" | "sr" | "de" | "es" | "zh-Hans" | "ja" | "ko" | "fr" | "fi" | "nb" | "da";
export type ReviewStatus = "draft" | "reviewed" | "published";
export interface LanguageDefinition { locale: string; name: string; alphabet: string; script: string; allowedScripts?: string[]; }
export interface ContentEntry {
  partOfSpeechReviewed?: boolean;
  practiceKind?: 'word-recall' | 'sentence-completion';
  categoryLabel?: string;
  vagueHint?: string;
  source?: string;
  reviewNote?: string;
  /** Same meaning for translated clues; original grammar exercise stays independent. */
  supportCluesFromEntryId?: string;
  entryId: string;
  conceptId: string;
  language: ContentLanguage;
  categoryIds: string[];
  displayWord: string;
  acceptedAnswers: string[];
  hint: string;
  hintTranslations?: Partial<Record<ContentLanguage,{hint:string;vagueHint?:string}>>;
  /** Instructions for the form of this answer, written in the selected clue language. */
  answerFormInstructions?: Partial<Record<ContentLanguage | "is", string>>;
  clueTemplate?: 'wordclass-context';
  /** Meaning support is independent of the native exercise sentence. */
  supportClueKey?: string;
  exercisePrompt?: string;
  exerciseKey?: string;
  /** Reviewed entry links for legacy meanings; never inferred from list position. */
  translationEntryIds?: Partial<Record<ContentLanguage,string>>;
  caseSensitive?: boolean;
  difficulty: "easy" | "hard";
  exerciseType: string;
  reviewStatus: ReviewStatus;
  inputAlphabetId: ContentLanguage;
  partOfSpeech?: string;
  learningGoals?: string[];
  grammaticalGender?: "masculine" | "feminine" | "common" | "neuter";
  grammaticalNumber?: "singular" | "plural";
  geoEntityId?: string;
  requiredMediaId?: string;
  /** Missing-word lyric line displayed as context in the normal game. */
  lyricPrompt?: string;
  lyricSongTitle?: string;
  reading?: string;
  pronunciationSystem?: "pinyin" | "kana" | "hangul";
  inputMode?: "alphabet" | "hanzi-tiles" | "pinyin" | "kana" | "hangul";
  answerUnits?: string[];
  composition?: { initial: string; medial: string; final: string };
}
export interface ContentPackage {
  clueSets?: Record<string,Partial<Record<ContentLanguage,{hint:string;vagueHint:string}>>>;
  revision?: number;
  schemaVersion: 1;
  packageId: string;
  status: string;
  languageVariants: Record<ContentLanguage, LanguageDefinition>;
  categories: Array<{ id: string; filterKey?: string; labels: Record<ContentLanguage, string> }>;
  entries: ContentEntry[];
}
export interface ValidationIssue { entryId?: string; field: string; message: string }
const initialJamo = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
const medialJamo = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
const finalJamo = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
export function composeHangul(initial: string, medial: string, final = ""): string {
  const a = initialJamo.indexOf(initial), b = medialJamo.indexOf(medial), c = finalJamo.indexOf(final);
  if (a < 0 || b < 0 || c < 0) throw new Error("Invalid modern Hangul jamo combination");
  return String.fromCodePoint(0xAC00 + (a * 21 + b) * 28 + c);
}
export function decomposeHangul(value: string) {
  const normalized = value.normalize("NFC");
  const points = [...normalized];
  const n = (points[0]?.codePointAt(0) ?? 0) - 0xAC00;
  if (points.length !== 1 || n < 0 || n > 11171) throw new Error("Expected one modern Hangul syllable");
  return { initial: initialJamo[Math.floor(n / 588)], medial: medialJamo[Math.floor(n / 28) % 21], final: finalJamo[n % 28] };
}
/** Input units, not a universal phonological/mora counter. Small tsu remains separate. */
export function kanaInputUnits(value: string): string[] {
  const units: string[] = [];
  const joinsPrevious = new Set([..."ゃゅょャュョぁぃぅぇぉァィゥェォ"]);
  for (const c of value.normalize("NFC")) {
    if (joinsPrevious.has(c) && units.length) units[units.length - 1] += c;
    else units.push(c);
  }
  return units;
}
export const normalizeOrthography = (value: string, language: ContentLanguage): string =>
  language === "fr" ? value.normalize("NFC").replace(/[’‘ʼ]/g, "'") : value.normalize("NFC");
export const normalizeAnswer = (value: string, language: ContentLanguage, locale: string): string =>
  language === "zh-Hans" || language === "ja" || language === "ko"
    ? value.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase(locale)
    : (language === "de" ? value.normalize("NFC").replace(/ß/g, "ẞ") : normalizeOrthography(value, language))
      .trim().replace(/\s+/g, " ").toLocaleUpperCase(locale);

type ValidationPackage = Omit<ContentPackage, "entries" | "languageVariants" | "categories" | "clueSets"> & {
  entries: Array<Omit<ContentEntry, "language" | "inputAlphabetId"> & { language: string; inputAlphabetId: string }>;
  languageVariants: Record<string, LanguageDefinition>;
  categories: Array<Omit<ContentPackage["categories"][number], "labels"> & { labels: Record<string, string> }>;
  clueSets?: Record<string, Partial<Record<string, { hint: string; vagueHint: string }>>>;
};

export function validatePackage(input: unknown, options: { forPublication?: boolean; availableMediaIds?: string[]; availableInputModes?: string[]; enabledLanguages?: ContentLanguage[]; allowIcelandicDraft?: boolean } = {}) {
  const issues: ValidationIssue[] = [];
  const fail = (field: string, message: string, entryId?: string) => issues.push({ entryId, field, message });
  if (!input || typeof input !== "object") return { valid: false, issues: [{ field: "package", message: "Expected a JSON object" }] };
  const p = input as Partial<ValidationPackage>;
  if (p.schemaVersion !== 1) fail("schemaVersion", "Unsupported schema version");
  if (typeof p.packageId !== "string" || !p.packageId.trim()) fail("packageId", "Missing package ID");
  if (!Array.isArray(p.categories) || !p.languageVariants || typeof p.languageVariants !== "object" || !Array.isArray(p.entries)) {
    fail("package", "Expected categories, languageVariants and entries");
    return { valid: false, issues };
  }
  if(p.entries.length>20000 || p.categories.length>2000) return {valid:false,issues:[{field:"package",message:"Package exceeds content limits"}]};
  const establishedLanguages: ContentLanguage[] = ["sv", "en", "sr", "de", "es", "zh-Hans", "ja", "ko", "fr"];
  const allowIcelandicDraft = options.allowIcelandicDraft === true && !options.forPublication;
  const languageIds: string[] = [
    ...establishedLanguages,
    ...(p.languageVariants.fi ? ["fi"] : []),
    ...(p.languageVariants.nb ? ["nb"] : []),
    ...(p.languageVariants.da ? ["da"] : []),
    ...(allowIcelandicDraft && p.languageVariants.is ? ["is"] : []),
  ];
  const optionalLanguages = new Set(["fi", "nb", "da", "is"]);
  for(const key of Object.keys(p.languageVariants)) if(!languageIds.includes(key)) fail("languageVariants",`Unsupported language: ${key}`);
  if(p.clueSets!==undefined){
    if(!p.clueSets||typeof p.clueSets!=='object'||Array.isArray(p.clueSets))fail('clueSets','Expected shared meaning clues');
    else for(const [key,set]of Object.entries(p.clueSets))for(const l of languageIds){
      const h=set?.[l];
      if (optionalLanguages.has(l) && h === undefined) continue;
      if(!h||typeof h.hint!=='string'||!h.hint.trim()||typeof h.vagueHint!=='string'||!h.vagueHint.trim()||h.hint===h.vagueHint)fail('clueSets',`Missing or identical direct/indirect clue: ${key}.${l}`);
    }
  }
  const ids = new Set<string>();
  const categories = new Set<string>();
  const media = new Set(options.availableMediaIds ?? []);
  for (const c of p.categories) {
    if (!c || typeof c.id !== "string" || !c.id || categories.has(c.id)) { fail("categories", "Missing or duplicate category ID"); continue; }
    categories.add(c.id);
    for (const l of languageIds) if (
      (!optionalLanguages.has(l) || c.labels?.[l] !== undefined || p.entries.some(e => e?.language === l && e.categoryIds?.includes(c.id))) &&
      (!c.labels || typeof c.labels[l] !== "string" || !c.labels[l].trim())
    ) fail("categories", `Missing ${l} label for ${c.id}`);
  }
  for (const l of languageIds) {
    const definition = p.languageVariants[l];
    if(definition) {
      try { if(!definition.locale || Intl.getCanonicalLocales(definition.locale).length!==1) fail("languageVariants",`Invalid locale for ${l}`); } catch { fail("languageVariants",`Invalid locale for ${l}`); }
      if(typeof definition.name!=="string"||!definition.name.trim())fail("languageVariants",`Missing name for ${l}`);
      if(definition.allowedScripts!==undefined&&(!Array.isArray(definition.allowedScripts)||definition.allowedScripts.some(s=>typeof s!=="string")))fail("languageVariants",`Invalid scripts for ${l}`);
    }
    if (!definition || typeof definition.locale !== "string" || typeof definition.alphabet !== "string" || (!definition.alphabet.length && !(Array.isArray(definition.allowedScripts)&&definition.allowedScripts.includes("Hangul")))) fail("languageVariants", `Invalid definition for ${l}`);
  }
  for (const e of p.entries) {
    if (!e || typeof e !== "object") { fail("entry", "Expected an object"); continue; }
    const id = typeof e.entryId === "string" ? e.entryId : "";
    if (!id || ids.has(id)) fail("entryId", "Missing or duplicate entry ID", id);
    ids.add(id);
    if(e.categoryLabel!==undefined&&typeof e.categoryLabel!=="string")fail("categoryLabel","Invalid category label",id);
    if(e.vagueHint!==undefined&&typeof e.vagueHint!=="string")fail("vagueHint","Invalid vague hint",id);
    if(e.partOfSpeech!==undefined&&!["noun","proper-noun","adjective","verb","tense","compound","other","adverb","preposition","interjection","particle","letter","determiner","classifier","suffix","numeral","pronoun","conjunction","subjunction","na-adjective","adnominal","adverbial-expression","adjectival-expression","verbal-expression"].includes(e.partOfSpeech))fail("partOfSpeech","Unknown word class",id);
    if(e.practiceKind!==undefined&&!['word-recall','sentence-completion'].includes(e.practiceKind))fail('practiceKind','Unknown learning aim',id);
    if(e.practiceKind==='sentence-completion'&&(!e.exercisePrompt||e.exercisePrompt==='___'))fail('practiceKind','Sentence practice needs a real sentence',id);
    if(e.grammaticalGender!==undefined&&!["masculine","feminine","common","neuter"].includes(e.grammaticalGender))fail("grammaticalGender","Invalid grammatical gender",id);
    if(e.grammaticalNumber!==undefined&&!["singular","plural"].includes(e.grammaticalNumber))fail("grammaticalNumber","Invalid grammatical number",id);
    if(e.learningGoals!==undefined&&(!Array.isArray(e.learningGoals)||e.learningGoals.some(g=>!["tense","compound","open-compound","hyphenated-compound","closed-compound"].includes(g))||new Set(e.learningGoals).size!==e.learningGoals.length))fail("learningGoals","Invalid or duplicate learning goal",id);
    if (e.exerciseType === 'nursery-lyric') {
      if (typeof e.lyricPrompt !== 'string' || !e.lyricPrompt.includes('＿')) fail('lyricPrompt','Missing masked song line',id);
      if (typeof e.lyricSongTitle !== 'string' || !e.lyricSongTitle.trim()) fail('lyricSongTitle','Missing song title',id);
      if (typeof e.lyricPrompt === 'string' && typeof e.acceptedAnswers?.[0] === 'string' &&
          e.lyricPrompt.normalize('NFC').toLocaleUpperCase().includes(e.acceptedAnswers[0].normalize('NFC').toLocaleUpperCase()))
          fail('lyricPrompt','The visible song line gives away the answer',id);
    }
    if (e.answerFormInstructions !== undefined) {
      const instructions = e.answerFormInstructions;
      if (e.exerciseType !== 'vocabulary' || !instructions || typeof instructions !== 'object' || Array.isArray(instructions) ||
          [e.language, ...Object.keys(e.hintTranslations ?? {})].some(language => !Object.prototype.hasOwnProperty.call(instructions, language)) ||
          Object.entries(instructions).some(([language, text]) => !languageIds.includes(language) || typeof text !== 'string' || !text.trim())) {
        fail('answerFormInstructions', 'Expected vocabulary answer-form instructions in the word and authored clue languages', id);
      }
    }
    if (typeof e.conceptId !== "string" || !e.conceptId) fail("conceptId", "Missing concept ID", id);
    if (!languageIds.includes(e.language)) fail("language", "Unsupported language", id);
    if (!languageIds.includes(e.inputAlphabetId)) fail("inputAlphabetId", "Unsupported input alphabet", id);
    if (allowIcelandicDraft && e.language === "is" && e.reviewStatus !== "draft") {
      fail("reviewStatus", "Icelandic entries are limited to draft validation", id);
    }
    if (!Array.isArray(e.categoryIds) || !e.categoryIds.length || e.categoryIds.some(c => !categories.has(c))) fail("categoryIds", "Missing or unknown category", id);
    if (typeof e.displayWord !== "string" || !e.displayWord.trim()) fail("displayWord", "Missing displayed word", id);
    if (typeof e.hint !== "string" || !e.hint.trim()) fail("hint", "Missing hint", id);
    if(e.caseSensitive!==undefined&&typeof e.caseSensitive!=='boolean')fail('caseSensitive','Expected a boolean',id);
    if(e.exerciseKey!==undefined&&(typeof e.exerciseKey!=='string'||!e.exerciseKey.trim()))fail('exerciseKey','Expected an explicit exercise variant',id);
    if(e.translationEntryIds!==undefined){
      if(!e.translationEntryIds||typeof e.translationEntryIds!=='object'||Array.isArray(e.translationEntryIds))fail('translationEntryIds','Expected reviewed entry links',id);
      else for(const [language,targetId] of Object.entries(e.translationEntryIds)){
        const target=p.entries.find(item=>item?.entryId===targetId);
        if(!languageIds.includes(language)||typeof targetId!=='string'||!target||target.language!==language||target.reviewStatus!=='published'||e.exerciseKey||target.exerciseKey||!['vocabulary','character-vocabulary','kana-reading','hangul-vocabulary'].includes(e.exerciseType)||target.exerciseType!=='vocabulary')fail('translationEntryIds','Invalid vocabulary translation target',id);
      }
    }
    if(e.supportClueKey!==undefined){
      if(typeof e.supportClueKey!=='string'||!p.clueSets?.[e.supportClueKey])fail('supportClueKey','Unknown meaning clue set',id);
      if(e.exerciseType!=='grammar-completion'||typeof e.exercisePrompt!=='string'||!e.exercisePrompt.includes('___'))fail('exercisePrompt','Missing native gap context',id);
      if(e.clueTemplate)fail('clueTemplate','Shared meaning clues must not use instruction-only fallback',id);
    }
    if(e.clueTemplate!==undefined&&(e.clueTemplate!=='wordclass-context'||!e.hint?.includes('\n')||!e.vagueHint?.includes('\n')||e.exerciseType!=='grammar-completion'))fail('clueTemplate','Invalid word-class context template',id);
    if(e.hintTranslations!==undefined){
      if(!e.hintTranslations||typeof e.hintTranslations!=='object'||Array.isArray(e.hintTranslations))fail('hintTranslations','Expected language-specific hints',id);
      else for(const [language,translation] of Object.entries(e.hintTranslations)){
        if(!languageIds.includes(language)||!translation||typeof translation.hint!=='string'||!translation.hint.trim()||(translation.vagueHint!==undefined&&(typeof translation.vagueHint!=='string'||!translation.vagueHint.trim())))fail('hintTranslations','Invalid translated hint',id);
      }
    }
    if(e.supportCluesFromEntryId!==undefined){
      const target=p.entries.find(t=>t.entryId===e.supportCluesFromEntryId);
      if(!target||target===e||target.language!==e.language||target.reviewStatus!=='published')fail('supportCluesFromEntryId','Invalid same-language clue source',id);
      else for(const language of establishedLanguages.filter(l=>l!==e.language)){
        const peer=p.entries.filter(t=>t.conceptId===target.conceptId&&t.language===language&&t.reviewStatus==='published');
        const clue=e.hintTranslations?.[language];
        if(peer.length!==1||clue?.hint!==peer[0].hint||clue?.vagueHint!==peer[0].vagueHint)fail('supportCluesFromEntryId','Variant needs reviewed direct and indirect support in every other language',id);
      }
    }
    if (!["easy", "hard"].includes(e.difficulty)) fail("difficulty", "Invalid difficulty", id);
    if (typeof e.exerciseType !== "string" || !e.exerciseType) fail("exerciseType", "Missing exercise type", id);
    if (!["draft", "reviewed", "published"].includes(e.reviewStatus)) fail("reviewStatus", "Invalid status", id);
    const swedishSign = ["swedish-sign","swedish-fingerspelling"].includes(e.exerciseType) && e.inputAlphabetId==="sv";
    if (swedishSign && (e.inputMode??"alphabet")!=="alphabet")fail('inputMode','Swedish sign exercises use the Swedish alphabet',id);
    if (!swedishSign && (e.language === "zh-Hans" || e.language === "ja" || e.language === "ko")) {
      if (typeof e.reading !== "string" || !e.reading.trim()) fail("reading", "CJK entries need an explicit reading", id);
      if (e.language === "zh-Hans" && !["hanzi-tiles", "pinyin"].includes(e.inputMode ?? "")) fail("inputMode", "Mandarin needs hanzi tiles or explicit pinyin mode", id);
      if (e.language === "ja" && e.inputMode !== "kana") fail("inputMode", "This Japanese pilot needs kana input", id);
      if (e.language === "ko" && e.inputMode !== "hangul") fail("inputMode", "Korean needs Hangul input", id);
      if (!Array.isArray(e.answerUnits) || !e.answerUnits.length || e.answerUnits.some(u => typeof u !== "string" || !u.length) || e.answerUnits.join("") !== e.acceptedAnswers?.[0]) fail("answerUnits", "Answer units must exactly reconstruct the canonical answer", id);
      if (e.language === "zh-Hans" && e.pronunciationSystem !== "pinyin") fail("pronunciationSystem", "Mandarin reading must identify pinyin", id);
      if (e.language === "ja" && e.pronunciationSystem !== "kana") fail("pronunciationSystem", "Japanese reading must identify kana", id);
      if (e.language === "ko" && e.pronunciationSystem !== "hangul") fail("pronunciationSystem", "Korean reading must identify Hangul", id);
      if (e.language === "ko" && e.composition) {
        try { if (composeHangul(e.composition.initial, e.composition.medial, e.composition.final) !== e.acceptedAnswers?.[0]) fail("composition", "Hangul components do not match the answer", id); }
        catch { fail("composition", "Invalid Hangul composition", id); }
      }
    }
    const definition = p.languageVariants[e.inputAlphabetId];
    if (!Array.isArray(e.acceptedAnswers) || !e.acceptedAnswers.length) fail("acceptedAnswers", "Missing answers", id);
    else for (const answer of e.acceptedAnswers) {
      if (typeof answer !== "string" || !answer.trim()) { fail("acceptedAnswers", "Empty or non-string answer", id); continue; }
      if (answer !== answer.normalize("NFC") || answer !== answer.trim()) fail("acceptedAnswers", "Answer must be NFC and trimmed", id);
      if (definition && typeof definition.alphabet === "string") {
        const allowed = (c: string) => e.language === "ko" && e.inputMode === "hangul"
          ? Array.isArray(definition.allowedScripts) && definition.allowedScripts.includes("Hangul") && (/^[가-힣]$/u.test(c) || c === " ")
          : e.language === "zh-Hans" && e.inputMode === "hanzi-tiles"
          ? Array.isArray(definition.allowedScripts) && definition.allowedScripts.includes("Han") && /\p{Script=Han}/u.test(c)
          : definition.alphabet.includes(c) || c === " " || c === "-" || (e.language === "ja" && c === "・") || (e.language === "fr" && ["'", "’"].includes(c));
        const missing = [...new Set([...answer].filter(c => !allowed(c)))];
        if (missing.length) fail("acceptedAnswers", `Unavailable input characters: ${missing.join(" ")}`, id);
      }
    }
    if (options.forPublication) {
      if (!(options.enabledLanguages ?? ["sv", "en", "sr"]).some(language => language === e.language)) fail("language", "Language not enabled in the current app", id);
      if (!(options.availableInputModes ?? ["alphabet"]).includes(e.inputMode ?? "alphabet")) fail("inputMode", "Required game input mode is not implemented/enabled", id);
      if (e.reviewStatus === "draft") fail("reviewStatus", "Draft content needs language review", id);
      if (e.requiredMediaId && !media.has(e.requiredMediaId)) fail("requiredMediaId", "Required reviewed media is missing", id);
    }
  }
  return { valid: issues.length === 0, issues };
}




