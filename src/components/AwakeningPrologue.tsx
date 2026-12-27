import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { AWAKENING_VIDEO_SRC } from '../story/data';

interface AwakeningPrologueProps {
  hasSavedProgress: boolean;
  unlockedChaptersCount: number;
  totalChaptersCount: number;
  onStart: () => void;
  onWatchFilm: () => void;
}

export function AwakeningPrologue({
  hasSavedProgress,
  unlockedChaptersCount,
  totalChaptersCount,
  onStart,
  onWatchFilm,
}: AwakeningPrologueProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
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

  const replayVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => {});
    setIsPlaying(true);
  };

  return (
    <main className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0B0C10]">
      <video
        ref={videoRef}
        src={AWAKENING_VIDEO_SRC}
        autoPlay
        loop
        muted={isMuted}
        playsInline
        preload="auto"
        data-testid="prologue-video"
        aria-label="Cinematic awakening sequence zooming from a spiral galaxy into golden neural filaments"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-[#0B0C10]/60 to-[#0B0C10]/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0C10]/90 via-[#0B0C10]/45 to-transparent"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-8 px-6 py-6 lg:px-8">
        <span className="shrink-0 whitespace-nowrap font-serif text-xl font-semibold tracking-tight text-[#F5F2EB]">
          After the Quiet
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause awakening film' : 'Play awakening film'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-[#0B0C10]/60 text-[#ECEAE4] backdrop-blur-sm transition-colors hover:border-[#D9A441]/70 hover:text-[#E5B869]"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute awakening film' : 'Mute awakening film'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-[#0B0C10]/60 text-[#ECEAE4] backdrop-blur-sm transition-colors hover:border-[#D9A441]/70 hover:text-[#E5B869]"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={replayVideo}
            aria-label="Replay awakening film from start"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-[#0B0C10]/60 text-[#ECEAE4] backdrop-blur-sm transition-colors hover:border-[#D9A441]/70 hover:text-[#E5B869]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </header>

      <section className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-end px-6 pb-14 pt-16 lg:px-8 lg:pb-20">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#D9A441]">
            <span>An Interactive Book</span>
            <span aria-hidden="true" className="text-white/35">
              ·
            </span>
            <span className="text-[#C8CCD4]">The Author Is the Reader</span>
            <span aria-hidden="true" className="text-white/35">
              ·
            </span>
            <span className="text-[#C8CCD4]">Coma Amnesia</span>
          </div>

          <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#F7F4EC] sm:text-5xl lg:text-6xl">
            Why did Steven Bish tell me to leave—and when did we become friends?
          </h1>

          <p className="mt-6 max-w-xl text-base leading-[1.75] tracking-[0.01em] text-[#D8DAE0] sm:text-lg">
            Read the book, imagine the experience, and revise or write directly onto its pages—here, the person reading the book is its Author. Piece together why Steven Bish told you to leave on Maple Avenue, how you became real friends on his porch, and how COVID blurred friendship and fighting like children.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md bg-[#D9A441] px-6 py-3 text-sm font-semibold text-[#0B0C10] transition-colors hover:bg-[#E8B85C]"
            >
              <span>
                {hasSavedProgress
                  ? `Continue Reading (${unlockedChaptersCount}/${totalChaptersCount})`
                  : 'Open the Book'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onWatchFilm}
              className="inline-flex min-h-[48px] shrink-0 items-center whitespace-nowrap rounded-md border border-white/20 bg-[#0B0C10]/65 px-5 py-3 text-sm font-medium text-[#ECEAE4] backdrop-blur-sm transition-colors hover:border-[#D9A441]/60 hover:text-[#F5F2EB]"
            >
              Talk to Steven Bish AI
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
