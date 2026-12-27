import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Feather,
  List,
  Moon,
  Sun,
} from 'lucide-react';
import { CHAPTERS, ENDINGS } from '../story/data';
import {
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
  onSaveImaginationNote: (chapterId: string, rawText: string) => string | undefined;
  onClearImaginationNote: (chapterId: string) => void;
  onSwitchToRemix: () => void;
  onOpenStevenAI: () => void;
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

const IMAGINATION_PROMPTS: Record<string, string> = {
  'ch-1-ceiling':
    'Close your eyes for a second and picture Ward 4B before any dialogue starts. What sound in the hallway tells you someone you love was just there?',
  'ch-2-the-door':
    'Picture the Maple Avenue doorway from both sides of the threshold. What was Steven Bish holding back behind his eyes when he set the key down?',
  'ch-3-porch-chairs':
    'Imagine two folding chairs on a quiet porch in 2019. What makes a sibling turn into a real friend you would choose all over again?',
  'ch-4-covid-static':
    'Think about how a screen changes a voice you know well. How does silence behind a closed door make two grown people argue like children again?',
  'ch-5-childhood-echo':
    'Picture the footsteps stopping outside the hospital glass. When you imagine your brother knocking, is he carrying an argument or a peace offering?',
  'ch-6-door-opens':
    'Imagine the weight of that taped spare key resting on the blanket. What is the very first line you would say to Steven Bish?',
  epilogue:
    'A book finishes on paper, then keeps going in your mind. What happens the first Sunday morning back on the porch?',
};

export function BookReader({
  prefs,
  onChangePaperTheme,
  onChangeFontSize,
  onSelectBookPage,
  onSaveImaginationNote,
  onClearImaginationNote,
  onSwitchToRemix,
  onOpenStevenAI,
}: BookReaderProps) {
  const [tocOpen, setTocOpen] = useState(false);
  const [showAlternateMemory, setShowAlternateMemory] = useState(false);

  const isEpilogue = prefs.bookChapterIndex >= CHAPTERS.length;
  const chapter = !isEpilogue ? CHAPTERS[prefs.bookChapterIndex] : null;
  const pageKey = chapter ? chapter.id : 'epilogue';
  const savedNote = prefs.imaginationNotes[pageKey] ?? '';

  const [draftNote, setDraftNote] = useState(savedNote);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    setDraftNote(prefs.imaginationNotes[pageKey] ?? '');
    setNoteError(null);
    setSavedFeedback(false);
    setShowAlternateMemory(false);
    // Only reset local draft/feedback when turning to a different chapter page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageKey]);

  const isPaper = prefs.paperTheme === 'paper';
  const isLarge = prefs.fontSize === 'large';

  const totalPages = CHAPTERS.length + 1; // 6 Chapters + Epilogue
  const epilogueEnding = ENDINGS['porch-still-stands'];

  const handleNoteSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const check = validateImaginationNote(draftNote);
    if (!check.valid) {
      setNoteError(check.error ?? 'Write a thought before saving.');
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
                All chapters open to read
              </span>
            </div>
            <ol className={`mt-4 divide-y ${hairline}`}>
              {CHAPTERS.map((item, idx) => {
                const isCurrent = prefs.bookChapterIndex === idx;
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
          <header className={`border-b pb-8 text-center ${hairline}`}>
            <p className={`font-mono text-xs ${accentText}`}>
              {isEpilogue
                ? 'Epilogue · After the Quiet'
                : `Chapter ${ROMAN_NUMERALS[prefs.bookChapterIndex]} · ${chapter!.yearLabel}`}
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
          </header>

          <div
            className={`mx-auto mt-10 max-w-prose space-y-6 ${
              isLarge
                ? 'text-lg leading-[1.9] sm:text-xl'
                : 'text-base leading-[1.85] sm:text-[17px]'
            } ${bodyText}`}
          >
            {isEpilogue ? (
              <>
                <p
                  className={`first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none ${
                    isPaper
                      ? 'first-letter:text-[#8A5A12]'
                      : 'first-letter:text-[#D9A441]'
                  }`}
                >
                  {epilogueEnding.openingLine}
                </p>
                {epilogueEnding.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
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
              </>
            ) : (
              <>
                <p
                  className={`first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none ${
                    isPaper
                      ? 'first-letter:text-[#8A5A12]'
                      : 'first-letter:text-[#D9A441]'
                  }`}
                >
                  {chapter!.openingParagraph}
                </p>

                {chapter!.bodyParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}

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
          </div>

          <section
            aria-labelledby="imagination-margin-heading"
            className={`mx-auto mt-12 max-w-prose border-t pt-8 ${hairline}`}
          >
            <div className="flex items-center gap-2 font-mono text-xs">
              <Feather className={`h-3.5 w-3.5 ${accentText}`} aria-hidden="true" />
              <span className={accentText}>Imagination Is Thinking Too</span>
              <span aria-hidden="true" className={mutedText}>
                ·
              </span>
              <span className={mutedText}>Reader&apos;s Margin</span>
            </div>
            <h2
              id="imagination-margin-heading"
              className={`mt-2 font-serif text-2xl font-semibold ${headingText}`}
            >
              Pause and picture this page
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
                  Your margin thought for this chapter (optional)
                </label>
                <textarea
                  id="imagination-note-input"
                  rows={3}
                  value={draftNote}
                  onChange={(e) => {
                    setDraftNote(e.target.value);
                    if (noteError) setNoteError(null);
                    if (savedFeedback) setSavedFeedback(false);
                  }}
                  placeholder="Write what you picture in your own head as you read..."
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
                    Save Margin Thought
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
                      Clear
                    </button>
                  )}
                </div>

                {savedFeedback && (
                  <span className={`font-mono text-xs ${accentText}`}>
                    Saved in your book margin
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
