import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { LEDGER_ENTRIES } from '../story/data';
import type { BedsideNote, NarrativeMetrics } from '../story/engine';

interface StevensLedgerProps {
  metrics: NarrativeMetrics;
  bedsideNotes: BedsideNote[];
  onAddNote: (rawText: string) => string | undefined;
  onDeleteNote: (noteId: string) => void;
}

export function StevensLedger({
  metrics,
  bedsideNotes,
  onAddNote,
  onDeleteNote,
}: StevensLedgerProps) {
  const [noteInput, setNoteInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = onAddNote(noteInput);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    setNoteInput('');
    setErrorMessage(null);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="border-b border-white/10 pb-8">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9EA2AD]">
          <span className="text-[#D9A441]">Steven&apos;s Ledger</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>Friends vs. Fighting Like Children</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>Current Pull: {metrics.stanceLabel}</span>
        </div>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-[#F7F4EC] sm:text-4xl">
          Two Versions of the Same Brotherhood
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A8ACB6]">
          COVID isolation scrambled the timeline between the friendship you built in 2019 and the childhood arguments that flared back up behind closed doors. Compare each turning point side by side and jot down what you want to ask Steven when he walks in.
        </p>
      </header>

      <section aria-label="Comparative brotherhood ledger" className="mt-10 space-y-6">
        {LEDGER_ENTRIES.map((entry, idx) => (
          <article
            key={entry.id}
            className="rounded-xl border border-white/10 bg-[#13151B] p-6 sm:p-7"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl font-semibold text-[#F5F2EB]">
                0{idx + 1}. {entry.momentTitle}
              </h2>
              <span className="font-mono text-xs text-[#9EA2AD]">{entry.period}</span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <p className="font-mono text-xs text-[#D9A441]">When You Were Friends</p>
                <p className="mt-2 text-sm leading-[1.75] text-[#DCDFE6]">
                  {entry.asFriends}
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-[#D98E89]">
                  When You Fought Like Children
                </p>
                <p className="mt-2 text-sm leading-[1.75] text-[#DCDFE6]">
                  {entry.asChildrenFighting}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="font-mono text-xs text-[#9EA2AD]">What COVID Scrambled</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#B4B8C2]">
                {entry.whatCovidChanged}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section
        aria-labelledby="bedside-notes-heading"
        className="mt-12 grid grid-cols-1 gap-10 border-t border-white/10 pt-10 lg:grid-cols-12"
      >
        <div className="lg:col-span-5">
          <h2
            id="bedside-notes-heading"
            className="font-serif text-2xl font-semibold text-[#F5F2EB]"
          >
            Bedside Notes for Steven
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#A8ACB6]">
            Write down questions or fragments before the coma fog pulls them back under. Your notes stay saved locally on this device.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-3">
            <div>
              <label
                htmlFor="bedside-note-input"
                className="block text-xs font-medium text-[#CFD2DA]"
              >
                New bedside note
              </label>
              <textarea
                id="bedside-note-input"
                name="bedsideNote"
                rows={4}
                value={noteInput}
                onChange={(e) => {
                  setNoteInput(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Example: Ask Steven why he kept the porch chairs after 2020..."
                aria-invalid={errorMessage ? 'true' : 'false'}
                aria-describedby={errorMessage ? 'bedside-note-error' : undefined}
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#0B0C10] px-4 py-3 text-sm text-[#F5F2EB] placeholder:text-[#6E7380] focus:border-[#D9A441] focus:outline-none"
              />
              {errorMessage && (
                <p
                  id="bedside-note-error"
                  role="alert"
                  className="mt-2 text-xs font-medium text-[#E08A85]"
                >
                  {errorMessage}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-xs tabular-nums text-[#8D919C]">
                {noteInput.trim().length} / 400
              </span>
              <button
                type="submit"
                className="inline-flex min-h-[42px] shrink-0 items-center whitespace-nowrap rounded-md bg-[#D9A441] px-5 py-2 text-sm font-semibold text-[#0B0C10] transition-colors hover:bg-[#E8B85C]"
              >
                Save Note
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <h3 className="font-serif text-xl font-semibold text-[#F5F2EB]">
              Saved Notes
            </h3>
            <span className="font-mono text-xs tabular-nums text-[#9EA2AD]">
              {bedsideNotes.length} {bedsideNotes.length === 1 ? 'note' : 'notes'}
            </span>
          </div>

          {bedsideNotes.length === 0 ? (
            <div className="mt-4 rounded-xl border border-white/10 bg-[#13151B] p-6">
              <p className="text-sm text-[#9EA2AD]">
                No bedside notes yet. Record a question you want to ask Steven when he visits Ward 4B.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {bedsideNotes.map((note) => (
                <li
                  key={note.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#13151B] p-5"
                >
                  <div>
                    <p className="text-sm leading-relaxed text-[#ECEAE4]">{note.text}</p>
                    <p className="mt-2 font-mono text-xs text-[#8D919C]">
                      Saved on Ward 4B Notepad
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    aria-label={`Delete note "${note.text.slice(0, 32)}"`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/10 text-[#9EA2AD] transition-colors hover:border-[#C2706B]/60 hover:text-[#E08A85]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
