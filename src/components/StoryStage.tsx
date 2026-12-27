import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, Pause, Play, RotateCcw } from 'lucide-react';
import {
  ARTIFACTS,
  AWAKENING_VIDEO_SRC,
  CHAPTERS,
  type Chapter,
  type MemoryLens,
} from '../story/data';
import {
  determineEnding,
  getChapterLens,
  type NarrativeMetrics,
  type StoryState,
} from '../story/engine';

interface StoryStageProps {
  state: StoryState;
  chapter: Chapter;
  metrics: NarrativeMetrics;
  onToggleLens: (chapterId: string, lens: MemoryLens) => void;
  onSelectChoice: (chapterId: string, choiceId: string) => void;
  onSelectChapter: (chapterId: string) => void;
  onOpenArtifact: (artifactId: string) => void;
  onInspectPhoneTrace: () => void;
  onSwitchToBook: () => void;
  onReplay: () => void;
}

export function StoryStage({
  state,
  chapter,
  metrics,
  onToggleLens,
  onSelectChoice,
  onSelectChapter,
  onOpenArtifact,
  onInspectPhoneTrace,
  onSwitchToBook,
  onReplay,
}: StoryStageProps) {
  const pulseVideoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);

  const activeLens = getChapterLens(state, chapter.id);
  const unlockedArtifact = ARTIFACTS.find((a) => a.id === chapter.unlockedArtifactId);
  const existingDecision = state.decisions.find((d) => d.chapterId === chapter.id);
  const previousDecision =
    chapter.index > 1
      ? state.decisions.find((d) => d.chapterId === CHAPTERS[chapter.index - 2].id)
      : undefined;

  useEffect(() => {
    const video = pulseVideoRef.current;
    if (!video || state.completed) return;

    const seekToCue = () => {
      try {
        video.currentTime = chapter.videoStartSec;
      } catch {
        // Ignore seek errors before metadata loads
      }
    };

    if (video.readyState >= 1) {
      seekToCue();
    } else {
      video.addEventListener('loadedmetadata', seekToCue, { once: true });
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => setVideoPlaying(false));
    }
    setVideoPlaying(true);

    return () => {
      video.removeEventListener('loadedmetadata', seekToCue);
    };
  }, [chapter.id, chapter.videoStartSec, state.completed]);

  const togglePulseVideo = () => {
    const video = pulseVideoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      video.pause();
      setVideoPlaying(false);
    }
  };

  if (state.completed) {
    const ending = determineEnding(state);
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#D9A441]">
              <span>Epilogue</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="text-[#A8ACB6]">Memory Reconstruction Complete</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="tabular-nums text-[#A8ACB6]">
                Clarity {metrics.clarityPercent}%
              </span>
            </div>

            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-[#F7F4EC] sm:text-5xl">
              {ending.title}
            </h1>
            <p className="mt-2 font-serif text-xl italic text-[#D9A441]">
              {ending.subtitle}
            </p>

            <div className="mt-8 border-t border-white/10 pt-8">
              <p className="max-w-prose text-lg leading-[1.8] text-[#F0EDE6] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#D9A441]">
                {ending.openingLine}
              </p>

              <div className="mt-6 space-y-5">
                {ending.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="max-w-prose text-base leading-[1.8] tracking-[0.01em] text-[#CFD2DA]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <figure className="my-10 border-y border-white/12 py-7">
                <blockquote className="max-w-prose font-serif text-2xl italic leading-relaxed text-[#F5F2EB]">
                  {ending.stevenFinalLine}
                </blockquote>
                <figcaption className="mt-3 font-mono text-xs text-[#9EA2AD]">
                  Steven · Mercy General, Ward 4B
                </figcaption>
              </figure>
            </div>

            <section aria-labelledby="decisions-recap-heading" className="mt-10">
              <h2
                id="decisions-recap-heading"
                className="font-serif text-2xl font-semibold text-[#F5F2EB]"
              >
                How You Rebuilt the Timeline
              </h2>
              <ol className="mt-5 divide-y divide-white/10 border-y border-white/10">
                {state.decisions.map((record, index) => (
                  <li key={record.chapterId} className="py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono text-xs text-[#9EA2AD] tabular-nums">
                        0{index + 1} · {record.chapterTitle}
                      </span>
                      <span className="font-mono text-xs text-[#D9A441]">
                        {record.bondDelta >= 0 ? 'Toward Friendship' : 'Guarded Memory'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-[#ECEAE4]">
                      {record.choiceLabel}
                    </p>
                    <p className="mt-1 text-sm text-[#A5A9B3]">{record.consequenceEcho}</p>
                  </li>
                ))}
              </ol>
            </section>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#D9A441] px-5 py-2.5 text-sm font-semibold text-[#0B0C10] transition-colors hover:bg-[#E8B85C]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectChapter(CHAPTERS[0].id)}
                className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md border border-white/15 px-5 py-2.5 text-sm font-medium text-[#ECEAE4] transition-colors hover:border-[#D9A441]/60 hover:bg-white/[0.04]"
              >
                Revisit Chapter 1
              </button>
            </div>
          </article>

          <aside className="lg:col-span-4">
            <div className="rounded-xl border border-white/10 bg-[#13151B] p-6">
              <h2 className="font-serif text-xl font-semibold text-[#F5F2EB]">
                Final Memory Alignment
              </h2>
              <dl className="mt-5 divide-y divide-white/10 text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#9EA2AD]">Memory Clarity</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#F5F2EB]">
                    {metrics.clarityPercent}%
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#9EA2AD]">Remembered Stance</dt>
                  <dd className="font-medium text-[#D9A441]">{metrics.stanceLabel}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#9EA2AD]">Tagged as Friendship</dt>
                  <dd className="font-mono tabular-nums text-[#ECEAE4]">
                    {metrics.classifiedFriendCount}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#9EA2AD]">Tagged as Conflict</dt>
                  <dd className="font-mono tabular-nums text-[#ECEAE4]">
                    {metrics.classifiedConflictCount}
                  </dd>
                </div>
              </dl>
              <p className="mt-5 text-sm leading-relaxed text-[#A8ACB6]">
                {metrics.stanceDetail}
              </p>
            </div>
          </aside>
        </div>
      </main>
    );
  }

  const activeVersion =
    activeLens === 'friends'
      ? chapter.dualMemory.friendsVersion
      : chapter.dualMemory.rivalsVersion;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Reading format"
          className="inline-flex items-center rounded-lg border border-white/10 bg-[#13151B] p-1"
        >
          <button
            type="button"
            aria-pressed={false}
            onClick={onSwitchToBook}
            className="min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium text-[#A8ACB6] transition-colors hover:text-[#F5F2EB]"
          >
            Book Edition
          </button>
          <button
            type="button"
            aria-pressed={true}
            className="min-h-[36px] shrink-0 whitespace-nowrap rounded-md bg-[#D9A441] px-3 py-1.5 text-xs font-semibold text-[#0B0C10]"
          >
            Interactive Remix
          </button>
        </div>

        <span className="font-mono text-xs text-[#9EA2AD]">
          Interactive Branching Mode · Choices shape the epilogue
        </span>
      </div>

      <div className="mb-8 h-[2px] w-full overflow-hidden bg-white/10">
        <div
          className="h-full bg-[#D9A441] transition-transform duration-300 origin-left"
          style={{ transform: `scaleX(${chapter.index / CHAPTERS.length})` }}
        />
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <article className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#A5A9B3]">
            <span className="tabular-nums text-[#D9A441]">
              Chapter 0{chapter.index} of 0{CHAPTERS.length}
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{chapter.eraLabel}</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{chapter.yearLabel}</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{chapter.location}</span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#F7F4EC] sm:text-4xl lg:text-5xl">
            {chapter.title}
          </h1>
          <p className="mt-2 text-base text-[#A8ACB6]">{chapter.subtitle}</p>

          <figure className="mt-7 overflow-hidden rounded-xl border border-white/10 bg-[#12141A]">
            <div className="relative aspect-[21/9] w-full overflow-hidden bg-[#090A0F]">
              <video
                ref={pulseVideoRef}
                src={AWAKENING_VIDEO_SRC}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                aria-label={chapter.videoCaption}
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C10]/85 via-transparent to-transparent"
              />
              <button
                type="button"
                onClick={togglePulseVideo}
                aria-label={videoPlaying ? 'Pause chapter visual' : 'Play chapter visual'}
                className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/20 bg-[#0B0C10]/75 text-[#F5F2EB] backdrop-blur-sm transition-colors hover:border-[#D9A441]/70"
              >
                {videoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
            </div>
            <figcaption className="px-4 py-2.5 font-serif text-xs italic text-[#9EA2AD]">
              {chapter.videoCaption}
            </figcaption>
          </figure>

          {previousDecision && (
            <div className="mt-7 rounded-lg border border-white/10 bg-[#13151B] px-5 py-4">
              <p className="font-mono text-xs text-[#D9A441]">Echo from previous memory</p>
              <p className="mt-1 text-sm leading-relaxed text-[#D8DAE0]">
                {previousDecision.consequenceEcho}
              </p>
            </div>
          )}

          <div className="mt-8 space-y-5">
            <p className="max-w-prose text-base leading-[1.8] tracking-[0.01em] text-[#ECEAE4] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#D9A441] sm:text-[17px]">
              {chapter.openingParagraph}
            </p>
            {chapter.bodyParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="max-w-prose text-base leading-[1.8] tracking-[0.01em] text-[#CFD2DA] sm:text-[17px]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <section
            aria-labelledby="dual-lens-heading"
            className="mt-10 rounded-xl border border-white/12 bg-[#13151B] p-6 sm:p-7"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2
                  id="dual-lens-heading"
                  className="font-serif text-xl font-semibold text-[#F5F2EB]"
                >
                  Fractured Recall
                </h2>
                <p className="mt-1 text-sm text-[#A5A9B3]">{chapter.dualMemory.prompt}</p>
              </div>

              <div
                role="group"
                aria-label="Switch memory lens"
                className="inline-flex shrink-0 items-center rounded-lg border border-white/10 bg-[#0B0C10] p-1"
              >
                <button
                  type="button"
                  aria-pressed={activeLens === 'friends'}
                  onClick={() => onToggleLens(chapter.id, 'friends')}
                  className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeLens === 'friends'
                      ? 'bg-[#D9A441] text-[#0B0C10]'
                      : 'text-[#A8ACB6] hover:text-[#F5F2EB]'
                  }`}
                >
                  Recall as Friends
                </button>
                <button
                  type="button"
                  aria-pressed={activeLens === 'rivals'}
                  onClick={() => onToggleLens(chapter.id, 'rivals')}
                  className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeLens === 'rivals'
                      ? 'bg-[#C2706B] text-[#0B0C10]'
                      : 'text-[#A8ACB6] hover:text-[#F5F2EB]'
                  }`}
                >
                  Recall as Rivals
                </button>
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <p
                className={`font-mono text-xs ${
                  activeLens === 'friends' ? 'text-[#D9A441]' : 'text-[#D98E89]'
                }`}
              >
                {activeVersion.heading}
              </p>
              <blockquote className="mt-2 font-serif text-2xl italic leading-snug text-[#F7F4EC]">
                {activeVersion.quote}
              </blockquote>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#C4C7D0]">
                {activeVersion.reflection}
              </p>
            </div>
          </section>

          {unlockedArtifact && (
            <div className="mt-6 flex flex-col items-start justify-between gap-4 border-y border-white/10 py-5 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-xs text-[#9EA2AD]">
                  Memory Artifact Recovered · {unlockedArtifact.dateLabel}
                </p>
                <p className="mt-1 font-serif text-lg font-semibold text-[#F5F2EB]">
                  {unlockedArtifact.title}
                </p>
                <p className="mt-0.5 text-sm text-[#A8ACB6]">{unlockedArtifact.shortCue}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenArtifact(unlockedArtifact.id)}
                className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-white/15 px-4 py-2 text-xs font-medium text-[#ECEAE4] transition-colors hover:border-[#D9A441]/60 hover:text-[#E5B869]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Inspect on Memory Board</span>
              </button>
            </div>
          )}

          <section aria-labelledby="chapter-choices-heading" className="mt-10">
            <h2
              id="chapter-choices-heading"
              className="font-serif text-2xl font-semibold text-[#F5F2EB]"
            >
              What do you hold onto next?
            </h2>
            <div className="mt-4 space-y-3">
              {chapter.choices.map((choice) => {
                const isSelected = existingDecision?.choiceId === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => onSelectChoice(chapter.id, choice.id)}
                    className={`group flex w-full items-start justify-between gap-4 rounded-xl border p-5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#D9A441]/70 bg-[#D9A441]/10'
                        : 'border-white/12 bg-[#13151B] hover:border-[#D9A441]/55 hover:bg-[#181B23]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-medium text-[#F5F2EB] group-hover:text-[#E5B869]">
                          {choice.label}
                        </span>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-[#D9A441]">
                            <Check className="h-3.5 w-3.5" />
                            Chosen
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#A5A9B3]">
                        {choice.summary}
                      </p>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#9EA2AD] transition-transform group-hover:translate-x-0.5 group-hover:text-[#D9A441]" />
                  </button>
                );
              })}
            </div>
          </section>
        </article>

        <aside className="space-y-8 lg:col-span-4">
          <div className="rounded-xl border border-white/10 bg-[#13151B] p-6">
            <h2 className="font-serif text-xl font-semibold text-[#F5F2EB]">
              Memory State
            </h2>

            <dl className="mt-4 divide-y divide-white/10 text-sm">
              <div className="py-3">
                <div className="flex items-center justify-between">
                  <dt className="text-[#9EA2AD]">Memory Clarity</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#F5F2EB]">
                    {metrics.clarityPercent}%
                  </dd>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-[#D9A441] transition-transform duration-300 origin-left"
                    style={{ transform: `scaleX(${metrics.clarityPercent / 100})` }}
                  />
                </div>
              </div>

              <div className="py-3">
                <dt className="text-[#9EA2AD]">Current Pull</dt>
                <dd className="mt-1 font-medium text-[#E5B869]">{metrics.stanceLabel}</dd>
                <p className="mt-1 text-xs leading-relaxed text-[#A5A9B3]">
                  {metrics.stanceDetail}
                </p>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="text-[#9EA2AD]">Recovered Artifacts</dt>
                <dd className="font-mono tabular-nums text-[#ECEAE4]">
                  {metrics.unlockedArtifactCount} / {metrics.totalArtifactCount}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-white/10 pt-6">
            <p className="font-mono text-xs text-[#D9A441]">{chapter.marginNoteTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#B4B8C2]">
              {chapter.marginNoteBody}
            </p>
            <p className="mt-4 font-serif text-lg italic leading-relaxed text-[#ECEAE4]">
              {chapter.stevenQuote}
            </p>
            <p className="mt-1 font-mono text-xs text-[#8D919C]">— Steven</p>
          </div>

          <div className="border-t border-white/10 pt-6">
            <p className="font-mono text-xs text-[#9EA2AD]">Bedside Phone Transfer</p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#C4C7D0]">
              Wondering how the galaxy reel and mixed-up texts are already on his phone right now?
            </p>
            <button
              type="button"
              onClick={onInspectPhoneTrace}
              className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-md border border-white/15 px-3.5 py-2 text-xs font-medium text-[#ECEAE4] transition-colors hover:border-[#D9A441]/60 hover:text-[#E5B869]"
            >
              <span>Trace How It Got on His Phone</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <nav aria-label="Chapters" className="border-t border-white/10 pt-6">
            <h2 className="font-serif text-lg font-semibold text-[#F5F2EB]">
              Chapter Sequence
            </h2>
            <ol className="mt-3 space-y-1">
              {CHAPTERS.map((item) => {
                const isUnlocked = state.unlockedChapterIds.includes(item.id);
                const isCurrent = item.id === chapter.id;
                const isDone = state.decisions.some((d) => d.chapterId === item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => onSelectChapter(item.id)}
                      className={`flex min-h-[40px] w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                        isCurrent
                          ? 'bg-[#D9A441]/15 font-medium text-[#F5F2EB]'
                          : isUnlocked
                            ? 'text-[#B8BCC6] hover:bg-white/[0.04] hover:text-[#F5F2EB]'
                            : 'cursor-not-allowed text-[#5F636E]'
                      }`}
                    >
                      <span className="truncate">
                        <span className="mr-2 font-mono text-xs tabular-nums">
                          0{item.index}
                        </span>
                        {item.title}
                      </span>
                      <span className="ml-2 shrink-0 font-mono text-[11px] text-[#9EA2AD]">
                        {isDone ? 'Done' : isUnlocked ? 'Open' : 'Locked'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </aside>
      </div>
    </main>
  );
}
