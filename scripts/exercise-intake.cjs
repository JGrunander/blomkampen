'use strict';
// Exercise drafts for Språklekar: collect, check, record, and take back.
//   --plan <directory>                    read new drafts, check them, write granska.txt and plan.json
//   --apply <directory> --reviewer <who>  add the accepted tasks; underkanda.json lists { "<number>": "<reason>" }
//   --undo <package or task key> --reason <text>   take a package or one task out again and block it
// It writes ordinary files only. Tests, pull request and merge are the usual ones.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const LEDGER = 'docs/content-review/granskade-paket.json';
const BANK = { sv: 'src/content/swedishSoundPlayAdditions.json', en: 'src/content/englishSoundPlayAdditions.json' };
const REVIEWERS = ['claude', 'joakim'];
const PACKAGE_LIMIT = 40;
const demand = (ok, message) => { if (!ok) throw Error(message); };
const git = (args, directory = root) => execFileSync('git', args, { cwd: directory, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

// Only deliveries made under the current plan: dated 26 December 2026 or later, or numbered S/E.
function currentDelivery(ref) {
  const name = ref.split('/').at(-1), date = name.match(/(20\d{6})/)?.[1];
  return /^drafts\/sound-play\/(sv|en)\//.test(ref) && (date ? Number(date) >= 20261226 : /^[SE]\d{2,3}\b/.test(name));
}

// First and last sound in Swedish. Letters mislead: sked/stjärna, kyckling/tjuv, gem/get.
const HARD_K = new Set(['keps', 'kex', 'kille', 'kebab', 'kilo', 'kiwi', 'kö', 'kör', 'kex']);
function firstSound(word) {
  const w = word.toLocaleLowerCase('sv');
  if (/^(sj|stj|skj|ch)/.test(w) || /^sk[eiyäö]/.test(w)) return 'sj';
  if (/^(tj|kj)/.test(w) || (/^k[eiyäö]/.test(w) && !HARD_K.has(w))) return 'tj';
  if (/^(hj|lj|dj|gj|j)/.test(w) || /^g[eiyäö]/.test(w)) return 'j';
  if (/^c[eiy]/.test(w) || /^[zx]/.test(w)) return 's';
  return { c: 'k', q: 'k', w: 'v' }[w[0]] ?? w[0];
}
function lastSound(word) {
  const w = word.toLocaleLowerCase('sv');
  if (w.endsWith('ng')) return 'ng';
  if (/(älj|älg|elg|erg|ärg|org|arg|j)$/.test(w)) return 'j';
  return w.endsWith('x') ? 's' : w.at(-1);
}

const CUES = {
  sv: { rhyme: /^Vad rimmar på (.+)\?$/, onset: /^Vilket ord börjar med samma ljud som (.+)\?$/, ending: /^Vilket ord slutar med samma ljud som (.+)\?$/ },
  en: { rhyme: /^What rhymes with (.+)\?$/, onset: /^Which word starts with the same sound as (.+)\?$/, ending: /^Which word ends with the same sound as (.+)\?$/ },
};

// One stable form for every producer format. Returns null when the task cannot be read.
function normalize(row, language) {
  const next = row?.next && !Array.isArray(row.next) ? row.next : {};
  const pick = (...names) => names.map(name => row?.[name] ?? next[name] ?? row?.round?.[3]?.[name]).find(value => value !== undefined);
  const mode = row?.mode, answer = row?.round?.[1] ?? pick('answer'), options = row?.round?.[2] ?? pick('options', 'choices');
  if (typeof answer !== 'string' || !Array.isArray(options) || options.length !== 3 || options.filter(word => word === answer).length !== 1 ||
      options.some(word => typeof word !== 'string' || !/^[\p{L}][\p{L} -]*$/u.test(word))) return null;
  const others = options.filter(word => word !== answer), base = { mode, answer, others };
  if (CUES[language][mode]) {
    const cue = String(row.round?.[0] ?? row.question ?? '').match(CUES[language][mode])?.[1] ?? pick('cueWord', 'cue');
    return typeof cue === 'string' && cue ? { ...base, cue, key: [mode, cue, answer] } : null;
  }
  if (mode === 'oddOnset') return { ...base, key: [mode, [...options].sort().join('+'), answer] };
  if (mode === 'removePart') {
    const compound = pick('compoundWord', 'compound'), removed = pick('removedPart', 'removed');
    return compound && removed ? { ...base, compound, removed, key: [mode, compound + '-' + removed, answer] } : null;
  }
  if (mode === 'compounds') {
    const parts = pick('parts', 'spokenSegments');
    if (!Array.isArray(parts) || parts.length < 2) return null;
    const syllables = language === 'sv' && /^Sätt ihop stavelserna/.test(row.round?.[0] ?? row.question ?? '');
    if (!syllables && parts.length !== 2) return null;
    return { ...base, parts, mode: syllables ? 'syllableBlends' : mode, key: [syllables ? 'syllableBlends' : mode, parts.join('+'), answer] };
  }
  return null;
}
const keyOf = task => task.key.join('|').toLocaleLowerCase('sv');

// facts: { pictures: { word: contrastKey }, syllables: { word: 'ka|nin' }, known: [key] } for one language.
function problem(task, language, facts) {
  const options = [task.answer, ...task.others];
  if (!options.every(word => Object.hasOwn(facts.pictures, word))) return 'bild saknas: ' + options.filter(word => !Object.hasOwn(facts.pictures, word)).join(', ');
  if (new Set(options.map(word => facts.pictures[word])).size !== 3) return 'två bilder är för lika';
  // English writes many of these words with a space: bus stop.
  if (task.mode === 'removePart' && ![task.removed + task.answer, task.answer + task.removed].includes(language === 'en' ? task.compound.replace(/^(\S+) (\S+)$/, '$1$2') : task.compound)) return 'delarna bildar inte ordet';
  if (task.mode === 'syllableBlends') {
    if (task.parts.join('') !== task.answer) return 'stavelserna bildar inte ordet';
    if (facts.syllables[task.answer] && facts.syllables[task.answer] !== task.parts.join('|')) return 'annan stavelsedelning än i spelet';
  }
  if (language === 'sv') {
    const sound = { onset: firstSound, ending: lastSound }[task.mode];
    if (sound && sound(task.cue) !== sound(task.answer)) return 'inte samma ljud';
    if (sound && task.others.some(word => sound(word) === sound(task.answer))) return 'två alternativ är rätt';
    if (task.mode === 'onset' && task.others.some(word => [task.cue[0], task.answer[0]].includes(word[0]))) return 'fel alternativ har samma bokstav';
    if (task.mode === 'oddOnset') {
      const [first, second] = task.others.map(firstSound);
      if (first !== second || first === firstSound(task.answer)) return 'inte ett tydligt udda ljud';
      if (task.others.some(word => word[0] === task.answer[0])) return 'det udda ordet har samma bokstav';
    }
  }
  if (CUES[language][task.mode] && task.others.concat(task.answer).some(word => word.toLocaleLowerCase('sv') === task.cue.toLocaleLowerCase('sv'))) return 'frågeordet är också ett svar';
  return null;
}

function select({ drafts, facts, ledger, limit = PACKAGE_LIMIT }) {
  const seen = new Set(ledger.packages.map(row => row.blob)), blocked = ledger.blocked ?? {};
  const taken = { sv: new Set(facts.sv.known), en: new Set(facts.en.known) };
  const packages = [];
  for (const draft of drafts) {
    if (seen.has(draft.blob) || packages.length === limit) continue;
    seen.add(draft.blob);
    const language = draft.ref.split('/')[2], result = { package: draft.ref.split('/').at(-1), ref: draft.ref, blob: draft.blob, language, tasks: [], rejected: {} };
    packages.push(result);
    let rows;
    try { const parsed = JSON.parse(draft.text); rows = parsed.language === language ? parsed.exercises : null; } catch { rows = null; }
    if (!Array.isArray(rows)) { result.rejected.paketet = 'går inte att läsa'; continue; }
    rows.forEach((row, index) => {
      const task = normalize(row, language);
      if (!task) { result.rejected[row?.id ?? 'rad ' + (index + 1)] = 'okänt format'; return; }
      const key = keyOf(task);
      const reason = Object.hasOwn(blocked, key) ? 'spärrad: ' + blocked[key] : taken[language].has(key) ? 'finns redan' : problem(task, language, facts[language]);
      if (reason) { result.rejected[key] = reason; return; }
      taken[language].add(key);
      result.tasks.push(task);
    });
  }
  return packages;
}

function bankRow(task, language) {
  const options = [task.answer, ...task.others];
  switch (task.mode) {
    case 'oddOnset': return language === 'en' ? [...task.others, task.answer, '', ''] : [...task.others, task.answer];
    case 'removePart': return [task.compound, task.removed, ...options];
    case 'compounds': return [...task.parts, ...options];
    case 'syllableBlends': return [task.answer, task.parts, options];
    default: return [task.cue, task.answer, options];
  }
}
function bankKey(mode, row) {
  const parts = { oddOnset: () => [[...row.slice(0, 3)].sort().join('+'), row[2]], removePart: () => [row[0] + '-' + row[1], row[2]],
    compounds: () => [row[0] + '+' + row[1], row[2]], syllableBlends: () => [row[1].join('+'), row[0]] }[mode] ?? (() => [row[0], row[1]]);
  return [mode, ...parts()].join('|').toLocaleLowerCase('sv');
}
// The same spacing as the files already have, so that a change shows only its own rows.
const spaced = value => Array.isArray(value) ? '[' + value.map(spaced).join(', ') + ']' : JSON.stringify(value);
const serializeBank = bank => '{\n' + Object.entries(bank).map(([mode, rows]) => ' ' + JSON.stringify(mode) + ': [\n' +
  rows.map(row => '  ' + spaced(row)).join(',\n') + '\n ]').join(',\n') + '\n}\n';
const serializeLedger = ledger => '{\n "version": 1,\n "packages": [\n' + ledger.packages.map(row => '  ' + JSON.stringify(row)).join(',\n') +
  '\n ],\n "blocked": ' + JSON.stringify(ledger.blocked ?? {}, null, 2).replace(/\n/g, '\n ') + '\n}\n';

function apply({ packages, banks, ledger, refused, reviewer, date }) {
  demand(REVIEWERS.includes(reviewer), 'The reviewer must be one of: ' + REVIEWERS.join(', '));
  const numbers = new Set(Object.keys(refused)), result = { banks: structuredClone(banks), ledger: structuredClone(ledger), added: 0 };
  let number = 0;
  for (const item of packages) {
    const accepted = [], rejected = { ...item.rejected };
    for (const task of item.tasks) {
      const id = String(++number), key = keyOf(task);
      if (numbers.delete(id)) { demand(refused[id], 'A refusal needs a reason: ' + id); rejected[key] = refused[id]; (result.ledger.blocked ??= {})[key] = refused[id]; continue; }
      (result.banks[item.language][task.mode] ??= []).push(bankRow(task, item.language));
      accepted.push(key);
    }
    result.added += accepted.length;
    result.ledger.packages.push({ package: item.package, ref: item.ref, blob: item.blob, language: item.language, reviewer, reviewedAt: date, accepted, rejected });
  }
  demand(!numbers.size, 'Unknown task number: ' + [...numbers].join(', '));
  return result;
}

function undo({ target, reason, banks, ledger }) {
  demand(reason, 'Say why, so that it is never added again');
  const result = { banks: structuredClone(banks), ledger: structuredClone(ledger), removed: 0 };
  const rows = result.ledger.packages.filter(row => row.package === target || row.accepted.includes(target.toLocaleLowerCase('sv')));
  demand(rows.length === 1, rows.length ? 'More than one match: ' + target : 'Nothing with that name: ' + target);
  const [row] = rows, keys = new Set(row.package === target ? row.accepted : [target.toLocaleLowerCase('sv')]);
  for (const [mode, tasks] of Object.entries(result.banks[row.language])) {
    const kept = tasks.filter(task => !keys.has(bankKey(mode, task)));
    result.removed += tasks.length - kept.length;
    result.banks[row.language][mode] = kept;
  }
  row.accepted = row.accepted.filter(key => !keys.has(key));
  for (const key of keys) { row.rejected[key] = 'borttagen: ' + reason; (result.ledger.blocked ??= {})[key] = reason; }
  return result;
}

const describeTask = task => ({ removePart: () => task.compound + ' − ' + task.removed, compounds: () => task.parts.join(' + '), syllableBlends: () => task.parts.join('-'), oddOnset: () => 'udda' }[task.mode] ?? (() => task.cue))() +
  ' = ' + task.answer + ' (' + task.others.join(', ') + ')';
function readable(packages) {
  let number = 0;
  return packages.map(item => '## ' + item.package + ' ' + item.language + ': ' + item.tasks.length + ' att läsa, ' + Object.keys(item.rejected).length + ' stoppade\n' +
    item.tasks.map(task => ++number + ' [' + task.mode + '] ' + describeTask(task)).join('\n') +
    Object.entries(item.rejected).map(([key, why]) => '\n  stoppad: ' + key + ' – ' + why).join('')).join('\n\n') + '\n';
}

const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const readBanks = () => Object.fromEntries(Object.entries(BANK).map(([language, file]) => [language, JSON.parse(read(file))]));
const readLedger = () => JSON.parse(read(LEDGER));
function save({ banks, ledger }) {
  for (const [language, file] of Object.entries(BANK)) fs.writeFileSync(path.join(root, file), serializeBank(banks[language]));
  fs.writeFileSync(path.join(root, LEDGER), serializeLedger(ledger));
}
function readDrafts() {
  git(['fetch', '-q', '--no-tags', '--prune', 'origin', '+refs/heads/drafts/sound-play/*:refs/remotes/origin/drafts/sound-play/*']);
  return git(['for-each-ref', '--sort=committerdate', '--format=%(refname:short)', 'refs/remotes/origin/drafts/sound-play']).trim().split('\n')
    .map(name => name.replace(/^origin\//, '')).filter(currentDelivery).flatMap(ref => {
      const folder = 'docs/content-review/drafts/sound-play/' + ref.split('/')[2] + '/' + ref.split('/').at(-1) + '.json';
      const line = git(['ls-tree', 'refs/remotes/origin/' + ref, '--', folder]).trim();
      if (!line) return [];
      const blob = line.split(/\s+/)[2];
      return [{ ref, blob, text: git(['cat-file', 'blob', blob]) }];
    });
}
// The game itself says which words have pictures and which tasks it already has.
function readFacts(directory) {
  const output = path.join(directory, 'facts.json');
  execFileSync('npx', ['--no-install', 'vitest', 'run', 'src/test/exerciseIntakeFacts.test.ts', '--maxWorkers=1', '--minWorkers=1'],
    { cwd: root, env: { ...process.env, EXERCISE_FACTS: output }, stdio: ['ignore', 'ignore', 'inherit'] });
  return JSON.parse(fs.readFileSync(output, 'utf8'));
}

function main(args) {
  const value = name => args.includes(name) ? args[args.indexOf(name) + 1] : undefined;
  if (value('--plan')) {
    const directory = path.resolve(value('--plan'));
    fs.mkdirSync(directory, { recursive: true });
    const packages = select({ drafts: readDrafts(), facts: readFacts(directory), ledger: readLedger() });
    fs.writeFileSync(path.join(directory, 'plan.json'), JSON.stringify({ base: git(['rev-parse', 'HEAD']).trim(), packages }));
    fs.writeFileSync(path.join(directory, 'granska.txt'), readable(packages));
    console.log(packages.length + ' nya paket, ' + packages.reduce((sum, item) => sum + item.tasks.length, 0) + ' uppgifter att läsa i ' + path.join(directory, 'granska.txt'));
  } else if (value('--apply')) {
    const directory = path.resolve(value('--apply')), plan = JSON.parse(fs.readFileSync(path.join(directory, 'plan.json'), 'utf8'));
    demand(plan.base === git(['rev-parse', 'HEAD']).trim(), 'The plan was made from another version; run --plan again');
    const file = path.join(directory, 'underkanda.json');
    demand(fs.existsSync(file), 'Read granska.txt first and write underkanda.json, {} if everything is good');
    const result = apply({ packages: plan.packages, banks: readBanks(), ledger: readLedger(), refused: JSON.parse(fs.readFileSync(file, 'utf8')),
      reviewer: value('--reviewer'), date: new Date().toISOString().slice(0, 10) });
    save(result);
    console.log(result.added + ' uppgifter tillagda');
  } else if (value('--undo')) {
    const result = undo({ target: value('--undo'), reason: value('--reason'), banks: readBanks(), ledger: readLedger() });
    save(result);
    console.log(result.removed + ' uppgifter borttagna och spärrade');
  } else throw Error('Usage: --plan <directory> | --apply <directory> --reviewer <who> | --undo <package or key> --reason <text>');
}

if (require.main === module) { try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; } }
module.exports = { BANK, LEDGER, apply, bankKey, bankRow, currentDelivery, firstSound, keyOf, lastSound, normalize, problem, readable, select, serializeBank, serializeLedger, undo };
