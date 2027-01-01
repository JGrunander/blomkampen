'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { plan, pronunciation, readable, readableClue } = require('./voice-intake.cjs');
const { cost } = require('./azure-audio.cjs');
const base = { facts: { sv: ['sol', 'Solen skiner.', 'sol.', 'måne'], en: ['sun'] }, recorded: new Set(['sv:måne']), ordered: new Set(), budget: 100000 };

test('orders each missing text once, with the decided voices', () => {
  const { orders, characters } = plan(base);
  assert.deepEqual(orders.map(order => [order.orderId, order.clips.map(clip => clip.text + '/' + clip.voice)]),
    [['azure-sv-auto-001', ['sol/sofie', 'Solen skiner./sofie']], ['azure-en-auto-001', ['sun/sonia']]]);
  assert.equal(characters, orders.flatMap(order => order.clips).reduce((sum, clip) => sum + cost(clip), 0));
  assert.deepEqual(plan({ ...base, ordered: new Set(['sv:sol', 'sv:solen skiner.', 'en:sun']) }).orders, []);
  assert.equal(plan({ ...base, numbers: { sv: 4 } }).orders[0].orderId, 'azure-sv-auto-005');
});
test('never plans for more than the characters it was given', () => {
  const one = cost({ text: 'sol', voice: 'sofie' });
  const { orders, characters } = plan({ ...base, budget: one });
  assert.equal(orders.flatMap(order => order.clips).length, 1);
  assert(characters <= one);
  assert.throws(() => plan({ ...base, budget: NaN }));
});
test('leaves digits and signs to a person', () => {
  assert(readable('Vad rimmar på?') && readable("don't") && !readable('4 katter') && !readable('a + b') && !readable('<break/>'));
  assert.deepEqual(plan({ ...base, facts: { sv: ['3 + 4'], en: [] } }), { orders: [], skipped: ['sv: 3 + 4'], characters: 0 });
});
test('orders clues after the exercises, in orders of at most a thousand', () => {
  const clues = { sv: ['Djur', 'Skriv talet 18 med bokstäver.', 'I går … jag till bussen.', '<break/>'], en: Array.from({ length: 1001 }, (_, n) => 'Clue number ' + n) };
  const { orders, skipped } = plan({ ...base, budget: 1000000, facts: { sv: ['sol'], en: [], clues } });
  assert.deepEqual(orders.map(order => [order.orderId, order.clips.length]), [['azure-sv-auto-001', 4], ['azure-en-auto-001', 1000], ['azure-en-auto-002', 1]]);
  assert.equal(orders[2].clips[0].id, 'en-auto-002-0001');
  assert.deepEqual(skipped, ['sv: <break/>']);
  assert(readableClue('Den 13 december: ”Lucia”.') && !readableClue('a … '));
});
test('stops when the game has room for no more files', () => {
  assert.equal(plan({ ...base, room: 2 }).orders.flatMap(order => order.clips).length, 2);
});

test('a text that is also a clue may have numbers and quotation marks', () => {
  const text = 'Ett ord i matematiken för till exempel 3 eller 25.';
  const facts = { sv: [text, 'Räkna 4 katter.'], en: [], clues: { sv: [text], en: [] } };
  const result = plan({ facts, recorded: new Set(), ordered: new Set(), budget: 1000 });
  assert.deepEqual(result.orders[0].clips.map(clip => clip.text), [text]);
  assert.deepEqual(result.skipped, ['sv: Räkna 4 katter.']);
});

test('kör gets the sound that the owner chose, but a choir keeps its own', () => {
  const say = text => pronunciation('sv', text).say;
  assert.deepEqual(say('Den har fyra hjul och kör på vägen.'), { 'kör': 'ˈɕøːr' });
  assert.deepEqual(say('Kör ett stort fordon.'), { 'Kör': 'ˈɕøːr' });
  assert.deepEqual(say('Bilen kör … stationen.'), { 'kör': 'ˈɕøːr' });
  for (const text of ['En kör.', 'I kören övar vi.', 'Körsbär', 'Solen skiner.']) assert.equal(say(text), undefined);
  assert.deepEqual(pronunciation('en', 'kör'), {});
  const [order] = plan({ ...base, facts: { sv: ['Bilen kör fort.', 'sol'], en: [] } }).orders;
  assert.deepEqual(order.clips.map(clip => clip.say), [{ 'kör': 'ˈɕøːr' }, undefined]);
});
