#!/usr/bin/env python3
"""Export a read-only inventory of the catalog, including unpublished entries.

Run: python3 scripts/inventory-vocabulary.py --output-dir /tmp/blomkampen-inventory
Concept grouping is a technical aid, not proof of translation quality.
"""
import argparse
import csv
import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def inventory(bank, destination):
    destination.mkdir(parents=True, exist_ok=True)
    languages = list(bank['languageVariants'])
    entries = bank['entries']
    categories = {c['id']: c.get('labels', {}).get('sv', c['id']) for c in bank['categories']}
    counts = Counter((e['language'], e['reviewStatus']) for e in entries)
    concepts = defaultdict(lambda: defaultdict(list))
    for e in entries:
        if e.get('exerciseType') in ('vocabulary', 'character-vocabulary', 'kana-reading', 'hangul-vocabulary') and e.get('reviewStatus') == 'published':
            concepts[e['conceptId']][e['language']].append(e)
    fields = ['entryId', 'conceptId', 'language', 'reviewStatus', 'displayWord', 'acceptedAnswers', 'categoryIds', 'categoriesSv', 'difficulty', 'exerciseType', 'partOfSpeech', 'hint', 'vagueHint']
    with (destination / 'alla-poster.csv').open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        for entry in entries:
            row = {k: entry.get(k, '') for k in fields}
            row['acceptedAnswers'] = ' | '.join(entry.get('acceptedAnswers', []))
            row['categoryIds'] = ' | '.join(entry.get('categoryIds', []))
            row['categoriesSv'] = ' | '.join(categories.get(c, c) for c in entry.get('categoryIds', []))
            writer.writerow(row)
    with (destination / 'begrepp-och-luckor.csv').open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=['conceptId', *languages, 'missingLanguages', 'multipleEntries'])
        writer.writeheader()
        for concept, by_language in sorted(concepts.items()):
            row = {'conceptId': concept}
            for language in languages:
                row[language] = ' | '.join(e['displayWord'] for e in by_language.get(language, []))
            row['missingLanguages'] = ' | '.join(lang for lang in languages if not by_language.get(lang))
            row['multipleEntries'] = ' | '.join(lang for lang in languages if len(by_language.get(lang, [])) > 1)
            writer.writerow(row)
    summary = {'totalEntries': len(entries), 'byLanguageAndStatus': {lang: {status: counts[(lang, status)] for status in ('published', 'reviewed', 'draft')} for lang in languages}, 'publishedVocabularyConcepts': len(concepts), 'conceptsWithMissingLanguages': sum(any(not by.get(lang) for lang in languages) for by in concepts.values()), 'conceptsWithMultipleEntriesPerLanguage': sum(any(len(by.get(lang, [])) > 1 for lang in languages) for by in concepts.values()), 'note': 'Teknisk inventering. En lucka eller flera poster kan vara avsiktliga; begrepps-ID och antal bevisar inte korrekt översättning eller granskning.'}
    (destination / 'sammanfattning.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return summary

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--catalog', type=Path, default=ROOT / 'src/content/catalog.json')
    parser.add_argument('--output-dir', type=Path, required=True)
    args = parser.parse_args()
    summary = inventory(json.loads(args.catalog.read_text(encoding='utf-8')), args.output_dir)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
