const nounNominativeSingularInstructions = Object.freeze({
  is: 'Skrifaðu nafnorðið í nefnifalli eintölu án greinis.',
  sv: 'Svara med substantivet i obestämd nominativ singular.',
  en: 'Answer with the noun in indefinite nominative singular.',
  sr: 'Одговори именицом у неодређеном номинативу једнине.',
  de: 'Antworte mit dem Substantiv im unbestimmten Nominativ Singular.',
  es: 'Responde con el sustantivo en nominativo singular indefinido.',
  'zh-Hans': '请用名词的不定单数主格作答。',
  ja: '名詞の不定単数主格で答えましょう。',
  ko: '명사의 부정 단수 주격으로 답하세요.',
  fr: 'Réponds avec le nom au nominatif singulier indéfini.',
  fi: 'Vastaa substantiivin epämääräisellä nominatiivin yksiköllä.',
  nb: 'Svar med substantivet i ubestemt nominativ entall.',
  da: 'Svar med substantivet i ubestemt nominativ ental.',
});

function adaptIcelandicOrdinarySourceRows(rows) {
  return rows.map(row => {
    const oldNounShape = row.partOfSpeech === 'noun'
      && row.grammaticalCase === 'nominative'
      && row.grammaticalNumber === 'singular'
      && row.definiteness === 'indefinite'
      && !row.answerFormInstruction
      && !row.answerFormInstructions;
    if (!oldNounShape) return row;
    return {
      ...row,
      answerFormInstruction: nounNominativeSingularInstructions.is,
      answerFormInstructions: {...nounNominativeSingularInstructions},
    };
  });
}

const schoolTechnologySourcePath = 'content/source/icelandic-23.json';
const reviewedSchoolTechnologyNumber = {
  'is.ordinary.23.01': 'singular',
  'is.ordinary.23.02': 'singular',
  'is.ordinary.23.03': 'singular',
  'is.ordinary.23.04': 'plural',
  'is.ordinary.23.05': 'singular',
  'is.ordinary.23.06': 'singular',
  'is.ordinary.23.07': 'singular',
  'is.ordinary.23.08': 'singular',
  'is.ordinary.23.09': 'singular',
  'is.ordinary.23.10': 'singular',
  'is.ordinary.23.11': 'singular',
  'is.ordinary.23.12': 'singular',
  'is.ordinary.23.13': 'singular',
  'is.ordinary.23.14': 'singular',
  'is.ordinary.23.15': 'singular',
  'is.ordinary.23.16': 'singular',
};

const reviewedSchoolTechnologySource = {
  sourcePath: schoolTechnologySourcePath,
  rows: require('../' + schoolTechnologySourcePath).rows
    .filter(row => Object.hasOwn(reviewedSchoolTechnologyNumber, row.entryId))
    .map(row => {
      const number = reviewedSchoolTechnologyNumber[row.entryId];
      if (row.grammaticalNumber !== `${number}-review-required`) {
        throw new Error(`School technology source number changed: ${row.entryId}`);
      }
      return { ...row, grammaticalNumber: number };
    }),
};

const reviewedHomeFixtureSource = {
  sourcePath: 'content/source/icelandic-291.json',
  rows: require('../content/source/icelandic-291.json').rows,
};

const reviewedDoorPartsSource = {
  sourcePath: 'content/source/icelandic-295.json',
  rows: require('../content/source/icelandic-295.json').rows,
};

const reviewedShoeRackSource = {
  sourcePath: 'content/source/icelandic-300.json',
  rows: require('../content/source/icelandic-300.json').rows,
};

const reviewedCoatRackSource = {
  sourcePath: 'content/source/icelandic-302.json',
  rows: require('../content/source/icelandic-302.json').rows,
};

const reviewedHallStorageSources = ['305', '307'].map(block => ({
  sourcePath: `content/source/icelandic-${block}.json`,
  rows: adaptIcelandicOrdinarySourceRows(require(`../content/source/icelandic-${block}.json`).rows),
}));

const reviewedHallStorageGrammarSources = ['306', '308'].map(block => {
  const source = require(`../content/source/icelandic-${block}.json`);
  const rows = source.rows.map(row => {
    const evidence = row.formEvidence;
    if (row.grammaticalCase !== 'nominative' || row.grammaticalNumber !== 'plural' ||
        row.definiteness !== 'indefinite' || evidence?.grammaticalCase !== row.grammaticalCase ||
        evidence.grammaticalNumber !== row.grammaticalNumber || evidence.definiteness !== row.definiteness ||
        evidence.kind !== 'attested-nominative-plural-form' ||
        evidence.observedForm?.toLocaleUpperCase('is') !== row.displayWord ||
        !evidence.lemma || !evidence.attestedPhrase || !evidence.sources?.[0]?.url) {
      throw new Error(`Invalid nominative plural attestation for ${row.entryId}`);
    }
    const baseForm = evidence.lemma.toLocaleUpperCase('is');
    const authoredPairs = {is: {hint: row.hint, vagueHint: row.vagueHint}, ...row.hintTranslations};
    const pairs = Object.fromEntries(Object.entries(authoredPairs).map(([locale, pair]) => {
      if (!pair.hint.includes(evidence.lemma)) {
        throw new Error(`Missing base form in ${row.entryId}/${locale}`);
      }
      return [locale, {...pair, hint: pair.hint.replace(evidence.lemma, baseForm)}];
    }));
    const {is: native, ...hintTranslations} = pairs;
    return {
      ...row,
      ...native,
      hintTranslations,
      usageEvidence: {sources: evidence.sources, attestedPhrase: evidence.attestedPhrase},
    };
  });
  return {...source, stage: 'ordinary-source-candidate-not-runtime', rows};
});

const reviewedHomeEntrySource = {
  sourcePath: 'content/source/icelandic-294.json',
  rows: require('../content/source/icelandic-294.json').rows,
};

const reviewedPlumAndGarlicSource = {
  sourcePath: 'content/source/icelandic-food-plurals-parent-20261208.json',
  rows: require('../content/source/icelandic-food-plurals-parent-20261208.json').rows,
};

// These reviewed sources predate the compiler's plural schema. Retain the
// original attestation scope even when nominative and accusative share a form.
function adaptReviewedHomePluralAttestations(source, acceptedScopes) {
  const rows = source.rows.map(row => {
    const evidence = row.formEvidence;
    if (row.grammaticalCase !== 'nominative' || row.grammaticalNumber !== 'plural' ||
        row.definiteness !== 'indefinite' || evidence?.observedForm?.toLocaleUpperCase('is') !== row.displayWord ||
        !acceptedScopes.includes(evidence.attestationScope) || !evidence.source) {
      throw new Error(`Invalid plural attestation for ${row.entryId}`);
    }
    return {
      ...row,
      usageEvidence: {
        sources: [{url: evidence.source}],
        inflectionTag: 'NFFT',
        attestedLemma: evidence.lemma,
        attestationScope: evidence.attestationScope,
      },
    };
  });
  return {...source, stage: 'ordinary-source-candidate-not-runtime', rows};
}

const reviewedHomePluralSource = adaptReviewedHomePluralAttestations(
  require('../content/source/icelandic-298.json'), ['plural-heading'],
);
const reviewedHomeFixturePluralSource = adaptReviewedHomePluralAttestations(
  require('../content/source/icelandic-293.json'),
  ['nominative-plural-in-context', 'accusative-plural-shared-form', 'plural-heading'],
);

const shoeRackForms = require('../content/source/icelandic-301.json');
const reviewedShoeRackDefiniteSource = {
  ...shoeRackForms,
  rows: shoeRackForms.rows.filter(row => row.grammaticalNumber === 'singular'),
};
const reviewedShoeRackPluralSource = adaptReviewedHomePluralAttestations({
  ...shoeRackForms,
  rows: shoeRackForms.rows.filter(row => row.grammaticalNumber === 'plural'),
}, ['plural-category-heading']);
const reviewedShoeRackGrammarSources = [reviewedShoeRackDefiniteSource, reviewedShoeRackPluralSource];

const baseFormLabels = Object.freeze({
  sv: 'Grundform', en: 'Base form', sr: 'Основни облик', de: 'Grundform', es: 'Forma básica',
  'zh-Hans': '基本形式', ja: '基本形', ko: '기본형', fr: 'Forme de base', fi: 'Perusmuoto',
  nb: 'Grunnform', da: 'Grundform', is: 'Grunnmynd',
});

function adaptLegacyNounPluralSource(source, stagedEntries, clueLocales) {
  if (source.stage === 'ordinary-grammar-source-candidate-not-runtime') return source;
  if (source.stage !== 'ordinary-source-candidate-not-runtime') throw new Error(`Unsupported grammar source stage: ${source.stage}`);
  const parents = new Map(stagedEntries.map(entry => [entry.entryId, entry]));
  const rows = source.rows.map(row => {
    const parent = parents.get(row.sourceEntryId);
    if (!parent) throw new Error(`Missing selected parent for ${row.entryId}`);
    const sourcePairs = {is: {hint: row.hint, vagueHint: row.vagueHint}, ...row.hintTranslations};
    const reusedSemanticFragments = Object.fromEntries(clueLocales.map(locale => [
      locale,
      locale === 'is' ? parent.vagueHint : parent.hintTranslations[locale].vagueHint,
    ]));
    const pairs = Object.fromEntries(clueLocales.map(locale => {
      const pair = sourcePairs[locale];
      const base = `${baseFormLabels[locale]}: ${parent.displayWord}.`;
      return [locale, {
        hint: pair.hint.includes(parent.displayWord) ? pair.hint : `${pair.hint} ${base}`,
        vagueHint: `${pair.vagueHint} ${reusedSemanticFragments[locale]}`,
      }];
    }));
    const evidence = row.usageEvidence?.sources?.[0];
    return {
      entryId: row.entryId,
      baseEntryId: row.sourceEntryId,
      parentLemma: parent.displayWord,
      displayWord: row.displayWord,
      acceptedAnswers: [...row.acceptedAnswers],
      partOfSpeech: row.partOfSpeech,
      exerciseType: 'grammar-completion',
      kind: 'noun-plural',
      target: {grammaticalCase: 'nominative', grammaticalNumber: 'plural', definiteness: 'indefinite'},
      context: row.sentence,
      level: row.level,
      levelReason: row.levelReason,
      pairs,
      reusedSemanticFragments,
      primaryFormEvidence: {
        read: Boolean(evidence?.url),
        url: evidence?.url,
        location: row.usageEvidence?.attestedPhrase ??
          `${row.usageEvidence?.inflectionTag ?? 'plural form'} for ${row.usageEvidence?.attestedLemma ?? parent.displayWord}`,
      },
      review: 'Older reviewed noun-plural source adapted to the current grammar schema without changing its stable ID or answer.',
    };
  });
  return {
    ...source,
    stage: 'ordinary-grammar-source-candidate-not-runtime',
    wordLanguage: 'is',
    clueLocales: [...clueLocales],
    stagedEntries: rows.length,
    newNativePairs: rows.length,
    newSupportPairs: rows.length * (clueLocales.length - 1),
    sourcePairs: rows.length * clueLocales.length,
    rows,
  };
}

const reviewedHomeDefiniteSource = require('../content/source/icelandic-296.json');
const reviewedHomeFixtureDefiniteSource = require('../content/source/icelandic-292.json');
const reviewedDoorPartSources = [
  require('../content/source/icelandic-297.json'),
  require('../content/source/icelandic-299.json'),
];
const reviewedDoorPartGrammarSources = reviewedDoorPartSources.flatMap(source => {
  const singular = source.rows.filter(row => row.grammaticalNumber === 'singular');
  const plurals = source.rows.filter(row => row.grammaticalNumber === 'plural').map(row => {
    const evidence = row.formEvidence;
    if (!evidence || evidence.grammaticalCase !== 'nominative' ||
        evidence.grammaticalNumber !== 'plural' || evidence.definiteness !== 'indefinite' ||
        row.grammaticalCase !== evidence.grammaticalCase || row.definiteness !== evidence.definiteness ||
        evidence.observedForm.toLocaleUpperCase('is') !== row.displayWord ||
        !evidence.source || !evidence.attestedPhrase) {
      throw new Error(`Invalid nominative plural attestation for ${row.entryId}`);
    }
    return {...row, usageEvidence: {
      sources: [{url: evidence.source}],
      attestedPhrase: evidence.attestedPhrase,
    }};
  });
  return [
    {...source, rows: singular},
    {...source, stage: 'ordinary-source-candidate-not-runtime', rows: plurals},
  ];
});

const reviewedCoatRackGrammarSources = [
  require('../content/source/icelandic-303.json'),
  require('../content/source/icelandic-304.json'),
].map(source => {
  const rows = source.rows.map(row => {
    const { grammaticalCase, grammaticalGender, grammaticalNumber, definiteness, usageEvidence } = row;
    if (!usageEvidence.dictionaryParadigmVerified || usageEvidence.grammaticalGender !== grammaticalGender ||
        usageEvidence.paradigmSlot !== `${grammaticalNumber}-${definiteness}-${grammaticalCase}` ||
        !/^https:\/\/bin\.arnastofnun\.is\//u.test(usageEvidence.source) ||
        !/^[^_]*_{6}[^_]*$/u.test(row.prompt)) {
      throw new Error(`Invalid definite noun paradigm or prompt for ${row.entryId}`);
    }
    const sentence = row.prompt.replace('______', '___');
    const { is, sv } = grammaticalNumber === 'singular' ? {
      is: 'Hér er átt við eina opna grind fyrir yfirhafnir. Notaðu eintölu með greini.',
      sv: 'Det handlar om en bestämd ställning i hallen. Verben står i singular.',
    } : {
      is: 'Við innganginn eru fleiri en ein slík grind fyrir yfirhafnir. Notaðu fleirtölu með greini.',
      sv: 'Flera sådana ställningar står vid ingången. Använd bestämd plural.',
    };
    const cluePairs = {is: row, ...row.hintTranslations};
    const reviewedVagueHints = {is, sv};
    const pairs = Object.fromEntries(Object.entries(cluePairs).map(([locale, pair]) => [locale, {
      hint: `${pair.hint} ${baseFormLabels[locale]}: ${usageEvidence.attestedLemma}. ${sentence}`,
      vagueHint: `${reviewedVagueHints[locale] ?? pair.vagueHint} ${sentence}`,
    }]));
    const {is: native, ...hintTranslations} = pairs;
    return {
      ...row,
      ...native,
      hintTranslations,
      sentence,
      formEvidence: {
        source: usageEvidence.source,
        lemma: usageEvidence.attestedLemma,
        observedForm: usageEvidence.attestedForm,
        grammaticalCase,
        grammaticalNumber,
        definiteness,
        attestedPhrase: usageEvidence.paradigmSlot,
      },
    };
  });
  return {...source, stage: 'ordinary-grammar-source-candidate-not-runtime', rows};
});

function definiteNounMeaningAnchor(parent, locale) {
  const hint = locale === 'is' ? parent.vagueHint : parent.hintTranslations[locale].vagueHint;
  return hint.match(/^.+?[.!?](?=\s|$)/u)?.[0] ?? hint;
}

function adaptReviewedDefiniteNounSource(source, stagedEntries, clueLocales) {
  const parents = new Map(stagedEntries.map(entry => [entry.entryId, entry]));
  const rows = source.rows.map(row => {
    const parent = parents.get(row.sourceEntryId);
    if (!parent) throw new Error(`Missing definite noun parent for ${row.entryId}`);
    const evidence = row.formEvidence;
    const target = {grammaticalCase: row.grammaticalCase, grammaticalNumber: row.grammaticalNumber, definiteness: row.definiteness};
    if (row.grammaticalGender !== parent.grammaticalGender ||
        evidence.lemma.toLocaleUpperCase('is') !== parent.displayWord ||
        evidence.observedForm.toLocaleUpperCase('is') !== row.displayWord ||
        Object.keys(target).some(feature => evidence[feature] !== target[feature])) {
      throw new Error(`Invalid definite noun attestation for ${row.entryId}`);
    }
    const sourcePairs = {is: row, ...row.hintTranslations};
    const reusedSemanticFragments = Object.fromEntries(clueLocales.map(locale => [
      locale, definiteNounMeaningAnchor(parent, locale),
    ]));
    const pairs = Object.fromEntries(clueLocales.map(locale => {
      const {hint, vagueHint} = sourcePairs[locale];
      const anchor = reusedSemanticFragments[locale];
      return [locale, {
        hint: hint.replace(evidence.lemma, parent.displayWord),
        vagueHint: vagueHint.includes(anchor) ? vagueHint : `${anchor} ${vagueHint}`,
      }];
    }));
    return {
      entryId: row.entryId,
      baseEntryId: row.sourceEntryId,
      parentLemma: parent.displayWord,
      displayWord: row.displayWord,
      acceptedAnswers: row.acceptedAnswers,
      partOfSpeech: row.partOfSpeech,
      exerciseType: row.exerciseType,
      kind: `noun-definite-${target.grammaticalNumber}`,
      target,
      context: row.sentence,
      level: row.level,
      levelReason: row.levelReason,
      pairs,
      reusedSemanticFragments,
      primaryFormEvidence: {
        read: true,
        url: evidence.source,
        location: evidence.attestedPhrase,
      },
    };
  });
  return {...source, wordLanguage: 'is', clueLocales, newSupportPairs: rows.length * (clueLocales.length - 1), rows};
}

function adaptIcelandicGrammarSource(source, stagedEntries, clueLocales) {
  const isReviewedDefiniteSource = source.id === reviewedHomeDefiniteSource.id ||
    source.id === reviewedHomeFixtureDefiniteSource.id ||
    (source.id === shoeRackForms.id && source.stage === shoeRackForms.stage) ||
    (source.stage === 'ordinary-grammar-source-candidate-not-runtime' &&
      [...reviewedDoorPartSources, ...reviewedCoatRackGrammarSources].some(reviewed => reviewed.id === source.id));
  return isReviewedDefiniteSource
    ? adaptReviewedDefiniteNounSource(source, stagedEntries, clueLocales)
    : adaptLegacyNounPluralSource(source, stagedEntries, clueLocales);
}

module.exports = {
  adaptIcelandicGrammarSource,
  definiteNounMeaningAnchor,
  reviewedHomeDefiniteSource,
  reviewedHomeFixtureDefiniteSource,
  reviewedHomeFixturePluralSource,
  reviewedDoorPartGrammarSources,
  reviewedShoeRackGrammarSources,
  reviewedShoeRackSource,
  reviewedCoatRackGrammarSources,
  reviewedCoatRackSource,
  reviewedHallStorageSources,
  reviewedHallStorageGrammarSources,
  adaptIcelandicOrdinarySourceRows,
  adaptLegacyNounPluralSource,
  nounNominativeSingularInstructions,
  reviewedSchoolTechnologySource,
  reviewedHomeEntrySource,
  reviewedHomeFixtureSource,
  reviewedDoorPartsSource,
  reviewedHomePluralSource,
  reviewedPlumAndGarlicSource,
};
