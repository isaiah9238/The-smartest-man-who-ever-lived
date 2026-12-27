import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampBookChapterIndex,
  clearImaginationNote,
  createDefaultBookPreferences,
  deserializeBookPreferences,
  saveImaginationNote,
  validateImaginationNote,
} from './bookMode';

test('default book preferences open in Book Edition on Warm Paper at Chapter 1', () => {
  const prefs = createDefaultBookPreferences();
  assert.equal(prefs.readingMode, 'book');
  assert.equal(prefs.paperTheme, 'paper');
  assert.equal(prefs.fontSize, 'standard');
  assert.equal(prefs.bookChapterIndex, 0);
});

test('clampBookChapterIndex keeps page index strictly within book bounds', () => {
  assert.equal(clampBookChapterIndex(-3, 6), 0);
  assert.equal(clampBookChapterIndex(99, 6), 6);
  assert.equal(clampBookChapterIndex(3, 6), 3);
});

test('imagination margin notes validate, save, clear, and round-trip through JSON', () => {
  const empty = validateImaginationNote('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  let prefs = createDefaultBookPreferences();
  const saved = saveImaginationNote(
    prefs,
    'ch-1-ceiling',
    'I picture the cold coffee sleeve sitting on the metal rail beside the window.',
  );
  assert.equal(saved.error, undefined);
  prefs = saved.prefs;
  assert.equal(
    prefs.imaginationNotes['ch-1-ceiling'],
    'I picture the cold coffee sleeve sitting on the metal rail beside the window.',
  );

  const hydrated = deserializeBookPreferences(JSON.stringify(prefs), 6);
  assert.equal(
    hydrated.imaginationNotes['ch-1-ceiling'],
    'I picture the cold coffee sleeve sitting on the metal rail beside the window.',
  );

  const cleared = clearImaginationNote(hydrated, 'ch-1-ceiling');
  assert.equal(cleared.imaginationNotes['ch-1-ceiling'], undefined);
});
