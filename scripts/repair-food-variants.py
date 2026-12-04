"""Add reviewed support clues to explicit legacy variants without deleting exercises."""
import json
from pathlib import Path
root = Path(__file__).resolve().parent.parent
path = root / 'src/content/catalog.json'
bank = json.loads(path.read_text())
before = json.dumps(bank, ensure_ascii=False, sort_keys=True)
by_id = {e['entryId']: e for e in bank['entries']}
variants = {
    'legacy.sv.0123': {'legacy.en.0588': 'PANCAKE', 'legacy.sr.0587': 'ПАЛАЧИНКА',
                     'legacy.sv.0586': 'PANNKAKA', 'extension.fr.sv.0586': 'crêpe'},
    'legacy.sv.0125': {'legacy.en.0591': 'SANDWICH', 'legacy.sr.0590': 'СЕНДВИЧ',
                     'legacy.sv.0594': 'SMÖRGÅS', 'extension.fr.sv.0594': 'sandwich'},
    'legacy.sv.0124': {'legacy.en.0592': 'MEATBALL', 'legacy.sr.0592': 'ЋУФТА'},
}
for canonical_id, expected_variants in variants.items():
    canonical = by_id[canonical_id]
    peers = [e for e in bank['entries'] if e['conceptId'] == canonical['conceptId'] and e['reviewStatus'] == 'published']
    assert len(peers) == 9 and len({e['language'] for e in peers}) == 9
    for eid, expected in expected_variants.items():
        entry = by_id[eid]
        assert entry['displayWord'] == expected and entry['reviewStatus'] == 'published'
        entry['hintTranslations'] = {e['language']: {'hint': e['hint'], 'vagueHint': e['vagueHint']}
                                     for e in peers if e['language'] != entry['language']}
        # Keep the variant's own word, clue, level, category and compound goals.
        # A translated clue does not assert equivalence of grammar exercises.
        entry['reviewNote'] = 'Explicit meaning review of legacy food variant; translated support clues reviewed against canonical food meaning. Local exercise retained.'
if json.dumps(bank, ensure_ascii=False, sort_keys=True) != before:
    bank['revision'] += 1
    path.write_text(json.dumps(bank, ensure_ascii=False, indent=2) + '\n')
print('10 legacy food variants: eight support languages each; original exercises retained.')
