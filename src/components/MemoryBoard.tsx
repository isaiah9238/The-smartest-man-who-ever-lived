import { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import {
  ARTIFACTS,
  type ArtifactClassification,
  type EraId,
  type MemoryArtifact,
} from '../story/data';
import {
  getUnlockedArtifacts,
  type NarrativeMetrics,
  type StoryState,
} from '../story/engine';

interface MemoryBoardProps {
  state: StoryState;
  metrics: NarrativeMetrics;
  initialSelectedArtifactId: string | null;
  onClassifyArtifact: (
    artifactId: string,
    classification: ArtifactClassification,
  ) => void;
  onReturnToStory: () => void;
}

type EraFilter = 'all' | EraId;

const ERA_FILTERS: { id: EraFilter; label: string }[] = [
  { id: 'all', label: 'All Eras' },
  { id: 'fallout', label: 'The Fallout' },
  { id: 'friendship', label: 'Becoming Friends' },
  { id: 'covid', label: 'The COVID Fog' },
];

export function MemoryBoard({
  state,
  metrics,
  initialSelectedArtifactId,
  onClassifyArtifact,
  onReturnToStory,
}: MemoryBoardProps) {
  const [eraFilter, setEraFilter] = useState<EraFilter>('all');
  const unlockedArtifacts = useMemo(() => getUnlockedArtifacts(state), [state]);
  const unlockedIds = useMemo(
    () => new Set(unlockedArtifacts.map((a) => a.id)),
    [unlockedArtifacts],
  );

  const defaultSelected =
    (initialSelectedArtifactId && unlockedIds.has(initialSelectedArtifactId)
      ? initialSelectedArtifactId
      : unlockedArtifacts[0]?.id) ?? null;

  const [selectedArtifactId, setSelectedArtifactId] = useState<string | null>(
    defaultSelected,
  );

  const visibleArtifacts = useMemo(() => {
    if (eraFilter === 'all') return ARTIFACTS;
    return ARTIFACTS.filter((artifact) => artifact.era === eraFilter);
  }, [eraFilter]);

  const activeArtifact: MemoryArtifact | undefined = useMemo(() => {
    if (selectedArtifactId && unlockedIds.has(selectedArtifactId)) {
      return ARTIFACTS.find((a) => a.id === selectedArtifactId);
    }
    return unlockedArtifacts[0];
  }, [selectedArtifactId, unlockedIds, unlockedArtifacts]);

  const activeClassification: ArtifactClassification = activeArtifact
    ? state.artifactClassifications[activeArtifact.id] ?? 'unassigned'
    : 'unassigned';

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9EA2AD]">
            <span className="text-[#D9A441]">Memory Board</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span className="tabular-nums">
              {metrics.unlockedArtifactCount} of {metrics.totalArtifactCount} Recovered
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{metrics.stanceLabel}</span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-[#F7F4EC] sm:text-4xl">
            Artifacts Across Three Eras
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A8ACB6]">
            Each object recovered from your coma fog can be weighed either as proof you and Steven became real friends or as a reminder of why he told you to leave. Your tags directly shift how the final hospital scene resolves.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter artifacts by era"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#13151B] p-1"
        >
          {ERA_FILTERS.map((filter) => {
            const active = eraFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={active}
                onClick={() => setEraFilter(filter.id)}
                className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#D9A441] text-[#0B0C10]'
                    : 'text-[#A8ACB6] hover:text-[#F5F2EB]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section aria-label="Artifact list" className="lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {visibleArtifacts.map((artifact) => {
              const isUnlocked = unlockedIds.has(artifact.id);
              const isSelected = activeArtifact?.id === artifact.id;
              const tag = state.artifactClassifications[artifact.id] ?? 'unassigned';

              if (!isUnlocked) {
                return (
                  <div
                    key={artifact.id}
                    className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#101218] p-5 text-[#6F7480]"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span>{artifact.eraLabel}</span>
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                      <h2 className="mt-3 font-serif text-xl font-medium text-[#8C909C]">
                        Locked Memory
                      </h2>
                      <p className="mt-2 text-xs leading-relaxed">
                        Unlocks in Chapter 0{artifact.unlockedInChapter}. Continue the story to recover this piece.
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={artifact.id}
                  type="button"
                  onClick={() => setSelectedArtifactId(artifact.id)}
                  aria-pressed={isSelected}
                  className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#D9A441]/75 bg-[#181B24]'
                      : 'border-white/10 bg-[#13151B] hover:border-white/25 hover:bg-[#161922]'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs text-[#9EA2AD]">
                      <span className="text-[#D9A441]">{artifact.eraLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{artifact.dateLabel}</span>
                    </div>
                    <h2 className="mt-2.5 font-serif text-xl font-semibold text-[#F5F2EB]">
                      {artifact.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#B4B8C2]">
                      {artifact.shortCue}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-3 font-mono text-xs">
                    {tag === 'friendship' && (
                      <span className="text-[#D9A441]">Tagged: Proof We Were Friends</span>
                    )}
                    {tag === 'conflict' && (
                      <span className="text-[#D98E89]">Tagged: Reason He Told Me to Leave</span>
                    )}
                    {tag === 'unassigned' && (
                      <span className="text-[#8D919C]">Unclassified — click to weigh</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <aside aria-label="Artifact inspection dossier" className="lg:col-span-5">
          {activeArtifact ? (
            <div className="rounded-xl border border-white/12 bg-[#13151B] p-6 sm:p-7">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9EA2AD]">
                <span className="text-[#D9A441]">{activeArtifact.objectType}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArtifact.dateLabel}</span>
              </div>

              <h2 className="mt-3 font-serif text-3xl font-semibold text-[#F7F4EC]">
                {activeArtifact.title}
              </h2>
              <p className="mt-4 text-sm leading-[1.75] text-[#D2D5DD]">
                {activeArtifact.description}
              </p>

              <div className="mt-6 space-y-4 border-y border-white/10 py-5">
                <div>
                  <p className="font-mono text-xs text-[#D9A441]">
                    If read as friendship
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#CFD2DA]">
                    {activeArtifact.friendsReading}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xs text-[#D98E89]">
                    If read as old conflict
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#CFD2DA]">
                    {activeArtifact.conflictReading}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-xs font-medium text-[#A8ACB6]">
                  How does this memory weigh on you?
                </p>
                <div className="mt-3 flex flex-col gap-2.5">
                  <button
                    type="button"
                    aria-pressed={activeClassification === 'friendship'}
                    onClick={() =>
                      onClassifyArtifact(activeArtifact.id, 'friendship')
                    }
                    className={`min-h-[44px] rounded-md border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                      activeClassification === 'friendship'
                        ? 'border-[#D9A441] bg-[#D9A441] text-[#0B0C10]'
                        : 'border-white/15 bg-[#0B0C10]/60 text-[#ECEAE4] hover:border-[#D9A441]/60'
                    }`}
                  >
                    Mark as Proof We Were Friends
                  </button>
                  <button
                    type="button"
                    aria-pressed={activeClassification === 'conflict'}
                    onClick={() =>
                      onClassifyArtifact(activeArtifact.id, 'conflict')
                    }
                    className={`min-h-[44px] rounded-md border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                      activeClassification === 'conflict'
                        ? 'border-[#C2706B] bg-[#C2706B] text-[#0B0C10]'
                        : 'border-white/15 bg-[#0B0C10]/60 text-[#ECEAE4] hover:border-[#C2706B]/60'
                    }`}
                  >
                    Mark as Reason He Told Me to Leave
                  </button>
                  {activeClassification !== 'unassigned' && (
                    <button
                      type="button"
                      onClick={() =>
                        onClassifyArtifact(activeArtifact.id, 'unassigned')
                      }
                      className="min-h-[40px] rounded-md px-3 py-2 text-xs text-[#9EA2AD] transition-colors hover:text-[#F5F2EB]"
                    >
                      Clear Tag
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-[#13151B] p-6">
              <p className="text-sm text-[#A8ACB6]">
                Read Chapter 1 to recover your first memory artifact.
              </p>
              <button
                type="button"
                onClick={onReturnToStory}
                className="mt-4 rounded-md bg-[#D9A441] px-4 py-2 text-sm font-semibold text-[#0B0C10]"
              >
                Return to Story
              </button>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
