import {
  ARTIFACTS,
  CHAPTERS,
  ENDINGS,
  type ArtifactClassification,
  type Chapter,
  type EndingDefinition,
  type EndingId,
  type MemoryLens,
} from './data';

export interface DecisionRecord {
  chapterId: string;
  chapterTitle: string;
  choiceId: string;
  choiceLabel: string;
  consequenceEcho: string;
  bondDelta: number;
  clarityDelta: number;
}

export interface BedsideNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface StoryState {
  hasEnteredStory: boolean;
  currentChapterId: string;
  unlockedChapterIds: string[];
  completed: boolean;
  lensByChapter: Record<string, MemoryLens>;
  decisions: DecisionRecord[];
  artifactClassifications: Record<string, ArtifactClassification>;
  bedsideNotes: BedsideNote[];
}

export interface NarrativeMetrics {
  bondScore: number; // -100 to 100
  clarityPercent: number; // 0 to 100
  stanceLabel: string;
  stanceDetail: string;
  unlockedArtifactCount: number;
  totalArtifactCount: number;
  classifiedFriendCount: number;
  classifiedConflictCount: number;
}

export const STORAGE_KEY = 'after-the-quiet-story-state-v1';

export function createInitialState(autostart = false): StoryState {
  return {
    hasEnteredStory: autostart,
    currentChapterId: CHAPTERS[0].id,
    unlockedChapterIds: [CHAPTERS[0].id],
    completed: false,
    lensByChapter: {},
    decisions: [],
    artifactClassifications: {},
    bedsideNotes: [],
  };
}

export function getChapterById(chapterId: string): Chapter {
  return CHAPTERS.find((chapter) => chapter.id === chapterId) ?? CHAPTERS[0];
}

export function getChapterLens(state: StoryState, chapterId: string): MemoryLens {
  return state.lensByChapter[chapterId] ?? 'friends';
}

export function toggleChapterLens(
  state: StoryState,
  chapterId: string,
  lens: MemoryLens,
): StoryState {
  return {
    ...state,
    lensByChapter: {
      ...state.lensByChapter,
      [chapterId]: lens,
    },
  };
}

export function applyChoice(
  state: StoryState,
  chapterId: string,
  choiceId: string,
): StoryState {
  const chapter = getChapterById(chapterId);
  const choice = chapter.choices.find((item) => item.id === choiceId);
  if (!choice) {
    return state;
  }

  const nextDecision: DecisionRecord = {
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    choiceId: choice.id,
    choiceLabel: choice.label,
    consequenceEcho: choice.consequenceEcho,
    bondDelta: choice.bondDelta,
    clarityDelta: choice.clarityDelta,
  };

  const existingIndex = state.decisions.findIndex((d) => d.chapterId === chapter.id);
  const updatedDecisions =
    existingIndex >= 0
      ? state.decisions.map((d, idx) => (idx === existingIndex ? nextDecision : d))
      : [...state.decisions, nextDecision];

  if (!choice.nextChapterId) {
    return {
      ...state,
      hasEnteredStory: true,
      decisions: updatedDecisions,
      completed: true,
    };
  }

  const nextUnlocked = state.unlockedChapterIds.includes(choice.nextChapterId)
    ? state.unlockedChapterIds
    : [...state.unlockedChapterIds, choice.nextChapterId];

  return {
    ...state,
    hasEnteredStory: true,
    currentChapterId: choice.nextChapterId,
    unlockedChapterIds: nextUnlocked,
    decisions: updatedDecisions,
  };
}

export function navigateToChapter(state: StoryState, chapterId: string): StoryState {
  if (!state.unlockedChapterIds.includes(chapterId)) {
    return state;
  }
  return {
    ...state,
    hasEnteredStory: true,
    currentChapterId: chapterId,
    completed: false,
  };
}

export function classifyArtifact(
  state: StoryState,
  artifactId: string,
  classification: ArtifactClassification,
): StoryState {
  const exists = ARTIFACTS.some((artifact) => artifact.id === artifactId);
  if (!exists) {
    return state;
  }
  return {
    ...state,
    artifactClassifications: {
      ...state.artifactClassifications,
      [artifactId]: classification,
    },
  };
}

export function getUnlockedArtifacts(state: StoryState) {
  const maxUnlockedIndex = state.unlockedChapterIds.reduce((highest, id) => {
    const ch = CHAPTERS.find((item) => item.id === id);
    return ch && ch.index > highest ? ch.index : highest;
  }, 1);

  return ARTIFACTS.filter((artifact) => artifact.unlockedInChapter <= maxUnlockedIndex);
}

export function computeNarrativeMetrics(state: StoryState): NarrativeMetrics {
  const decisionBond = state.decisions.reduce((sum, d) => sum + d.bondDelta, 0);
  const decisionClarity = state.decisions.reduce((sum, d) => sum + d.clarityDelta, 0);

  let classifiedFriendCount = 0;
  let classifiedConflictCount = 0;
  for (const value of Object.values(state.artifactClassifications)) {
    if (value === 'friendship') classifiedFriendCount += 1;
    if (value === 'conflict') classifiedConflictCount += 1;
  }

  const artifactBond = classifiedFriendCount * 8 - classifiedConflictCount * 8;
  const artifactClarity = (classifiedFriendCount + classifiedConflictCount) * 4;

  const bondScore = Math.max(-100, Math.min(100, decisionBond + artifactBond));
  const rawClarity = 12 + decisionClarity + artifactClarity;
  const clarityPercent = Math.max(0, Math.min(100, rawClarity));

  let stanceLabel = 'Caught Between Both Reels';
  let stanceDetail =
    'Your memories still split evenly between the summer you became friends and the fights COVID revived.';

  if (bondScore >= 28) {
    stanceLabel = 'Leaning Toward Friendship';
    stanceDetail =
      'The porch Sundays and Steven’s quiet loyalty outweigh the doorway argument and lockdown static.';
  } else if (bondScore <= -18) {
    stanceLabel = 'Guarded by Old Arguments';
    stanceDetail =
      'The hurt of being told to leave and the sharp COVID texts remain louder than the truce.';
  }

  const unlockedArtifactCount = getUnlockedArtifacts(state).length;

  return {
    bondScore,
    clarityPercent,
    stanceLabel,
    stanceDetail,
    unlockedArtifactCount,
    totalArtifactCount: ARTIFACTS.length,
    classifiedFriendCount,
    classifiedConflictCount,
  };
}

export function determineEnding(state: StoryState): EndingDefinition {
  const { bondScore } = computeNarrativeMetrics(state);
  let endingId: EndingId = 'two-brothers-in-static';
  if (bondScore >= 36) {
    endingId = 'porch-still-stands';
  } else if (bondScore <= -10) {
    endingId = 'unclosed-door';
  }
  return ENDINGS[endingId];
}

export function validateBedsideNote(rawText: string): { valid: boolean; error?: string; trimmed: string } {
  const trimmed = rawText.trim();
  if (trimmed.length === 0) {
    return {
      valid: false,
      error: 'Write a short recollection or question for Steven before saving.',
      trimmed,
    };
  }
  if (trimmed.length < 4) {
    return {
      valid: false,
      error: 'Add at least 4 characters so the note is clear when you read it back.',
      trimmed,
    };
  }
  if (trimmed.length > 400) {
    return {
      valid: false,
      error: 'Keep each bedside note under 400 characters.',
      trimmed,
    };
  }
  return { valid: true, trimmed };
}

export function addBedsideNote(
  state: StoryState,
  rawText: string,
  nowIso = new Date().toISOString(),
): { state: StoryState; error?: string } {
  const validation = validateBedsideNote(rawText);
  if (!validation.valid) {
    return { state, error: validation.error };
  }
  const note: BedsideNote = {
    id: `note-${Date.now()}-${state.bedsideNotes.length + 1}`,
    text: validation.trimmed,
    createdAt: nowIso,
  };
  return {
    state: {
      ...state,
      bedsideNotes: [note, ...state.bedsideNotes],
    },
  };
}

export function deleteBedsideNote(state: StoryState, noteId: string): StoryState {
  return {
    ...state,
    bedsideNotes: state.bedsideNotes.filter((note) => note.id !== noteId),
  };
}

export function serializeState(state: StoryState): string {
  return JSON.stringify(state);
}

export function deserializeState(raw: string | null, autostart = false): StoryState {
  if (!raw) {
    return createInitialState(autostart);
  }
  try {
    const parsed = JSON.parse(raw) as Partial<StoryState>;
    const validChapterIds = new Set(CHAPTERS.map((c) => c.id));
    const currentChapterId =
      typeof parsed.currentChapterId === 'string' && validChapterIds.has(parsed.currentChapterId)
        ? parsed.currentChapterId
        : CHAPTERS[0].id;

    const unlockedChapterIds = Array.isArray(parsed.unlockedChapterIds)
      ? parsed.unlockedChapterIds.filter((id): id is string => typeof id === 'string' && validChapterIds.has(id))
      : [CHAPTERS[0].id];

    if (!unlockedChapterIds.includes(CHAPTERS[0].id)) {
      unlockedChapterIds.unshift(CHAPTERS[0].id);
    }

    return {
      hasEnteredStory: autostart ? true : Boolean(parsed.hasEnteredStory),
      currentChapterId,
      unlockedChapterIds,
      completed: Boolean(parsed.completed),
      lensByChapter: parsed.lensByChapter && typeof parsed.lensByChapter === 'object' ? parsed.lensByChapter : {},
      decisions: Array.isArray(parsed.decisions) ? parsed.decisions : [],
      artifactClassifications:
        parsed.artifactClassifications && typeof parsed.artifactClassifications === 'object'
          ? parsed.artifactClassifications
          : {},
      bedsideNotes: Array.isArray(parsed.bedsideNotes) ? parsed.bedsideNotes : [],
    };
  } catch {
    return createInitialState(autostart);
  }
}
