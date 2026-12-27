import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  AWAKENING_VIDEO_SRC,
  FILM_MARKERS,
  PHONE_TRACE_STEPS,
} from '../story/data';

export function AwakeningFilm() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [activeMarkerId, setActiveMarkerId] = useState(FILM_MARKERS[0].id);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const t = video.currentTime;
      setCurrentTime(t);
      const matching = [...FILM_MARKERS]
        .reverse()
        .find((marker) => t >= marker.timeSec);
      if (matching) {
        setActiveMarkerId(matching.id);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => setIsPlaying(false));
    }

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const jumpToMarker = (timeSec: number, markerId: string) => {
    const video = videoRef.current;
    setActiveMarkerId(markerId);
    if (!video) return;
    video.currentTime = timeSec;
    video.play().catch(() => {});
    setIsPlaying(true);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="border-b border-white/10 pb-8">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9EA2AD]">
          <span className="text-[#D9A441]">Awakening Film &amp; Phone Trace</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>Recovered Device File</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span className="tabular-nums">00:0{Math.min(8, Math.floor(currentTime))} / 00:08</span>
        </div>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-[#F7F4EC] sm:text-4xl">
          The Reel on His Phone—and How It Got There
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A8ACB6]">
          Scrub through the galaxy-to-synapse film waiting on his lock screen, then inspect the four-step recovery trace showing how Steven&apos;s overnight Python backup script dropped the clip and scrambled 2018–2021 memories onto the phone before he woke up.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-white/12 bg-[#090A0F]">
            <div className="relative aspect-video w-full">
              <video
                ref={videoRef}
                src={AWAKENING_VIDEO_SRC}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                preload="auto"
                data-testid="screening-video"
                aria-label="Full screening of the awakening sequence"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#13151B] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-white/15 bg-[#0B0C10] px-3.5 py-2 text-xs font-medium text-[#ECEAE4] transition-colors hover:border-[#D9A441]/60"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-white/15 bg-[#0B0C10] px-3.5 py-2 text-xs font-medium text-[#ECEAE4] transition-colors hover:border-[#D9A441]/60"
                >
                  {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  <span>{isMuted ? 'Unmute' : 'Mute'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => jumpToMarker(0, FILM_MARKERS[0].id)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-white/15 bg-[#0B0C10] px-3.5 py-2 text-xs font-medium text-[#ECEAE4] transition-colors hover:border-[#D9A441]/60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restart</span>
                </button>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#9EA2AD]">
                Synced File · 04:17 AM Transfer
              </span>
            </div>
          </div>
        </section>

        <aside aria-label="Film cue points" className="flex flex-col lg:col-span-4">
          <h2 className="font-serif text-xl font-semibold text-[#F5F2EB]">
            Jump to Memory Cue
          </h2>
          <div className="mt-3 flex flex-1 flex-col justify-between gap-2.5">
            {FILM_MARKERS.map((marker) => {
              const isActive = activeMarkerId === marker.id;
              return (
                <button
                  key={marker.id}
                  type="button"
                  onClick={() => jumpToMarker(marker.timeSec, marker.id)}
                  aria-pressed={isActive}
                  className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                    isActive
                      ? 'border-[#D9A441]/75 bg-[#181B24]'
                      : 'border-white/10 bg-[#13151B] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs tabular-nums text-[#D9A441]">
                      {marker.timestampLabel}
                    </span>
                    <span className="font-mono text-[11px] text-[#8D919C]">
                      {isActive ? 'Playing' : 'Seek'}
                    </span>
                  </div>
                  <p className="mt-1 font-serif text-base font-semibold leading-snug text-[#F5F2EB]">
                    {marker.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A8ACB6]">
                    {marker.description}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      <section
        id="phone-trace"
        aria-labelledby="phone-trace-heading"
        className="mt-14 border-t border-white/10 pt-10"
      >
        <div className="max-w-2xl">
          <p className="font-mono text-xs text-[#D9A441]">
            Device Recovery Trace · How It Got in His Phone Right Now
          </p>
          <h2
            id="phone-trace-heading"
            className="mt-2 font-serif text-3xl font-semibold text-[#F7F4EC]"
          >
            Overnight Sync From Steven&apos;s Python Backup Script
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#A8ACB6]">
            He wakes up wondering how the clip and mixed-up messages are already sitting on his bedside phone. Tracing the transfer shows Steven trying to restore proof of their friendship before he woke up—and how missing COVID-era dates shuffled the timeline.
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {PHONE_TRACE_STEPS.map((step) => (
            <li
              key={step.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#13151B] p-6"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9EA2AD]">
                  <span className="tabular-nums text-[#D9A441]">{step.stepNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{step.timeLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{step.sourceLabel}</span>
                </div>
                <h3 className="mt-3 font-serif text-xl font-semibold text-[#F5F2EB]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#C4C7D0]">
                  {step.detail}
                </p>
              </div>
              {step.snippet && (
                <pre className="mt-4 overflow-x-auto rounded-lg border border-white/10 bg-[#0B0C10] p-3.5 font-mono text-xs leading-relaxed text-[#E5B869]">
                  <code>{step.snippet}</code>
                </pre>
              )}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
