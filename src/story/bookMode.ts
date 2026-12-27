export type ReadingMode = 'book' | 'remix';
export type BookPaperTheme = 'paper' | 'night';
export type BookFontSize = 'standard' | 'large';

export interface BookPreferences {
  readingMode: ReadingMode;
  paperTheme: BookPaperTheme;
  fontSize: BookFontSize;
  bookChapterIndex: number; // 0 .. totalChapters (where totalChapters = Epilogue)
  imaginationNotes: Record<string, string>;
}

export const BOOK_PREFS_STORAGE_KEY = 'after-the-quiet-book-prefs-v1';
export const MAX_IMAGINATION_NOTE_LENGTH = 500;

export function createDefaultBookPreferences(): BookPreferences {
  return {
    readingMode: 'book',
    paperTheme: 'paper',
    fontSize: 'standard',
    bookChapterIndex: 0,
    imaginationNotes: {},
  };
}

export function clampBookChapterIndex(index: number, maxIndex: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(maxIndex, Math.floor(index)));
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
      error: 'Write a short thought or image from your reading before saving.',
    };
  }
  if (trimmed.length > MAX_IMAGINATION_NOTE_LENGTH) {
    return {
      valid: false,
      trimmed,
      error: `Keep your margin thought under ${MAX_IMAGINATION_NOTE_LENGTH} characters.`,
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
      imaginationNotes:
        parsed.imaginationNotes && typeof parsed.imaginationNotes === 'object'
          ? parsed.imaginationNotes
          : {},
    };
  } catch {
    return defaults;
  }
}
