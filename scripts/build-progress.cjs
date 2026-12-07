// Project the authoritative workstream at every content build; never infer
// language completion from entry counts, missing clues or passing validators.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {readGitActivity} = require('./commit-activity.cjs');
function assertSoundRunCounters(history) {
 const errors = [];
 // Validate EVERY saved sound-play checkpoint, not just the currently active one.
 // Normal catalogue/clue counts must be explicit zero; isolated drafts stay at zero playable tasks.
 for (const run of history) {
  if (run.workstream !== 'sound-play') continue;
  if (run.newEntries !== 0 || run.reviewedPairs !== 0) {
   errors.push('Ljudleksrad ' + run.id + ' måste ange newEntries:0 och reviewedPairs:0.');
  }
  const measuredOrDocumentedUnknown = key => Object.hasOwn(run,key) &&
   (Number.isInteger(run[key]) && run[key] >= 0 ||
    run[key] === null && typeof run.counterScope === 'string' && run.counterScope.trim().length > 0);
  if (!measuredOrDocumentedUnknown('baseTasks') || !measuredOrDocumentedUnknown('variants')) {
   errors.push('Ljudleksrad ' + run.id + ' saknar giltiga spelbara grunduppgifter/varianter. Ange ett icke-negativt heltal eller null med en uttrycklig counterScope; saknade fält är inte okända totaler.');
  }
 }
 if (errors.length) throw new Error(errors.join('\n'));
}
function progressFor(work, history = []) {
 const runs = [...history];
 assertSoundRunCounters(runs);
 const ids = new Set();
 for (const run of runs) {
  if (!run.id || ids.has(run.id) || !run.language || !run.outcome || !run.summary || !run.remaining || !Number.isFinite(Date.parse(run.date))) throw new Error("Invalid or duplicate overview run: " + run.id);
  ids.add(run.id);
  for (const key of ["newEntries", "reviewedPairs", "publishedEntries", "baseTasks", "newBaseTasks", "replacedBaseTasks", "correctedBaseTasks", "newAudioFiles", "reviewedCountTasks", "reviewedFinalSoundTasks", "reviewedCompoundTasks", "reviewedPhonologyTasks", "reviewedPictureNames", "changedPictureNames", "newMemoryVariantIdentities", "removedMemoryVariantIdentities", "variants"]) if (run[key] != null && (!Number.isInteger(run[key]) || run[key] < 0)) throw new Error("Invalid run counter: " + key);
 }
 runs.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 const sequence = work.activeLanguageSequence?.orderedLocales ?? work.languageContinuation?.order ?? [];
 const active = work.activeLanguageSequence?.activeLocale ?? work.languageContinuation?.current;
 const checkpoint = work.languageContinuation?.latestVerifiedRun ?? {};
 const languages = {};
 for (const code of sequence) {
  let status = 'Planerat', remaining = 'Väntar på tidigare språk i arbetsordningen.', date = null;
  if (code === 'fi' && work.newLanguageGrammarExpansion?.finnish) {
   const grammar=work.newLanguageGrammarExpansion.finnish;
   status=grammar.complete ? 'Utökning införd – slutkontroller återstår' : 'Pågår – grammatikutökning';
   remaining=`${grammar.remainingNewEntries} planerade nya grammatikövningar återstår. Ursprunglig finsk omfattning är separat klar; enhetskontroller återstår.`; date=grammar.acceptanceDate ?? work.finnishGrammarExpansion03?.date ?? work.finnishGrammarExpansion01?.date ?? null;
  } else if (code === 'da' && active !== 'da' && work.danish175?.handoff?.nextOrdinaryLocale === 'is') {
   status='Underlag sammanfört – uppföljning återstår';
   remaining='Fem äldre exakta sångsammanhang, Trollmor och faktisk språk-/röst-/enhetsacceptans är fortsatt öppna.';
   date=work.danish175.date;
  } else if (code === 'da' && work.danish75 && active !== 'da') {
   status=work.newLanguageGrammarExpansion?.norwegian?.contentComplete ? 'Pågår – nästa innehållsspråk' : 'Pågår – fortsätter efter finska/norska';remaining=work.danish75.next;date=work.danish75.date;
  } else if (code === 'fi' && work.finnishLevelsFinal04And05?.complete) {
   status = 'Klart för överenskommen omfattning'; remaining = 'Gemensam slutöversyn återstår.'; date = work.finnishLevelsFinal04And05.date;
  } else if (code === 'nb' && work.newLanguageGrammarExpansion?.norwegian) {
   const grammar=work.newLanguageGrammarExpansion.norwegian;status=grammar.contentComplete ? 'Utökning införd – slutkontroller återstår' : 'Pågår – grammatikutökning';remaining=`${grammar.remainingNewEntries} planerade nya grammatikövningar återstår. Verklig norsk uppläsning och båda tangentbordslayouterna är fortsatt öppna.`;date=grammar.acceptanceDate ?? work.norwegianGrammarExpansion01?.date ?? null;
  } else if (code === 'nb' && work.norwegianImplementation) {
   status = work.norwegianImplementation.complete ? 'Klart' : 'Infört – slutkontroller återstår';
   remaining = work.norwegianImplementation.complete ? 'Gemensam slutöversyn återstår.' : 'Verklig norsk uppläsning och visuell kontroll av tangentbord på aktuella enheter.';
   date = work.norwegianAcceptanceRecheck20261108?.date ?? work.norwegianAcceptance86?.date;
  } else if (code === active) {
   status = checkpoint.complete ? 'Klart' : 'Pågår'; date = checkpoint.date;
   remaining = checkpoint.next ?? work.languageContinuation?.next ?? 'Återstående innehållsgranskning och slutkontroller enligt senaste arbetskontroll.';
  }
  if (status === 'Planerat' && sequence.indexOf(code) < sequence.indexOf(active)) {
   status = 'Status behöver bekräftas'; remaining = 'Tidigare språk i ordningen; aktuell slutmarkering saknas i arbetslistan.';
  }
  languages[code] = {status, remaining, date};
 }
 const stages = [
  ['babblarnaVisualCluesAfterLanguages', 'Babblarna: nya bildledtrådar', 'Efter samtliga planerade språk.'],
  ['controlsSizeAfterBabblarna', 'Ljud-, fullskärms- och storleksknappar', 'Kontrollera funktionerna i slutöversynen.'],
  ['fullReviewAfterControls', 'Stor slutöversyn och testlista', 'Efter språkbygget. Öppna röst- och enhetskontroller ingår.'],
 ].filter(([key]) => work[key]?.status !== 'removed-from-active-plan').map(([key, title, remaining]) => {
  if (key === 'controlsSizeAfterBabblarna' && work[key]?.status === 'manually-completed-by-user-removed-from-remaining-work') return {
   title: 'Ljud- och fullskärmsknappar', status: 'Manuellt klart',
   remaining: 'Klart enligt användaren 2026-11-13. Ingen ny procent-/designändring planeras; verkliga flöden ingår i slutöversynen.',
  };
  return {title, remaining, status: work[key]?.complete ? 'Klart' : work[key]?.status === 'planned-not-started' ? 'Planerat' : 'Se arbetslista'};
 });
 const counters = [];
 if (active === 'da') {
  if (Number.isFinite(checkpoint.remainingOriginalEnglish400DistinctTargetsToReview)) counters.push(`${checkpoint.remainingOriginalEnglish400DistinctTargetsToReview} olika danska svar återstår att granska i referenslistan med 400 engelska nybörjarord.`);
  if (Number.isFinite(checkpoint.remainingOriginalEnglish400ContextGaps)) counters.push(`${checkpoint.remainingOriginalEnglish400ContextGaps} källsammanhang i samma urval saknar ännu dansk koppling.`);
 }
 const soundWork = work.soundPlayContinuation;
 const soundPlay = soundWork ? {
  active: soundWork.activeLocale,
  checkpoint: soundWork.latestCheckpoint,
  languages: soundWork.order.map(code => ({code, ...soundWork.languages[code], moments: soundWork.languages[code].moments ?? {}})),
  runs: runs.filter(run => run.workstream === 'sound-play'),
 } : {active: null, checkpoint: null, languages: [], runs: []};
 const ordinary = work.ordinaryWorkstream20261112;
 const guiId = ordinary?.latestGuiCheckpoint;
 let gui = null;
 if (guiId != null) {
  const run = ordinary.latestGuiRun;
  const summary = run?.overview?.summary ?? run?.scope;
  const remaining = run?.overview?.remaining ?? run?.next;
  if (typeof guiId !== 'string' || !guiId.trim() || run?.id !== guiId ||
      typeof run?.date !== 'string' || !Number.isFinite(Date.parse(run.date)) ||
      typeof summary !== 'string' || !summary.trim() || typeof remaining !== 'string' || !remaining.trim()) {
   throw new Error('GUI-kontrollpunkt saknar matchande rapport, datum eller översiktstext.');
  }
  gui = {checkpoint: guiId, date: run.date, summary, remaining};
 }
 return {languages, stages, active, checkpoint: work.languageContinuation?.latestCheckpoint ?? null, reviewedAt: checkpoint.date ?? null, counters, runs: runs.filter(run => run.workstream !== 'sound-play'), soundPlay, gui};
}
function writeProgress(root, published, icelandicPilot) {
 const source = fs.readFileSync(path.join(root, 'docs/content-review/current-workstream.json'), 'utf8');
 const history = JSON.parse(fs.readFileSync(path.join(root, 'docs/content-review/overview-runs.json'), 'utf8'));
 const work = JSON.parse(source);
 assertRunMatches(work, history, published, icelandicPilot);
 const words = icelandicPilot.filter(row => row.exerciseType === 'vocabulary');
 const countAnswers = rows => new Set(rows.map(row => row.answer.trim().normalize('NFC').toLocaleLowerCase('is'))).size;
 const icelandicOrdinary = {
  vocabulary: countAnswers(words),
  grammar: icelandicPilot.filter(row => row.exerciseType === 'grammar-completion').length,
  levels: Object.fromEntries(['easy', 'medium', 'hard'].map(level => [level, countAnswers(words.filter(row => row.level === level))])),
 };
 const gitActivity = readGitActivity(root);
 const commit = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || gitActivity.head || null;
 // A GUI-only commit must produce a new fingerprint even when the word bank is unchanged.
 const fingerprint = createHash('sha256').update(JSON.stringify(published)).update(JSON.stringify(icelandicOrdinary)).update(source).update(JSON.stringify(history)).update(commit || 'unknown').digest('hex').slice(0, 12);
 const progress = {...progressFor(work, history), icelandicOrdinary, gitActivity, fingerprint, builtAt: new Date().toISOString(), commit};
 fs.writeFileSync(path.join(root, 'src/content/progress.generated.json'), JSON.stringify(progress, null, 2)+'\n');
 fs.writeFileSync(path.join(root, 'public/build-info.json'), JSON.stringify({fingerprint, builtAt: progress.builtAt, commit: progress.commit, gitCoverage: gitActivity.coverage})+'\n');
}
function assertRunMatches(work, history, published, icelandicPilot) {
 assertSoundRunCounters(history);
 const checkpoint = work.languageContinuation?.latestCheckpoint;
 const run = history.find(row=>row.id===checkpoint);
 if (!run) throw new Error('Statusöversikten saknar senaste kontrollpunkten '+checkpoint+'. Uppdatera overview-runs.json i samma innehållsblock.');
 const active = work.activeLanguageSequence?.activeLocale ?? work.languageContinuation?.current;
 // A separately recorded clue repair may improve an existing support language
 // without advancing the vocabulary queue or claiming new catalogue entries.
 const independentRepair = run.workstream === 'clue-repair' && run.newEntries === 0
  && Number.isInteger(run.reviewedPairs) && run.reviewedPairs > 0
  && published.entries.some(entry => entry.language === run.language)
  && work.ordinaryWorkstream20261112?.latestCheckpoint === checkpoint;
 if (run.language !== active && !independentRepair) throw new Error('Senaste ordkörningens språk matchar inte aktuellt arbetsspråk.');
 const usesIcelandicPilot = run.workstream === 'icelandic-ordinary-pilot';
 if (usesIcelandicPilot && (run.language !== 'is' || !Array.isArray(icelandicPilot) || !icelandicPilot.length)) {
  throw new Error('Statushistoriken kräver den byggda isländska ordspelsbanken.');
 }
 const total = usesIcelandicPilot ? icelandicPilot.length : published.entries.filter(e=>e.language===run.language).length;
 if (run.publishedEntries !== total) throw new Error('Statushistorikens antal stämmer inte med den byggda spelbanken. Uppdatera senaste körningens publishedEntries.');
 if (work.soundPlayContinuation) {
  const sound = work.soundPlayContinuation;
  const row = history.find(run => run.id === sound.latestCheckpoint && run.workstream === 'sound-play');
  if (!row || row.language !== sound.activeLocale) throw new Error('Ljudleksöversikten saknar aktuell språk-kontrollpunkt.');
  // A documented null explicitly means the new runtime total is unmeasured;
  // an older reference count in language status must not turn it into a claim.
  if (row.baseTasks !== null && row.baseTasks !== sound.languages[row.language]?.baseTasks) throw new Error('Ljudlekens antal grunduppgifter stämmer inte med arbetsstatus.');
  if (row.newEntries !== 0 || row.reviewedPairs !== 0) throw new Error('Ljudlekar får inte räknas som katalogposter eller ledtrådspar.');
  // A null sound-play catalogue total means unmeasured: do not invent a number.
  // Whenever it is measured, require equality with the actual built catalogue.
  if (row.publishedEntries != null && row.publishedEntries !== published.entries.filter(e => e.language === row.language).length) throw new Error('Ljudkörningens separata katalogtotal stämmer inte med banken.');
 }
}
module.exports = {progressFor, writeProgress, assertRunMatches};

