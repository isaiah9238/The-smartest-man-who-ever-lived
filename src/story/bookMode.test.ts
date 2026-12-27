import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampBookChapterIndex,
  clearImaginationNote,
  createDefaultBookPreferences,
  deserializeBookPreferences,
  getDisplayAuthorName,
  resetChapterRevision,
  saveChapterRevision,
  saveImaginationNote,
  setReaderAuthorName,
  splitRevisionParagraphs,
  validateImaginationNote,
} from './bookMode';

test('default book preferences open in Book Edition on Warm Paper with the reader credited as Author', () => {
  const prefs = createDefaultBookPreferences();
  assert.equal(prefs.readingMode, 'book');
  assert.equal(prefs.paperTheme, 'paper');
  assert.equal(prefs.fontSize, 'standard');
  assert.equal(prefs.bookChapterIndex, 0);
  assert.equal(getDisplayAuthorName(prefs), 'You, the Reader');

  const signed = setReaderAuthorName(prefs, '  Isaiah  ');
  assert.equal(getDisplayAuthorName(signed), 'Isaiah');
});

test('clampBookChapterIndex keeps page index strictly within book bounds', () => {
  assert.equal(clampBookChapterIndex(-3, 6), 0);
  assert.equal(clampBookChapterIndex(99, 6), 6);
  assert.equal(clampBookChapterIndex(3, 6), 3);
});

test('imagination passages and chapter revisions validate, persist, and round-trip through JSON', () => {
  const empty = validateImaginationNote('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  let prefs = createDefaultBookPreferences();
  prefs = setReaderAuthorName(prefs, 'Isaiah');

  const saved = saveImaginationNote(
    prefs,
    'ch-1-ceiling',
    'I picture the cold coffee sleeve sitting on the metal rail beside the window.',
  );
  assert.equal(saved.error, undefined);
  prefs = saved.prefs;

  const tooShortRev = saveChapterRevision(prefs, 'ch-1-ceiling', 'short');
  assert.ok(tooShortRev.error);

  const validRev = saveChapterRevision(
    prefs,
    'ch-1-ceiling',
    'First paragraph written by the reader.\n\nSecond paragraph imagined in Ward 4B.',
  );
  assert.equal(validRev.error, undefined);
  prefs = validRev.prefs;

  const hydrated = deserializeBookPreferences(JSON.stringify(prefs), 6);
  assert.equal(getDisplayAuthorName(hydrated), 'Isaiah');
  assert.equal(
    hydrated.imaginationNotes['ch-1-ceiling'],
    'I picture the cold coffee sleeve sitting on the metal rail beside the window.',
  );
  assert.deepEqual(
    splitRevisionParagraphs(hydrated.chapterRevisions['ch-1-ceiling']),
    [
      'First paragraph written by the reader.',
      'Second paragraph imagined in Ward 4B.',
    ],
  );

  const clearedNote = clearImaginationNote(hydrated, 'ch-1-ceiling');
  assert.equal(clearedNote.imaginationNotes['ch-1-ceiling'], undefined);

  const restoredChapter = resetChapterRevision(clearedNote, 'ch-1-ceiling');
  assert.equal(restoredChapter.chapterRevisions['ch-1-ceiling'], undefined);
});
