import type { ContentEntry, ContentLanguage, ContentPackage } from './validation';

// Presentation-only orthography. Keep reviewed source wording and signatures intact.
// Never infer sentence boundaries from capitals (German nouns, names), abbreviations
// or decimal/ordinal dots. Explicit newlines delimit the clue and exercise context.
export function formatHintText(text: string, language: ContentLanguage): string {
  const cjk = language === 'zh-Hans' || language === 'ja';
  return text.split('\n').map(raw => {
    let line = raw.trim();
    if (!line || /^_+$/.test(line)) return line;
    if (!cjk && language !== 'ko') {
      // A gap or quoted example at the start must not capitalize a later word.
      line = line.replace(/^([^\p{L}\p{N}_"'«“„‘「『]*)(\p{Ll})/u,
        (_, prefix: string, letter: string) => prefix + letter.toLocaleUpperCase(language));
    }
    // Parenthetical infinitive/form notes follow an already completed sentence.
    if (/[.!?。！？…][\s\S]*\([^()]*\)$/.test(line)) return line;
    if (/[.!?。！？…]["'”’»」』）)]*$/.test(line)) return line;
    // Quotes containing an example word close before the enclosing clue's stop.
    return line + (cjk ? '。' : '.');
  }).join('\n');
}

export function formatEntryHint(text: string, entry: ContentEntry, language: ContentLanguage): string {
  // A translated instruction can precede a native-language gap sentence.
  return text.split('\n').map((line, index) =>
    formatHintText(line, index > 0 && line.includes('___') ? entry.language : language)
  ).join('\n');
}

export function formatCatalogHints(source: ContentPackage): ContentPackage {
  const clueSets = source.clueSets && Object.fromEntries(Object.entries(source.clueSets).map(([key, set]) =>
    [key, Object.fromEntries(Object.entries(set).map(([language, pair]) => [language, {
      hint: formatHintText(pair.hint, language as ContentLanguage),
      vagueHint: formatHintText(pair.vagueHint, language as ContentLanguage),
    }]))]
  )) as ContentPackage['clueSets'];
  return { ...source, clueSets, entries: source.entries.map(entry => {
    const prompt = entry.exercisePrompt && formatHintText(entry.exercisePrompt, entry.language);
    const support = entry.supportClueKey && clueSets?.[entry.supportClueKey]?.[entry.language];
    const join = (text: string, sentence?: string) => sentence === '___' ? (text.includes('___') ? text : text + ' ___') : text + '\n' + sentence;
    const append = (text: string) => join(text, prompt);
    // A clue that has been rewritten for the word itself is shown instead of the shared clue it replaced.
    const shared = entry.supportClueKey ? source.clueSets?.[entry.supportClueKey]?.[entry.language] : undefined;
    const usesShared = (field: 'hint' | 'vagueHint') => Boolean(support && prompt && shared
      && [join(shared[field], entry.exercisePrompt), append(support[field])].includes(entry[field] ?? ''));
    return {
    ...entry,
    hint: usesShared('hint') ? append(support!.hint) : formatEntryHint(entry.hint, entry, entry.language),
    vagueHint: usesShared('vagueHint') ? append(support!.vagueHint) : entry.vagueHint === undefined ? undefined : formatEntryHint(entry.vagueHint, entry, entry.language),
    ...(entry.exercisePrompt ? { exercisePrompt: formatHintText(entry.exercisePrompt, entry.language) } : {}),
    ...(entry.hintTranslations ? { hintTranslations: Object.fromEntries(Object.entries(entry.hintTranslations).map(([language, pair]) => [language, {
      ...pair,
      hint: formatEntryHint(pair!.hint, entry, language as ContentLanguage),
      vagueHint: pair!.vagueHint === undefined ? undefined : formatEntryHint(pair!.vagueHint, entry, language as ContentLanguage),
    }])) } : {}),
  }; }) };
}
