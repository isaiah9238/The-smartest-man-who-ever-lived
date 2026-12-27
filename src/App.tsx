import { useEffect, useMemo, useState } from 'react';
import { AdultAgeGate } from './components/AdultAgeGate';
import { AwakeningFilm } from './components/AwakeningFilm';
import { AwakeningPrologue } from './components/AwakeningPrologue';
import { BookReader } from './components/BookReader';
import { MemoryBoard } from './components/MemoryBoard';
import { StevenBishAI } from './components/StevenBishAI';
import { StevensLedger } from './components/StevensLedger';
import { StoryStage } from './components/StoryStage';
import { TopBar, type WorkspaceTab } from './components/TopBar';
import { AGE_GATE_STORAGE_KEY } from './story/ageGate';
import {
  BOOK_PREFS_STORAGE_KEY,
  clampBookChapterIndex,
  clearImaginationNote,
  createDefaultBookPreferences,
  deserializeBookPreferences,
  resetChapterRevision,
  saveChapterRevision,
  saveImaginationNote,
  setReaderAuthorName,
  validateChapterRevision,
  validateImaginationNote,
  type BookFontSize,
  type BookPaperTheme,
  type BookPreferences,
} from './story/bookMode';
import {
  CHAPTERS,
  type ArtifactClassification,
  type MemoryLens,
} from './story/data';
import {
  STORAGE_KEY,
  addBedsideNote,
  applyChoice,
  classifyArtifact,
  computeNarrativeMetrics,
  createInitialState,
  deleteBedsideNote,
  deserializeState,
  getChapterById,
  navigateToChapter,
  serializeState,
  toggleChapterLens,
  validateBedsideNote,
  type StoryState,
} from './story/engine';

function hasAutostartFlag(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

function loadAdultVerified(): boolean {
  if (typeof window === 'undefined') return false;
  if (hasAutostartFlag()) return true;
  try {
    return window.localStorage.getItem(AGE_GATE_STORAGE_KEY) === 'verified';
  } catch {
    return false;
  }
}

export default function App() {
  const [adultVerified, setAdultVerified] = useState<boolean>(loadAdultVerified);

  const [state, setState] = useState<StoryState>(() => {
    const autostart = hasAutostartFlag();
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return deserializeState(saved, autostart);
    } catch {
      return createInitialState(autostart);
    }
  });

  const [bookPrefs, setBookPrefs] = useState<BookPreferences>(() => {
    try {
      const saved = window.localStorage.getItem(BOOK_PREFS_STORAGE_KEY);
      return deserializeBookPreferences(saved, CHAPTERS.length);
    } catch {
      return createDefaultBookPreferences();
    }
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('story');
  const [focusedArtifactId, setFocusedArtifactId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, serializeState(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOK_PREFS_STORAGE_KEY, JSON.stringify(bookPrefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookPrefs]);

  const currentChapter = useMemo(
    () => getChapterById(state.currentChapterId),
    [state.currentChapterId],
  );

  const metrics = useMemo(() => computeNarrativeMetrics(state), [state]);

  const hasSavedProgress =
    state.decisions.length > 0 || state.bedsideNotes.length > 0;

  const handleAdultVerified = () => {
    try {
      window.localStorage.setItem(AGE_GATE_STORAGE_KEY, 'verified');
    } catch {
      // Ignore storage errors
    }
    setAdultVerified(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLockAdultGate = () => {
    try {
      window.localStorage.removeItem(AGE_GATE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setAdultVerified(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartFromPrologue = () => {
    setState((prev) => ({ ...prev, hasEnteredStory: true }));
    setActiveTab('story');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStevenAI = () => {
    setState((prev) => ({ ...prev, hasEnteredStory: true }));
    setActiveTab('steven-ai');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnToPrologue = () => {
    setState((prev) => ({ ...prev, hasEnteredStory: false }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetStory = () => {
    const fresh = createInitialState(true);
    setState(fresh);
    setBookPrefs((prev) => ({
      ...createDefaultBookPreferences(),
      readingMode: prev.readingMode,
      paperTheme: prev.paperTheme,
      fontSize: prev.fontSize,
      authorName: prev.authorName,
      imaginationNotes: prev.imaginationNotes,
      chapterRevisions: prev.chapterRevisions,
    }));
    setActiveTab('story');
    setFocusedArtifactId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLens = (chapterId: string, lens: MemoryLens) => {
    setState((prev) => toggleChapterLens(prev, chapterId, lens));
  };

  const handleSelectChoice = (chapterId: string, choiceId: string) => {
    setState((prev) => applyChoice(prev, chapterId, choiceId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectChapter = (chapterId: string) => {
    setState((prev) => navigateToChapter(prev, chapterId));
    setActiveTab('story');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenArtifact = (artifactId: string) => {
    setFocusedArtifactId(artifactId);
    setActiveTab('memory-board');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClassifyArtifact = (
    artifactId: string,
    classification: ArtifactClassification,
  ) => {
    setState((prev) => classifyArtifact(prev, artifactId, classification));
  };

  const handleAddNote = (rawText: string): string | undefined => {
    const validation = validateBedsideNote(rawText);
    if (!validation.valid) {
      return validation.error;
    }
    setState((prev) => addBedsideNote(prev, rawText).state);
    return undefined;
  };

  const handleDeleteNote = (noteId: string) => {
    setState((prev) => deleteBedsideNote(prev, noteId));
  };

  const handleInspectPhoneTrace = () => {
    setActiveTab('film');
    window.setTimeout(() => {
      const target = document.getElementById('phone-trace');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleChangePaperTheme = (paperTheme: BookPaperTheme) => {
    setBookPrefs((prev) => ({ ...prev, paperTheme }));
  };

  const handleChangeFontSize = (fontSize: BookFontSize) => {
    setBookPrefs((prev) => ({ ...prev, fontSize }));
  };

  const handleSelectBookPage = (index: number) => {
    setBookPrefs((prev) => ({
      ...prev,
      bookChapterIndex: clampBookChapterIndex(index, CHAPTERS.length),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetAuthorName = (name: string) => {
    setBookPrefs((prev) => setReaderAuthorName(prev, name));
  };

  const handleSaveImaginationNote = (
    chapterId: string,
    rawText: string,
  ): string | undefined => {
    const check = validateImaginationNote(rawText);
    if (!check.valid) return check.error;
    setBookPrefs((prev) => saveImaginationNote(prev, chapterId, rawText).prefs);
    return undefined;
  };

  const handleClearImaginationNote = (chapterId: string) => {
    setBookPrefs((prev) => clearImaginationNote(prev, chapterId));
  };

  const handleSaveChapterRevision = (
    chapterId: string,
    rawRevision: string,
  ): string | undefined => {
    const check = validateChapterRevision(rawRevision);
    if (!check.valid) return check.error;
    setBookPrefs((prev) => saveChapterRevision(prev, chapterId, rawRevision).prefs);
    return undefined;
  };

  const handleResetChapterRevision = (chapterId: string) => {
    setBookPrefs((prev) => resetChapterRevision(prev, chapterId));
  };

  if (!adultVerified) {
    return <AdultAgeGate onVerified={handleAdultVerified} />;
  }

  if (!state.hasEnteredStory) {
    return (
      <AwakeningPrologue
        hasSavedProgress={hasSavedProgress}
        unlockedChaptersCount={state.unlockedChapterIds.length}
        totalChaptersCount={CHAPTERS.length}
        onStart={handleStartFromPrologue}
        onWatchFilm={handleOpenStevenAI}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0C10] text-[#ECEAE4]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onReturnToPrologue={handleReturnToPrologue}
        onResetStory={handleResetStory}
      />

      <div className="flex-1">
        {activeTab === 'story' && bookPrefs.readingMode === 'book' && (
          <BookReader
            prefs={bookPrefs}
            onChangePaperTheme={handleChangePaperTheme}
            onChangeFontSize={handleChangeFontSize}
            onSelectBookPage={handleSelectBookPage}
            onSetAuthorName={handleSetAuthorName}
            onSaveImaginationNote={handleSaveImaginationNote}
            onClearImaginationNote={handleClearImaginationNote}
            onSaveChapterRevision={handleSaveChapterRevision}
            onResetChapterRevision={handleResetChapterRevision}
            onSwitchToRemix={() => {
              setBookPrefs((prev) => ({ ...prev, readingMode: 'remix' }));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenStevenAI={() => {
              setActiveTab('steven-ai');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'story' && bookPrefs.readingMode === 'remix' && (
          <StoryStage
            state={state}
            chapter={currentChapter}
            metrics={metrics}
            onToggleLens={handleToggleLens}
            onSelectChoice={handleSelectChoice}
            onSelectChapter={handleSelectChapter}
            onOpenArtifact={handleOpenArtifact}
            onInspectPhoneTrace={handleInspectPhoneTrace}
            onSwitchToBook={() => {
              setBookPrefs((prev) => ({ ...prev, readingMode: 'book' }));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onReplay={handleResetStory}
          />
        )}

        {activeTab === 'steven-ai' && (
          <StevenBishAI currentChapter={currentChapter} metrics={metrics} />
        )}

        {activeTab === 'memory-board' && (
          <MemoryBoard
            state={state}
            metrics={metrics}
            initialSelectedArtifactId={focusedArtifactId}
            onClassifyArtifact={handleClassifyArtifact}
            onReturnToStory={() => setActiveTab('story')}
          />
        )}

        {activeTab === 'ledger' && (
          <StevensLedger
            metrics={metrics}
            bedsideNotes={state.bedsideNotes}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
          />
        )}

        {activeTab === 'film' && <AwakeningFilm />}
      </div>

      <footer className="border-t border-white/10 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 text-xs text-[#8D919C] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-serif text-sm text-[#B4B8C2]">
              After the Quiet · An Interactive Book Where the Author Is the Reader
            </span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span className="font-mono text-[#D9A441]">18+ Adult Viewers Only</span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span className="font-serif italic text-[#CFD2DA]">
              &ldquo;If you are an adult you should know how to read a book.&rdquo;
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono tabular-nums">
              {bookPrefs.readingMode === 'book'
                ? `Book Edition · Page ${bookPrefs.bookChapterIndex + 1}/${CHAPTERS.length + 1}`
                : `Interactive Remix · Clarity ${metrics.clarityPercent}%`}
            </span>
            <button
              type="button"
              onClick={handleLockAdultGate}
              className="whitespace-nowrap font-mono text-xs text-[#A8ACB6] underline underline-offset-4 transition-colors hover:text-[#F5F2EB]"
            >
              Lock 18+ Gate
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
