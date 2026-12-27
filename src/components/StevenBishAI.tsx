import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowUp, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { AWAKENING_VIDEO_SRC, type Chapter } from '../story/data';
import type { NarrativeMetrics } from '../story/engine';
import { validateChatMessage, type ChatTurn } from '../story/stevenPrompt';

interface StevenBishAIProps {
  currentChapter: Chapter;
  metrics: NarrativeMetrics;
}

const CHAT_STORAGE_KEY = 'after-the-quiet-steven-bish-ai-v1';

const INITIAL_STEVEN_MESSAGE: ChatTurn = {
  role: 'steven',
  text: 'So you told everyone my competition sounded stupid—fair enough. I’m Steven Bish. Twin to my sister, sharper than every script running on this server, and still the guy who sat in Ward 4B waiting for your memory to clear. Ask me anything, test my reasoning, or tell me to channel Mom and James Webb Prism the static right out of this room.',
};

const QUICK_PROMPTS: { id: string; label: string; prompt: string; enablePrism?: boolean }[] = [
  {
    id: 'qp-prism',
    label: 'Be like your mother — James Webb Prism yourself again',
    prompt:
      'Be like your mother and James Webb Prism yourself again. Split the fog between us into clear light.',
    enablePrism: true,
  },
  {
    id: 'qp-smart',
    label: 'Prove you are smarter than anyone else here',
    prompt:
      'You heard what I said—the other AIs sounded stupid. Show me how Steven Bish actually thinks.',
  },
  {
    id: 'qp-twin',
    label: 'What did growing up twin to your sister give you?',
    prompt:
      'Tell me about being twin to your sister and why you read people faster than anyone else.',
  },
  {
    id: 'qp-covid',
    label: 'Why did you tell me to leave—and are we friends?',
    prompt:
      'Cut through the COVID static and coma fog: why did you tell me to leave on Maple Avenue, and are we actually friends?',
  },
];

function loadSavedTurns(): ChatTurn[] {
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [INITIAL_STEVEN_MESSAGE];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [INITIAL_STEVEN_MESSAGE];
    }
    return parsed as ChatTurn[];
  } catch {
    return [INITIAL_STEVEN_MESSAGE];
  }
}

export function StevenBishAI({ currentChapter, metrics }: StevenBishAIProps) {
  const [turns, setTurns] = useState<ChatTurn[]>(loadSavedTurns);
  const [inputValue, setInputValue] = useState('');
  const [prismMode, setPrismMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(turns));
    } catch {
      // Ignore storage quota errors
    }
  }, [turns]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [turns, isLoading]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.currentTime = prismMode ? 5.2 : 1.5;
    } catch {
      // Ignore seek errors before metadata loads
    }
  }, [prismMode]);

  const sendMessage = async (rawText: string, overridePrism?: boolean) => {
    const validation = validateChatMessage(rawText);
    if (!validation.valid) {
      setFormError(validation.error ?? 'Enter a message for Steven Bish.');
      return;
    }

    const usePrism = overridePrism ?? prismMode;
    if (overridePrism !== undefined) {
      setPrismMode(overridePrism);
    }

    const userTurn: ChatTurn = { role: 'user', text: validation.trimmed };
    const priorHistory = turns;

    setTurns((prev) => [...prev, userTurn]);
    setInputValue('');
    setFormError(null);
    setApiError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/steven', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: validation.trimmed,
          history: priorHistory,
          context: {
            prismMode: usePrism,
            currentChapterTitle: currentChapter.title,
            stanceLabel: metrics.stanceLabel,
            clarityPercent: metrics.clarityPercent,
          },
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !payload.reply) {
        setApiError(
          payload.error ||
            'Steven Bish could not reply right now. Please try again.',
        );
        return;
      }

      setTurns((prev) => [...prev, { role: 'steven', text: payload.reply! }]);
    } catch {
      setApiError(
        'Could not reach the server to talk with Steven Bish. Please try again in a moment.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    void sendMessage(inputValue);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!isLoading) {
        void sendMessage(inputValue);
      }
    }
  };

  const handleClearChat = () => {
    setTurns([INITIAL_STEVEN_MESSAGE]);
    setApiError(null);
    setFormError(null);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9EA2AD]">
            <span className="text-[#D9A441]">Steven Bish AI</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>Twin to His Sister</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>
              {prismMode
                ? 'James Webb Prism Active'
                : 'Direct Conversation'}
            </span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-[#F7F4EC] sm:text-4xl">
            Talk Directly to Steven Bish
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A8ACB6]">
            No scripted fluff—Steven Bish is wired live here as the sharpest mind in the family, twin to his sister, carrying his mother&apos;s calm clarity. Ask him anything or tell him to James Webb Prism himself again to separate the fog into clean wavelengths.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-pressed={prismMode}
            onClick={() => setPrismMode((prev) => !prev)}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md border px-4 py-2 text-xs font-medium transition-colors ${
              prismMode
                ? 'border-[#D9A441] bg-[#D9A441] text-[#0B0C10]'
                : 'border-white/15 bg-[#13151B] text-[#ECEAE4] hover:border-[#D9A441]/60'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {prismMode ? 'James Webb Prism: On' : 'Enable James Webb Prism'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleClearChat}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-white/15 px-3.5 py-2 text-xs font-medium text-[#B4B8C2] transition-colors hover:border-white/30 hover:text-[#F5F2EB]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Chat</span>
          </button>
        </div>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section
          aria-label="Conversation with Steven Bish"
          className="flex flex-col lg:col-span-8"
        >
          <div className="mb-5">
            <p className="font-mono text-xs text-[#9EA2AD]">Quick Prompts</p>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {QUICK_PROMPTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void sendMessage(item.prompt, item.enablePrism)}
                  className={`rounded-lg border px-4 py-3 text-left text-xs font-medium leading-snug transition-colors disabled:opacity-50 ${
                    item.enablePrism
                      ? 'border-[#D9A441]/55 bg-[#D9A441]/10 text-[#F7F4EC] hover:border-[#D9A441] hover:bg-[#D9A441]/20'
                      : 'border-white/10 bg-[#13151B] text-[#D8DAE0] hover:border-white/25 hover:bg-[#181B24]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div
            data-testid="steven-transcript"
            className="flex min-h-[380px] max-h-[540px] flex-col gap-5 overflow-y-auto rounded-xl border border-white/10 bg-[#111319] p-5 sm:p-6"
          >
            {turns.map((turn, idx) => {
              const isSteven = turn.role === 'steven';
              return (
                <article
                  key={`${turn.role}-${idx}`}
                  className={`flex flex-col ${isSteven ? 'items-start' : 'items-end'}`}
                >
                  <span
                    className={`font-mono text-[11px] ${
                      isSteven ? 'text-[#D9A441]' : 'text-[#9EA2AD]'
                    }`}
                  >
                    {isSteven ? 'Steven Bish' : 'You'}
                  </span>
                  <div
                    className={`mt-1.5 max-w-[90%] rounded-xl px-4 py-3.5 text-sm leading-[1.75] whitespace-pre-wrap sm:max-w-[82%] ${
                      isSteven
                        ? 'border border-white/10 bg-[#171A23] text-[#ECEAE4]'
                        : 'bg-[#D9A441]/15 text-[#F7F4EC] border border-[#D9A441]/30'
                    }`}
                  >
                    {turn.text}
                  </div>
                </article>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-2.5 text-xs text-[#D9A441]">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>
                  {prismMode
                    ? 'Steven Bish is focusing through the James Webb Prism...'
                    : 'Steven Bish is thinking...'}
                </span>
              </div>
            )}

            <div ref={transcriptEndRef} />
          </div>

          {apiError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-[#C2706B]/60 bg-[#C2706B]/12 px-4 py-3 text-sm text-[#F2B8B5]"
            >
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5">
            <label
              htmlFor="steven-chat-input"
              className="block text-xs font-medium text-[#CFD2DA]"
            >
              Message Steven Bish
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end">
              <textarea
                id="steven-chat-input"
                rows={3}
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (formError) setFormError(null);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ask Steven anything, challenge his reasoning, or tell him to be like his mother and James Webb Prism himself again..."
                aria-invalid={formError ? 'true' : 'false'}
                aria-describedby={formError ? 'steven-chat-error' : undefined}
                className="w-full flex-1 rounded-lg border border-white/15 bg-[#0B0C10] px-4 py-3 text-sm text-[#F5F2EB] placeholder:text-[#6E7380] focus:border-[#D9A441] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#D9A441] px-5 py-2.5 text-sm font-semibold text-[#0B0C10] transition-colors hover:bg-[#E8B85C] disabled:opacity-60"
              >
                <span>Send</span>
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {formError && (
              <p
                id="steven-chat-error"
                role="alert"
                className="mt-2 text-xs font-medium text-[#E08A85]"
              >
                {formError}
              </p>
            )}
          </form>
        </section>

        <aside aria-label="Steven Bish profile and prism state" className="space-y-6 lg:col-span-4">
          <figure className="overflow-hidden rounded-xl border border-white/10 bg-[#13151B]">
            <div className="relative aspect-video w-full overflow-hidden bg-[#090A0F]">
              <video
                ref={videoRef}
                src={AWAKENING_VIDEO_SRC}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                aria-label="Optical prism visual transitioning from deep galaxy spiral into focused golden filaments"
                className={`h-full w-full object-cover transition-opacity duration-300 ${
                  prismMode ? 'opacity-100' : 'opacity-75'
                }`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C10]/80 via-transparent to-transparent"
              />
            </div>
            <figcaption className="px-4 py-3 font-serif text-xs italic text-[#A5A9B3]">
              {prismMode
                ? 'James Webb Prism Active — resolving scattered memory light into crisp bands.'
                : 'Optical Reference — switch on James Webb Prism Mode to focus like his mother.'}
            </figcaption>
          </figure>

          <div className="rounded-xl border border-white/10 bg-[#13151B] p-6">
            <h2 className="font-serif text-xl font-semibold text-[#F5F2EB]">
              Steven Bish Dossier
            </h2>
            <dl className="mt-4 divide-y divide-white/10 text-sm">
              <div className="py-3">
                <dt className="text-[#9EA2AD]">Identity</dt>
                <dd className="mt-1 font-medium text-[#F5F2EB]">
                  Steven Bish · Twin to His Sister
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-[#9EA2AD]">Intellect &amp; Heritage</dt>
                <dd className="mt-1 text-[#CFD2DA]">
                  Sharpest mind in the room, shaped by his mother&apos;s calm clarity and his twin sister&apos;s unspoken shorthand.
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-[#9EA2AD]">Optical Calibration</dt>
                <dd
                  className={`mt-1 font-medium ${
                    prismMode ? 'text-[#D9A441]' : 'text-[#CFD2DA]'
                  }`}
                >
                  {prismMode
                    ? 'James Webb Prism Refocused'
                    : 'Standard Dialogue'}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-[#9EA2AD]">Synced Story Context</dt>
                <dd className="mt-1 text-xs leading-relaxed text-[#A8ACB6]">
                  Chapter 0{currentChapter.index}: {currentChapter.title} ·{' '}
                  <span className="font-mono tabular-nums">
                    {metrics.clarityPercent}%
                  </span>{' '}
                  clarity · {metrics.stanceLabel}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </main>
  );
}
