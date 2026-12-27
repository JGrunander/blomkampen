'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const x = require('./exercise-intake.cjs');

const pictures = Object.fromEntries('sol katt hatt val bil stol boll ros sked stjärna kyckling krona fisk hus mus kanin gem get bok'.split(' ').map(word => [word, word]));
pictures.musen = 'mus';
const facts = { sv: { pictures, syllables: { kanin: 'ka|nin' }, known: ['rhyme|matta|katt'] }, en: { pictures: { cat: 1, sun: 2, hat: 3 }, syllables: {}, known: [] } };
const empty = { version: 1, packages: [], blocked: {} };
const rhyme = (cue, answer, others) => ({ mode: 'rhyme', round: ['Vad rimmar på ' + cue + '?', answer, [answer, ...others]] });
const draft = (exercises, name = 'S01', letter = 'a', language = 'sv') => ({ ref: 'drafts/sound-play/' + language + '/' + name, blob: letter.repeat(40), text: JSON.stringify({ language, exercises }) });
const plan = (drafts, ledger = empty) => x.select({ drafts, facts, ledger });

test('reads only deliveries made under the current plan', () => {
  for (const ref of ['drafts/sound-play/sv/S01', 'drafts/sound-play/en/E03', 'drafts/sound-play/sv/sv-rhyme-20261226-01', 'drafts/sound-play/sv/sv-rhyme-20270103-01']) assert.equal(x.currentDelivery(ref), true, ref);
  for (const ref of ['drafts/sound-play/sv/sv-rhyme-20261123-01', 'drafts/sound-play/da/S01', 'drafts/clues/sv/B001', 'drafts/sound-play/sv/old']) assert.equal(x.currentDelivery(ref), false, ref);
});

test('judges Swedish sounds, not letters', () => {
  for (const [a, b] of [['sked', 'stjärna'], ['kyckling', 'tjuv'], ['get', 'jacka'], ['cykel', 'sol'], ['ljus', 'hjul']]) assert.equal(x.firstSound(a), x.firstSound(b), a + ' ' + b);
  for (const [a, b] of [['kjol', 'katt'], ['gem', 'get'], ['keps', 'kyrka']]) assert.notEqual(x.firstSound(a), a === 'gem' ? 'g' : x.firstSound(b), a + ' ' + b);
  assert.equal(x.lastSound('lax'), x.lastSound('gris'));
  assert.equal(x.lastSound('älg'), x.lastSound('haj'));
  assert.notEqual(x.lastSound('ring'), x.lastSound('tåg'));
});

test('stops what a machine can see and leaves the rest for reading', () => {
  const [result] = plan([draft([
    rhyme('hatt', 'katt', ['sol', 'bil']), rhyme('hatt', 'katt', ['ros', 'bil']), rhyme('matta', 'katt', ['sol', 'bil']),
    rhyme('ratt', 'katt', ['sol', 'drake']), rhyme('lus', 'hus', ['mus', 'musen']), rhyme('sol', 'stol', ['sol', 'bil']), { mode: 'rhyme' }, { mode: 'dance', round: ['?', 'a', ['a', 'b', 'c']] },
  ])]);
  assert.deepEqual(result.tasks.map(task => task.key.join('|')), ['rhyme|hatt|katt']);
  assert.deepEqual(Object.values(result.rejected).sort(), ['bild saknas: drake', 'finns redan', 'finns redan', 'frågeordet är också ett svar', 'två bilder är för lika', 'okänt format', 'okänt format'].sort());
});

test('checks sounds, parts and syllables', () => {
  const [result] = plan([draft([
    { mode: 'onset', round: ['Vilket ord börjar med samma ljud som skida?', 'stjärna', ['stjärna', 'katt', 'ros']] },
    { mode: 'onset', round: ['Vilket ord börjar med samma ljud som sand?', 'stjärna', ['stjärna', 'katt', 'ros']] },
    { mode: 'onset', round: ['Vilket ord börjar med samma ljud som kaka?', 'krona', ['krona', 'kyckling', 'ros']] },
    { mode: 'removePart', compoundWord: 'solstol', removedPart: 'sol', round: ['Ta bort en del', 'stol', ['stol', 'katt', 'ros']] },
    { mode: 'removePart', compoundWord: 'solstol', removedPart: 'stol', round: ['Ta bort en del', 'boll', ['boll', 'katt', 'ros']] },
    { mode: 'compounds', parts: ['ka', 'nin'], round: ['Sätt ihop stavelserna.', 'kanin', ['kanin', 'sol', 'ros']] },
    { mode: 'compounds', parts: ['kan', 'in'], round: ['Sätt ihop stavelserna.', 'kanin', ['kanin', 'sol', 'ros']] },
    { mode: 'oddOnset', round: ['Vilket ord börjar annorlunda?', 'ros', ['ros', 'sked', 'stjärna']] },
    { mode: 'oddOnset', round: ['Vilket ord börjar annorlunda?', 'ros', ['ros', 'sked', 'katt']] },
  ])]);
  assert.deepEqual(result.tasks.map(task => task.mode), ['onset', 'removePart', 'syllableBlends', 'oddOnset']);
  assert.deepEqual(Object.values(result.rejected).sort(), ['inte samma ljud', 'fel alternativ har samma bokstav', 'delarna bildar inte ordet', 'annan stavelsedelning än i spelet', 'inte ett tydligt udda ljud'].sort());
});

const banks = { sv: { rhyme: [['matta', 'katt', ['katt', 'sol', 'bil']]] }, en: {} };
const tasks = [rhyme('hatt', 'katt', ['sol', 'bil']), rhyme('lus', 'hus', ['sol', 'bil']), { mode: 'removePart', compoundWord: 'solstol', removedPart: 'sol', round: ['Ta bort en del', 'stol', ['stol', 'katt', 'ros']] }];
const added = refused => x.apply({ packages: plan([draft(tasks)]), banks, ledger: empty, refused, reviewer: 'claude', date: '2026-12-27' });

test('adds what was read and remembers a refusal for ever', () => {
  const result = added({ 2: 'låter fel' });
  assert.equal(result.added, 2);
  assert.deepEqual(result.banks.sv.rhyme.at(-1), ['hatt', 'katt', ['katt', 'sol', 'bil']]);
  assert.deepEqual(result.ledger.packages[0].accepted, ['rhyme|hatt|katt', 'removepart|solstol-sol|stol']);
  assert.deepEqual(plan([draft(tasks)], result.ledger), [], 'the same package is never read twice');
  const [again] = plan([draft(tasks, 'S02', 'b')], result.ledger);
  assert.equal(again.rejected['rhyme|lus|hus'], 'spärrad: låter fel');
  assert.deepEqual(banks.sv.rhyme.length, 1, 'input is untouched');
});

test('needs an independent reviewer, reasons and known numbers', () => {
  assert.throws(() => x.apply({ packages: [], banks, ledger: empty, refused: {}, reviewer: 'chatgpt', date: '2026-12-27' }), /reviewer/);
  assert.throws(() => added({ 1: '' }), /reason/);
  assert.throws(() => added({ 9: 'fel' }), /Unknown task number/);
});

test('takes back a whole package or one task and blocks it', () => {
  const start = added({}), whole = x.undo({ target: 'S01', reason: 'fel', ...start });
  assert.equal(whole.removed, 3);
  assert.deepEqual(whole.banks.sv.rhyme, banks.sv.rhyme);
  assert.equal(Object.keys(whole.ledger.blocked).length, 3);
  const one = x.undo({ target: 'rhyme|hatt|katt', reason: 'fel', ...start });
  assert.equal(one.removed, 1);
  assert.equal(plan([draft(tasks, 'S02', 'b')], one.ledger)[0].rejected['rhyme|hatt|katt'], 'spärrad: fel');
  assert.throws(() => x.undo({ target: 'S99', reason: 'fel', ...start }), /Nothing/);
  assert.throws(() => x.undo({ target: 'S01', ...start }), /why/);
});

test('a damaged package is recorded without stopping the others', () => {
  const [bad, good] = plan([{ ...draft([]), text: '{' }, draft(tasks, 'S02', 'b')]);
  assert.equal(bad.rejected.paketet, 'går inte att läsa');
  assert.equal(good.tasks.length, 3);
});

test('the saved files keep their format, and every recorded task is in the game', () => {
  const root = path.resolve(__dirname, '..'), text = file => fs.readFileSync(path.join(root, file), 'utf8');
  const ledger = JSON.parse(text(x.LEDGER));
  assert.equal(x.serializeLedger(ledger), text(x.LEDGER));
  // Voice, sound and picture rows have no draft blob; their package name identifies them.
  assert.equal(new Set(ledger.packages.map(row => row.blob ?? row.package)).size, ledger.packages.length);
  assert.ok(ledger.packages.every(row => row.blob || row.package));
  for (const [language, file] of Object.entries(x.BANK)) {
    const bank = JSON.parse(text(file));
    assert.equal(x.serializeBank(bank), text(file), file);
    const inGame = new Set(Object.entries(bank).filter(([mode]) => !['sentences', 'syllables'].includes(mode)).flatMap(([mode, rows]) => rows.map(row => x.bankKey(mode, row))));
    const accepted = ledger.packages.filter(row => row.language === language).flatMap(row => row.accepted);
    assert.deepEqual([accepted.filter(key => !inGame.has(key)), [...inGame].filter(key => !accepted.includes(key))], [[], []]);
    assert.deepEqual(accepted.filter(key => Object.hasOwn(ledger.blocked, key)), []);
  }
});
