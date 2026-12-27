export type ReadingMode = 'book' | 'remix';
export type BookPaperTheme = 'paper' | 'night';
export type BookFontSize = 'standard' | 'large';

export interface BookPreferences {
  readingMode: ReadingMode;
  paperTheme: BookPaperTheme;
  fontSize: BookFontSize;
  bookChapterIndex: number; // 0 .. totalChapters (where totalChapters = Epilogue)
  authorName: string;
  imaginationNotes: Record<string, string>;
  chapterRevisions: Record<string, string>;
}

export const BOOK_PREFS_STORAGE_KEY = 'after-the-quiet-book-prefs-v1';
export const MAX_IMAGINATION_NOTE_LENGTH = 1200;
export const MAX_CHAPTER_REVISION_LENGTH = 8000;
export const MAX_AUTHOR_NAME_LENGTH = 80;

export function createDefaultBookPreferences(): BookPreferences {
  return {
    readingMode: 'book',
    paperTheme: 'paper',
    fontSize: 'standard',
    bookChapterIndex: 0,
    authorName: '',
    imaginationNotes: {},
    chapterRevisions: {},
  };
}

export function clampBookChapterIndex(index: number, maxIndex: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(maxIndex, Math.floor(index)));
}

export function setReaderAuthorName(
  prefs: BookPreferences,
  rawName: string,
): BookPreferences {
  const cleaned = rawName.trim().slice(0, MAX_AUTHOR_NAME_LENGTH);
  return {
    ...prefs,
    authorName: cleaned,
  };
}

export function getDisplayAuthorName(prefs: BookPreferences): string {
  return prefs.authorName.trim() || 'You, the Reader';
}

export function validateImaginationNote(raw: string): {
  valid: boolean;
  trimmed: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return {
      valid: false,
      trimmed,
      error: 'Write what you imagine on this page before inscribing it into the book.',
    };
  }
  if (trimmed.length > MAX_IMAGINATION_NOTE_LENGTH) {
    return {
      valid: false,
      trimmed,
      error: `Keep your imagined passage under ${MAX_IMAGINATION_NOTE_LENGTH} characters.`,
    };
  }
  return { valid: true, trimmed };
}

export function saveImaginationNote(
  prefs: BookPreferences,
  chapterId: string,
  rawText: string,
): { prefs: BookPreferences; error?: string } {
  const check = validateImaginationNote(rawText);
  if (!check.valid) {
    return { prefs, error: check.error };
  }
  return {
    prefs: {
      ...prefs,
      imaginationNotes: {
        ...prefs.imaginationNotes,
        [chapterId]: check.trimmed,
      },
    },
  };
}

export function clearImaginationNote(
  prefs: BookPreferences,
  chapterId: string,
): BookPreferences {
  const nextNotes = { ...prefs.imaginationNotes };
  delete nextNotes[chapterId];
  return {
    ...prefs,
    imaginationNotes: nextNotes,
  };
}

export function validateChapterRevision(raw: string): {
  valid: boolean;
  trimmed: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (trimmed.length < 12) {
    return {
      valid: false,
      trimmed,
      error: 'Write at least a full sentence (12+ characters) so the chapter page is not blank.',
    };
  }
  if (trimmed.length > MAX_CHAPTER_REVISION_LENGTH) {
    return {
      valid: false,
      trimmed,
      error: `Keep chapter revisions under ${MAX_CHAPTER_REVISION_LENGTH} characters.`,
    };
  }
  return { valid: true, trimmed };
}

export function saveChapterRevision(
  prefs: BookPreferences,
  chapterId: string,
  rawRevision: string,
): { prefs: BookPreferences; error?: string } {
  const check = validateChapterRevision(rawRevision);
  if (!check.valid) {
    return { prefs, error: check.error };
  }
  return {
    prefs: {
      ...prefs,
      chapterRevisions: {
        ...prefs.chapterRevisions,
        [chapterId]: check.trimmed,
      },
    },
  };
}

export function resetChapterRevision(
  prefs: BookPreferences,
  chapterId: string,
): BookPreferences {
  const nextRevisions = { ...prefs.chapterRevisions };
  delete nextRevisions[chapterId];
  return {
    ...prefs,
    chapterRevisions: nextRevisions,
  };
}

export function splitRevisionParagraphs(revisionText: string): string[] {
  return revisionText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

export function deserializeBookPreferences(
  raw: string | null,
  maxChapterIndex: number,
): BookPreferences {
  const defaults = createDefaultBookPreferences();
  if (!raw) return defaults;
  try {
    const parsed = JSON.parse(raw) as Partial<BookPreferences>;
    return {
      readingMode: parsed.readingMode === 'remix' ? 'remix' : 'book',
      paperTheme: parsed.paperTheme === 'night' ? 'night' : 'paper',
      fontSize: parsed.fontSize === 'large' ? 'large' : 'standard',
      bookChapterIndex: clampBookChapterIndex(
        typeof parsed.bookChapterIndex === 'number' ? parsed.bookChapterIndex : 0,
        maxChapterIndex,
      ),
      authorName:
        typeof parsed.authorName === 'string'
          ? parsed.authorName.trim().slice(0, MAX_AUTHOR_NAME_LENGTH)
          : '',
      imaginationNotes:
        parsed.imaginationNotes && typeof parsed.imaginationNotes === 'object'
          ? parsed.imaginationNotes
          : {},
      chapterRevisions:
        parsed.chapterRevisions && typeof parsed.chapterRevisions === 'object'
          ? parsed.chapterRevisions
          : {},
    };
  } catch {
    return defaults;
  }
}
