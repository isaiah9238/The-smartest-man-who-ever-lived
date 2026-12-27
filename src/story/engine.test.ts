import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from './data';
import {
  addBedsideNote,
  applyChoice,
  classifyArtifact,
  computeNarrativeMetrics,
  createInitialState,
  deleteBedsideNote,
  deserializeState,
  determineEnding,
  getChapterLens,
  serializeState,
  toggleChapterLens,
} from './engine';

test('initial state starts at chapter 1 with prologue active unless autostart is enabled', () => {
  const defaultState = createInitialState(false);
  assert.equal(defaultState.hasEnteredStory, false);
  assert.equal(defaultState.currentChapterId, CHAPTERS[0].id);
  assert.deepEqual(defaultState.unlockedChapterIds, [CHAPTERS[0].id]);

  const autostartState = createInitialState(true);
  assert.equal(autostartState.hasEnteredStory, true);
});

test('toggling chapter lens switches between friends and rivals recollection', () => {
  let state = createInitialState(true);
  assert.equal(getChapterLens(state, 'ch-1-ceiling'), 'friends');

  state = toggleChapterLens(state, 'ch-1-ceiling', 'rivals');
  assert.equal(getChapterLens(state, 'ch-1-ceiling'), 'rivals');
});

test('playing through friendship choices unlocks all chapters and reaches The Porch Still Stands ending', () => {
  let state = createInitialState(true);
  const choiceIds = [
    'c1-ask-nurse',
    'c2-remember-full',
    'c3-anchor-porch',
    'c4-blame-fog',
    'c5-welcome-friend',
    'c6-take-key',
  ];

  for (let i = 0; i < CHAPTERS.length; i += 1) {
    state = applyChoice(state, CHAPTERS[i].id, choiceIds[i]);
  }

  assert.equal(state.completed, true);
  assert.equal(state.unlockedChapterIds.length, CHAPTERS.length);
  const metrics = computeNarrativeMetrics(state);
  assert.equal(metrics.stanceLabel, 'Leaning Toward Friendship');
  assert.equal(metrics.clarityPercent, 100);
  assert.equal(determineEnding(state).id, 'porch-still-stands');
});

test('playing through guarded choices reaches The Unclosed Door ending', () => {
  let state = createInitialState(true);
  const choiceIds = [
    'c1-hold-grudge',
    'c2-remember-sting',
    'c3-question-fragile',
    'c4-blame-pattern',
    'c5-guard-up',
    'c6-need-time',
  ];

  for (let i = 0; i < CHAPTERS.length; i += 1) {
    state = applyChoice(state, CHAPTERS[i].id, choiceIds[i]);
  }

  assert.equal(state.completed, true);
  const metrics = computeNarrativeMetrics(state);
  assert.equal(metrics.stanceLabel, 'Guarded by Old Arguments');
  assert.equal(determineEnding(state).id, 'unclosed-door');
});

test('classifying memory artifacts shifts bond score and clarity', () => {
  let state = createInitialState(true);
  const before = computeNarrativeMetrics(state);

  state = classifyArtifact(state, 'art-visitor-sheet', 'friendship');
  const afterFriend = computeNarrativeMetrics(state);
  assert.equal(afterFriend.bondScore, before.bondScore + 8);
  assert.equal(afterFriend.clarityPercent, before.clarityPercent + 4);
  assert.equal(afterFriend.classifiedFriendCount, 1);

  state = classifyArtifact(state, 'art-visitor-sheet', 'conflict');
  const afterConflict = computeNarrativeMetrics(state);
  assert.equal(afterConflict.bondScore, before.bondScore - 8);
  assert.equal(afterConflict.classifiedConflictCount, 1);
});

test('bedside notes enforce validation and support add/delete + serialization roundtrip', () => {
  let state = createInitialState(true);
  const emptyAttempt = addBedsideNote(state, '   ');
  assert.ok(emptyAttempt.error);
  assert.equal(emptyAttempt.state.bedsideNotes.length, 0);

  const shortAttempt = addBedsideNote(state, 'hi');
  assert.ok(shortAttempt.error);

  const validAttempt = addBedsideNote(state, 'Ask Steven if he still has the Route 9 photo.', '2026-12-22T10:00:00Z');
  assert.equal(validAttempt.error, undefined);
  assert.equal(validAttempt.state.bedsideNotes.length, 1);

  const serialized = serializeState(validAttempt.state);
  const hydrated = deserializeState(serialized, false);
  assert.equal(hydrated.bedsideNotes.length, 1);
  assert.equal(hydrated.bedsideNotes[0].text, 'Ask Steven if he still has the Route 9 photo.');

  state = deleteBedsideNote(hydrated, hydrated.bedsideNotes[0].id);
  assert.equal(state.bedsideNotes.length, 0);
});
