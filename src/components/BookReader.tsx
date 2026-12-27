import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Edit3,
  Feather,
  List,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { CHAPTERS, ENDINGS } from '../story/data';
import {
  getDisplayAuthorName,
  splitRevisionParagraphs,
  validateChapterRevision,
  validateImaginationNote,
  type BookFontSize,
  type BookPaperTheme,
  type BookPreferences,
} from '../story/bookMode';

interface BookReaderProps {
  prefs: BookPreferences;
  onChangePaperTheme: (theme: BookPaperTheme) => void;
  onChangeFontSize: (size: BookFontSize) => void;
  onSelectBookPage: (index: number) => void;
  onSetAuthorName: (name: string) => void;
  onSaveImaginationNote: (chapterId: string, rawText: string) => string | undefined;
  onClearImaginationNote: (chapterId: string) => void;
  onSaveChapterRevision: (chapterId: string, rawRevision: string) => string | undefined;
  onResetChapterRevision: (chapterId: string) => void;
  onSwitchToRemix: () => void;
  onOpenStevenAI: () => void;
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

const IMAGINATION_PROMPTS: Record<string, string> = {
  'ch-1-ceiling':
    'You are the Author as you read this page. Close your eyes, imagine waking in Ward 4B, and write what your mind sees or hears in the quiet.',
  'ch-2-the-door':
    'Imagine the rain against the Maple Avenue screen door. As the Author reading this moment, write what passed unspoken when Steven Bish set the key down.',
  'ch-3-porch-chairs':
    'Picture the two folding chairs on the porch in 2019. Write the scene your imagination builds for the afternoon you realized you were true friends.',
  'ch-4-covid-static':
    'Imagine how isolation behind glass turns familiar voices sharp. Write how you picture the COVID fog twisting brotherhood into childhood fights.',
  'ch-5-childhood-echo':
    'Hear the footsteps pause outside the hospital door. As the Author of this reading, write who is standing on the other side of the glass.',
  'ch-6-door-opens':
    'Feel the taped spare key resting beside your hand. Write the line you speak into the room as the Author completing this scene.',
  epilogue:
    'A real book lives inside the imagination of the person reading it. Write how this story continues on the first Sunday back on the porch.',
};

export function BookReader({
  prefs,
  onChangePaperTheme,
  onChangeFontSize,
  onSelectBookPage,
  onSetAuthorName,
  onSaveImaginationNote,
  onClearImaginationNote,
  onSaveChapterRevision,
  onResetChapterRevision,
  onSwitchToRemix,
  onOpenStevenAI,
}: BookReaderProps) {
  const [tocOpen, setTocOpen] = useState(false);
  const [showAlternateMemory, setShowAlternateMemory] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState(false);
  const [authorDraft, setAuthorDraft] = useState(prefs.authorName);

  const isEpilogue = prefs.bookChapterIndex >= CHAPTERS.length;
  const chapter = !isEpilogue ? CHAPTERS[prefs.bookChapterIndex] : null;
  const pageKey = chapter ? chapter.id : 'epilogue';
  const epilogueEnding = ENDINGS['porch-still-stands'];

  const defaultParagraphs = isEpilogue
    ? [epilogueEnding.openingLine, ...epilogueEnding.paragraphs]
    : [chapter!.openingParagraph, ...chapter!.bodyParagraphs];

  const savedRevision = prefs.chapterRevisions[pageKey];
  const activeParagraphs = savedRevision
    ? splitRevisionParagraphs(savedRevision)
    : defaultParagraphs;

  const [isRevisingChapter, setIsRevisingChapter] = useState(false);
  const [revisionDraft, setRevisionDraft] = useState(
    savedRevision ?? defaultParagraphs.join('\n\n'),
  );
  const [revisionError, setRevisionError] = useState<string | null>(null);
  const [revisionSavedNotice, setRevisionSavedNotice] = useState(false);

  const savedNote = prefs.imaginationNotes[pageKey] ?? '';
  const [draftNote, setDraftNote] = useState(savedNote);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    setDraftNote(prefs.imaginationNotes[pageKey] ?? '');
    setNoteError(null);
    setSavedFeedback(false);
    setShowAlternateMemory(false);
    setIsRevisingChapter(false);
    const currentRev = prefs.chapterRevisions[pageKey];
    const fallbackParagraphs =
      prefs.bookChapterIndex >= CHAPTERS.length
        ? [epilogueEnding.openingLine, ...epilogueEnding.paragraphs]
        : [
            CHAPTERS[prefs.bookChapterIndex].openingParagraph,
            ...CHAPTERS[prefs.bookChapterIndex].bodyParagraphs,
          ];
    setRevisionDraft(currentRev ?? fallbackParagraphs.join('\n\n'));
    setRevisionError(null);
    setRevisionSavedNotice(false);
    // Only reset local draft/editor state when turning to a different chapter page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageKey]);

  const isPaper = prefs.paperTheme === 'paper';
  const isLarge = prefs.fontSize === 'large';
  const totalPages = CHAPTERS.length + 1;
  const displayAuthor = getDisplayAuthorName(prefs);

  const handleAuthorSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSetAuthorName(authorDraft);
    setEditingAuthor(false);
  };

  const handleRevisionSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const check = validateChapterRevision(revisionDraft);
    if (!check.valid) {
      setRevisionError(check.error ?? 'Write at least one full sentence.');
      return;
    }
    const err = onSaveChapterRevision(pageKey, revisionDraft);
    if (err) {
      setRevisionError(err);
      return;
    }
    setRevisionError(null);
    setIsRevisingChapter(false);
    setRevisionSavedNotice(true);
  };

  const handleNoteSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const check = validateImaginationNote(draftNote);
    if (!check.valid) {
      setNoteError(check.error ?? 'Write what you imagine before saving.');
      setSavedFeedback(false);
      return;
    }
    const err = onSaveImaginationNote(pageKey, draftNote);
    if (err) {
      setNoteError(err);
      setSavedFeedback(false);
      return;
    }
    setNoteError(null);
    setSavedFeedback(true);
  };

  const pageSurface = isPaper
    ? 'bg-[#F7F4EE] text-[#1C1917] border-[#DDD6C9]'
    : 'bg-[#12141B] text-[#ECEAE4] border-white/10';
  const mutedText = isPaper ? 'text-[#57534E]' : 'text-[#A2A6B0]';
  const bodyText = isPaper ? 'text-[#292524]' : 'text-[#D6D8E0]';
  const headingText = isPaper ? 'text-[#1C1917]' : 'text-[#F7F4EC]';
  const accentText = isPaper ? 'text-[#8A5A12]' : 'text-[#D9A441]';
  const hairline = isPaper ? 'border-[#DDD6C9]' : 'border-white/10';
  const subtleSurface = isPaper
    ? 'bg-[#EFEAE0] border-[#DDD6C9]'
    : 'bg-[#0D0F14] border-white/10';

  return (
    <div
      data-testid="book-edition-stage"
      className={`min-h-[calc(100vh-4rem)] transition-colors duration-200 ${
        isPaper ? 'bg-[#ECE7DC] text-[#1C1917]' : 'bg-[#0B0C10] text-[#ECEAE4]'
      }`}
    >
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
        <div
          className={`mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${hairline}`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Reading format"
              className={`inline-flex items-center rounded-lg border p-1 ${subtleSurface}`}
            >
              <button
                type="button"
                aria-pressed={true}
                className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isPaper
                    ? 'bg-[#1C1917] text-[#F7F4EE]'
                    : 'bg-[#D9A441] text-[#0B0C10]'
                }`}
              >
                Book Edition
              </button>
              <button
                type="button"
                aria-pressed={false}
                onClick={onSwitchToRemix}
                className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${mutedText} hover:opacity-100`}
              >
                Interactive Remix
              </button>
            </div>

            <button
              type="button"
              onClick={() => setTocOpen((prev) => !prev)}
              aria-expanded={tocOpen}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                isPaper
                  ? 'border-[#D1C9BA] bg-[#F7F4EE] text-[#1C1917] hover:border-[#8A5A12]'
                  : 'border-white/15 bg-[#13151B] text-[#ECEAE4] hover:border-[#D9A441]/60'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Contents</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Page surface"
              className={`inline-flex items-center rounded-lg border p-1 ${subtleSurface}`}
            >
              <button
                type="button"
                aria-pressed={isPaper}
                onClick={() => onChangePaperTheme('paper')}
                className={`inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  isPaper
                    ? 'bg-[#1C1917] text-[#F7F4EE]'
                    : 'text-[#A2A6B0] hover:text-[#F5F2EB]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Warm Paper</span>
              </button>
              <button
                type="button"
                aria-pressed={!isPaper}
                onClick={() => onChangePaperTheme('night')}
                className={`inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  !isPaper
                    ? 'bg-[#D9A441] text-[#0B0C10]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Night Ink</span>
              </button>
            </div>

            <div
              role="group"
              aria-label="Reading text size"
              className={`inline-flex items-center rounded-lg border p-1 ${subtleSurface}`}
            >
              <button
                type="button"
                aria-pressed={!isLarge}
                onClick={() => onChangeFontSize('standard')}
                className={`min-h-[34px] whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  !isLarge
                    ? isPaper
                      ? 'bg-[#1C1917] text-[#F7F4EE]'
                      : 'bg-[#D9A441] text-[#0B0C10]'
                    : mutedText
                }`}
              >
                A
              </button>
              <button
                type="button"
                aria-pressed={isLarge}
                onClick={() => onChangeFontSize('large')}
                className={`min-h-[34px] whitespace-nowrap rounded-md px-2.5 py-1 text-sm font-semibold transition-colors ${
                  isLarge
                    ? isPaper
                      ? 'bg-[#1C1917] text-[#F7F4EE]'
                      : 'bg-[#D9A441] text-[#0B0C10]'
                    : mutedText
                }`}
              >
                A+
              </button>
            </div>
          </div>
        </div>

        {tocOpen && (
          <nav
            aria-label="Book table of contents"
            className={`mb-8 rounded-xl border p-6 ${pageSurface}`}
          >
            <div className="flex items-baseline justify-between gap-4">
              <h2 className={`font-serif text-xl font-semibold ${headingText}`}>
                Table of Contents — After the Quiet
              </h2>
              <span className={`font-mono text-xs ${mutedText}`}>
                Author: {displayAuthor}
              </span>
            </div>
            <ol className={`mt-4 divide-y ${hairline}`}>
              {CHAPTERS.map((item, idx) => {
                const isCurrent = prefs.bookChapterIndex === idx;
                const hasRev = Boolean(prefs.chapterRevisions[item.id]);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectBookPage(idx);
                        setTocOpen(false);
                      }}
                      className={`flex min-h-[44px] w-full items-baseline justify-between gap-4 py-2.5 text-left transition-colors ${
                        isCurrent ? accentText : headingText
                      } hover:opacity-80`}
                    >
                      <span className="font-serif text-lg">
                        <span className="mr-3 font-mono text-xs">
                          Chapter {ROMAN_NUMERALS[idx]}
                        </span>
                        {item.title}
                        {hasRev && (
                          <span className={`ml-2 font-mono text-[11px] ${accentText}`}>
                            · Revised by Author
                          </span>
                        )}
                      </span>
                      <span className={`shrink-0 font-mono text-xs ${mutedText}`}>
                        {item.yearLabel}
                      </span>
                    </button>
                  </li>
                );
              })}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectBookPage(CHAPTERS.length);
                    setTocOpen(false);
                  }}
                  className={`flex min-h-[44px] w-full items-baseline justify-between gap-4 py-2.5 text-left transition-colors ${
                    isEpilogue ? accentText : headingText
                  } hover:opacity-80`}
                >
                  <span className="font-serif text-lg">
                    <span className="mr-3 font-mono text-xs">Epilogue</span>
                    {epilogueEnding.title}
                  </span>
                  <span className={`shrink-0 font-mono text-xs ${mutedText}`}>
                    Closing Chapter
                  </span>
                </button>
              </li>
            </ol>
          </nav>
        )}

        <article
          className={`mx-auto rounded-xl border px-6 py-10 shadow-sm sm:px-12 sm:py-14 lg:px-16 lg:py-16 ${pageSurface}`}
        >
          <div
            className={`mx-auto mb-8 flex max-w-prose flex-wrap items-center justify-between gap-3 border-b pb-4 text-xs ${hairline}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className={`font-mono ${accentText}`}>
                The Author Is the Reader
              </span>
              <span aria-hidden="true" className={mutedText}>
                ·
              </span>
              <span className={mutedText}>
                Author of This Copy:{' '}
                <strong className={`font-semibold ${headingText}`}>
                  {displayAuthor}
                </strong>
              </span>
            </div>

            {!editingAuthor ? (
              <button
                type="button"
                onClick={() => {
                  setAuthorDraft(prefs.authorName);
                  setEditingAuthor(true);
                }}
                className={`font-medium underline underline-offset-4 ${accentText}`}
              >
                {prefs.authorName ? 'Edit Author Name' : 'Sign Your Name as Author'}
              </button>
            ) : (
              <form
                onSubmit={handleAuthorSubmit}
                className="flex flex-wrap items-center gap-2"
              >
                <label htmlFor="reader-author-input" className="sr-only">
                  Your name as Author
                </label>
                <input
                  id="reader-author-input"
                  type="text"
                  maxLength={80}
                  value={authorDraft}
                  onChange={(e) => setAuthorDraft(e.target.value)}
                  placeholder="Your name..."
                  className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs focus:outline-none ${
                    isPaper
                      ? 'border-[#D1C9BA] bg-white text-[#1C1917] focus:border-[#8A5A12]'
                      : 'border-white/20 bg-[#0B0C10] text-[#F5F2EB] focus:border-[#D9A441]'
                  }`}
                />
                <button
                  type="submit"
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold ${
                    isPaper
                      ? 'bg-[#1C1917] text-[#F7F4EE]'
                      : 'bg-[#D9A441] text-[#0B0C10]'
                  }`}
                >
                  Save Author
                </button>
                <button
                  type="button"
                  onClick={() => setEditingAuthor(false)}
                  className={`min-h-[34px] px-2 py-1 text-xs ${mutedText}`}
                >
                  Cancel
                </button>
              </form>
            )}
          </div>

          <header className={`border-b pb-8 text-center ${hairline}`}>
            <p className={`font-mono text-xs ${accentText}`}>
              {isEpilogue
                ? 'Epilogue · After the Quiet'
                : `Chapter ${ROMAN_NUMERALS[prefs.bookChapterIndex]} · ${chapter!.yearLabel}`}
              {savedRevision ? ' · Author Revision Active' : ''}
            </p>
            <h1
              className={`mt-3 font-serif text-4xl font-semibold leading-tight sm:text-5xl ${headingText}`}
            >
              {isEpilogue ? epilogueEnding.title : chapter!.title}
            </h1>
            <p className={`mt-3 font-serif text-lg italic ${mutedText}`}>
              {isEpilogue ? epilogueEnding.subtitle : chapter!.subtitle}
            </p>
            {chapter && (
              <p className={`mt-3 font-mono text-xs ${mutedText}`}>
                {chapter.location}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (!isRevisingChapter) {
                    setRevisionDraft(
                      savedRevision ?? defaultParagraphs.join('\n\n'),
                    );
                  }
                  setIsRevisingChapter((prev) => !prev);
                  setRevisionError(null);
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isPaper
                    ? 'border-[#D1C9BA] bg-[#EFEAE0] text-[#1C1917] hover:border-[#8A5A12]'
                    : 'border-white/15 bg-[#171A23] text-[#ECEAE4] hover:border-[#D9A441]/60'
                }`}
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isRevisingChapter
                    ? 'Close Chapter Editor'
                    : 'Revise This Chapter'}
                </span>
              </button>

              {savedRevision && (
                <button
                  type="button"
                  onClick={() => {
                    onResetChapterRevision(pageKey);
                    setRevisionDraft(defaultParagraphs.join('\n\n'));
                    setIsRevisingChapter(false);
                    setRevisionSavedNotice(false);
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs underline underline-offset-4 ${mutedText}`}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Restore Original Draft</span>
                </button>
              )}
            </div>

            {revisionSavedNotice && (
              <p className={`mt-3 font-mono text-xs ${accentText}`}>
                Your chapter revision is saved permanently in this book.
              </p>
            )}
          </header>

          {isRevisingChapter ? (
            <form
              onSubmit={handleRevisionSubmit}
              noValidate
              className="mx-auto mt-10 max-w-prose space-y-4"
            >
              <div>
                <label
                  htmlFor="chapter-revision-textarea"
                  className={`block text-xs font-semibold ${headingText}`}
                >
                  Revise Chapter Text as the Author (separate paragraphs with a blank line)
                </label>
                <textarea
                  id="chapter-revision-textarea"
                  rows={12}
                  value={revisionDraft}
                  onChange={(e) => {
                    setRevisionDraft(e.target.value);
                    if (revisionError) setRevisionError(null);
                  }}
                  aria-invalid={revisionError ? 'true' : 'false'}
                  aria-describedby={revisionError ? 'chapter-revision-error' : undefined}
                  className={`mt-2 w-full rounded-lg border p-4 font-serif text-lg leading-[1.8] focus:outline-none ${
                    isPaper
                      ? 'border-[#C7BFAE] bg-white text-[#1C1917] focus:border-[#8A5A12]'
                      : 'border-white/20 bg-[#0B0C10] text-[#F5F2EB] focus:border-[#D9A441]'
                  }`}
                />
                {revisionError && (
                  <p
                    id="chapter-revision-error"
                    role="alert"
                    className={`mt-2 text-xs font-medium ${
                      isPaper ? 'text-[#9A3412]' : 'text-[#E08A85]'
                    }`}
                  >
                    {revisionError}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className={`inline-flex min-h-[42px] items-center rounded-md px-5 py-2 text-xs font-semibold transition-colors ${
                    isPaper
                      ? 'bg-[#1C1917] text-[#F7F4EE] hover:bg-[#3A3531]'
                      : 'bg-[#D9A441] text-[#0B0C10] hover:bg-[#E8B85C]'
                  }`}
                >
                  Save Revision to Book
                </button>
                <button
                  type="button"
                  onClick={() => setIsRevisingChapter(false)}
                  className={`min-h-[42px] rounded-md border px-4 py-2 text-xs font-medium ${
                    isPaper
                      ? 'border-[#D1C9BA] text-[#1C1917]'
                      : 'border-white/15 text-[#ECEAE4]'
                  }`}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div
              className={`mx-auto mt-10 max-w-prose space-y-6 ${
                isLarge
                  ? 'text-lg leading-[1.9] sm:text-xl'
                  : 'text-base leading-[1.85] sm:text-[17px]'
              } ${bodyText}`}
            >
              {activeParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? `first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none ${
                          isPaper
                            ? 'first-letter:text-[#8A5A12]'
                            : 'first-letter:text-[#D9A441]'
                        }`
                      : undefined
                  }
                >
                  {paragraph}
                </p>
              ))}

              {isEpilogue ? (
                <figure className={`my-10 border-y py-7 text-center ${hairline}`}>
                  <blockquote
                    className={`font-serif text-2xl italic leading-relaxed ${headingText}`}
                  >
                    {epilogueEnding.stevenFinalLine}
                  </blockquote>
                  <figcaption className={`mt-3 font-mono text-xs ${mutedText}`}>
                    Steven Bish · Mercy General, Ward 4B
                  </figcaption>
                </figure>
              ) : (
                <>
                  <figure className={`my-9 border-y py-6 ${hairline}`}>
                    <blockquote
                      className={`font-serif text-2xl italic leading-relaxed ${headingText}`}
                    >
                      {showAlternateMemory
                        ? chapter!.dualMemory.rivalsVersion.quote
                        : chapter!.dualMemory.friendsVersion.quote}
                    </blockquote>
                    <p className={`mt-3 text-sm leading-relaxed ${mutedText}`}>
                      {showAlternateMemory
                        ? chapter!.dualMemory.rivalsVersion.reflection
                        : chapter!.dualMemory.friendsVersion.reflection}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className={`font-mono text-xs ${accentText}`}>
                        {showAlternateMemory
                          ? 'Alternate Memory — Fighting Like Children'
                          : 'Memory Line — Remembered as Friends'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAlternateMemory((prev) => !prev)}
                        className={`text-xs font-medium underline underline-offset-4 transition-colors ${
                          isPaper
                            ? 'text-[#1C1917] hover:text-[#8A5A12]'
                            : 'text-[#ECEAE4] hover:text-[#D9A441]'
                        }`}
                      >
                        {showAlternateMemory
                          ? 'Read as friends instead'
                          : 'Read how the argument version sounds'}
                      </button>
                    </div>
                  </figure>

                  <p className={`font-serif text-lg italic ${mutedText}`}>
                    {chapter!.marginNoteBody}
                  </p>
                </>
              )}

              {savedNote && (
                <div
                  data-testid="inscribed-author-passage"
                  className={`mt-8 border-y py-6 ${hairline}`}
                >
                  <p className={`font-mono text-xs ${accentText}`}>
                    Imagined &amp; Written by {displayAuthor}
                  </p>
                  <p
                    className={`mt-2.5 font-serif text-xl italic leading-relaxed ${headingText}`}
                  >
                    {savedNote}
                  </p>
                </div>
              )}
            </div>
          )}

          <section
            aria-labelledby="imagination-margin-heading"
            className={`mx-auto mt-12 max-w-prose border-t pt-8 ${hairline}`}
          >
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <Feather className={`h-3.5 w-3.5 ${accentText}`} aria-hidden="true" />
              <span className={accentText}>The Author Is the Reader</span>
              <span aria-hidden="true" className={mutedText}>
                ·
              </span>
              <span className={mutedText}>Imagine the Experience</span>
            </div>
            <h2
              id="imagination-margin-heading"
              className={`mt-2 font-serif text-2xl font-semibold ${headingText}`}
            >
              Write what you imagine onto this page
            </h2>
            <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
              {IMAGINATION_PROMPTS[pageKey]}
            </p>

            <form onSubmit={handleNoteSubmit} noValidate className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="imagination-note-input"
                  className={`block text-xs font-medium ${mutedText}`}
                >
                  Your passage as Author of this chapter
                </label>
                <textarea
                  id="imagination-note-input"
                  rows={3}
                  value={draftNote}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setDraftNote(nextVal);
                    if (noteError) setNoteError(null);
                    if (savedFeedback) setSavedFeedback(false);
                  }}
                  placeholder="Write what you imagine as you read—it prints directly onto this chapter page and stays saved..."
                  aria-invalid={noteError ? 'true' : 'false'}
                  aria-describedby={noteError ? 'imagination-note-error' : undefined}
                  className={`mt-2 w-full rounded-lg border px-4 py-3 text-sm focus:outline-none ${
                    isPaper
                      ? 'border-[#D1C9BA] bg-white text-[#1C1917] placeholder:text-[#78716C] focus:border-[#8A5A12]'
                      : 'border-white/15 bg-[#0B0C10] text-[#F5F2EB] placeholder:text-[#6E7380] focus:border-[#D9A441]'
                  }`}
                />
                {noteError && (
                  <p
                    id="imagination-note-error"
                    role="alert"
                    className={`mt-2 text-xs font-medium ${
                      isPaper ? 'text-[#9A3412]' : 'text-[#E08A85]'
                    }`}
                  >
                    {noteError}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className={`inline-flex min-h-[40px] items-center rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                      isPaper
                        ? 'bg-[#1C1917] text-[#F7F4EE] hover:bg-[#3A3531]'
                        : 'bg-[#D9A441] text-[#0B0C10] hover:bg-[#E8B85C]'
                    }`}
                  >
                    Inscribe Into Page
                  </button>
                  {savedNote && (
                    <button
                      type="button"
                      onClick={() => {
                        onClearImaginationNote(pageKey);
                        setDraftNote('');
                        setSavedFeedback(false);
                      }}
                      className={`min-h-[40px] px-2 text-xs underline underline-offset-4 ${mutedText}`}
                    >
                      Remove Passage
                    </button>
                  )}
                </div>

                {savedFeedback && (
                  <span className={`font-mono text-xs ${accentText}`}>
                    Inscribed on this page &amp; saved
                  </span>
                )}
              </div>
            </form>
          </section>

          <nav
            aria-label="Book page navigation"
            className={`mx-auto mt-12 flex max-w-prose flex-wrap items-center justify-between gap-4 border-t pt-6 ${hairline}`}
          >
            <button
              type="button"
              disabled={prefs.bookChapterIndex <= 0}
              onClick={() => onSelectBookPage(prefs.bookChapterIndex - 1)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                isPaper
                  ? 'border-[#D1C9BA] text-[#1C1917] hover:border-[#8A5A12]'
                  : 'border-white/15 text-[#ECEAE4] hover:border-[#D9A441]/60'
              }`}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous Page</span>
            </button>

            <span className={`font-mono text-xs tabular-nums ${mutedText}`}>
              Page {prefs.bookChapterIndex + 1} of {totalPages}
            </span>

            {prefs.bookChapterIndex < totalPages - 1 ? (
              <button
                type="button"
                onClick={() => onSelectBookPage(prefs.bookChapterIndex + 1)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-md px-5 py-2 text-sm font-semibold transition-colors ${
                  isPaper
                    ? 'bg-[#1C1917] text-[#F7F4EE] hover:bg-[#3A3531]'
                    : 'bg-[#D9A441] text-[#0B0C10] hover:bg-[#E8B85C]'
                }`}
              >
                <span>
                  {prefs.bookChapterIndex === CHAPTERS.length - 1
                    ? 'Turn to Epilogue'
                    : 'Next Chapter'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenStevenAI}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-md px-5 py-2 text-sm font-semibold transition-colors ${
                  isPaper
                    ? 'bg-[#1C1917] text-[#F7F4EE] hover:bg-[#3A3531]'
                    : 'bg-[#D9A441] text-[#0B0C10] hover:bg-[#E8B85C]'
                }`}
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Talk to Steven Bish AI</span>
              </button>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
