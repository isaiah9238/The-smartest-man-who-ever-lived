import { useState, type FormEvent } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { validateAdultBirthDate } from '../story/ageGate';

interface AdultAgeGateProps {
  onVerified: () => void;
}

const MONTHS = [
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

export function AdultAgeGate({ onVerified }: AdultAgeGateProps) {
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [year, setYear] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateAdultBirthDate(month, day, year, confirmed);
    if (!result.valid) {
      setErrorMessage(result.error ?? 'Check your date of birth and try again.');
      return;
    }

    if (!result.isAdult) {
      setErrorMessage(null);
      setAccessDenied(true);
      return;
    }

    setErrorMessage(null);
    onVerified();
  };

  if (accessDenied) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0B0C10] px-4 py-12 text-[#ECEAE4]">
        <section
          aria-labelledby="access-restricted-heading"
          className="w-full max-w-lg rounded-xl border border-white/12 bg-[#13151B] p-8 sm:p-10"
        >
          <div className="flex items-center gap-2.5 font-mono text-xs text-[#D98E89]">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Access Restricted · Ages 18 and Older</span>
          </div>

          <h1
            id="access-restricted-heading"
            className="mt-4 font-serif text-3xl font-semibold text-[#F7F4EC] sm:text-4xl"
          >
            This experience is for adult viewers only.
          </h1>

          <p className="mt-4 text-sm leading-[1.75] text-[#B8BCC6]">
            Based on the date of birth entered, you do not meet the 18+ age requirement for <span className="text-[#ECEAE4]">After the Quiet</span> and the live Steven Bish AI conversation.
          </p>

          <p className="mt-4 font-serif text-base italic text-[#D9A441]">
            &ldquo;If you are an adult you should know how to read a book.&rdquo;
          </p>

          <div className="mt-8 border-t border-white/10 pt-6">
            <button
              type="button"
              onClick={() => {
                setAccessDenied(false);
                setErrorMessage(null);
              }}
              className="inline-flex min-h-[44px] items-center rounded-md border border-white/15 px-4 py-2 text-sm font-medium text-[#ECEAE4] transition-colors hover:border-[#D9A441]/60 hover:text-[#F5F2EB]"
            >
              Re-enter Date of Birth
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B0C10] px-4 py-12 text-[#ECEAE4]">
      <section
        aria-labelledby="adult-gate-heading"
        className="w-full max-w-xl rounded-xl border border-white/12 bg-[#13151B] p-8 sm:p-10"
      >
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9EA2AD]">
          <span className="text-[#D9A441]">18+ Adult Viewers Only</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>After the Quiet</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>Age Verification Required</span>
        </div>

        <h1
          id="adult-gate-heading"
          className="mt-4 font-serif text-3xl font-semibold leading-tight text-[#F7F4EC] sm:text-4xl"
        >
          Confirm you are 18 or older to open this book.
        </h1>

        <p className="mt-4 text-sm leading-[1.75] text-[#B8BCC6]">
          This is an interactive book where you read, imagine the experience, and become the Author as you turn the pages—paired with live adult dialogue with Steven Bish. Entry is restricted to adult readers aged 18+.
        </p>

        <div
          data-testid="adult-book-disclaimer"
          className="mt-6 border-y border-[#D9A441]/30 py-4"
        >
          <p className="font-mono text-xs text-[#D9A441]">Adult Reader Disclaimer</p>
          <p className="mt-1.5 font-serif text-xl italic text-[#F7F4EC]">
            &ldquo;If you are an adult you should know how to read a book.&rdquo;
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
          <fieldset>
            <legend className="text-xs font-medium text-[#CFD2DA]">
              Date of birth
            </legend>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="age-month" className="block text-xs text-[#9EA2AD]">
                  Month
                </label>
                <select
                  id="age-month"
                  name="birthMonth"
                  value={month}
                  onChange={(e) => {
                    setMonth(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B0C10] px-3 py-2 text-sm text-[#F5F2EB] focus:border-[#D9A441] focus:outline-none"
                >
                  <option value="">Select month</option>
                  {MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="age-day" className="block text-xs text-[#9EA2AD]">
                  Day
                </label>
                <input
                  id="age-day"
                  name="birthDay"
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  placeholder="DD"
                  value={day}
                  onChange={(e) => {
                    setDay(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B0C10] px-3 py-2 font-mono text-sm text-[#F5F2EB] placeholder:text-[#6E7380] focus:border-[#D9A441] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="age-year" className="block text-xs text-[#9EA2AD]">
                  Year
                </label>
                <input
                  id="age-year"
                  name="birthYear"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="YYYY"
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B0C10] px-3 py-2 font-mono text-sm text-[#F5F2EB] placeholder:text-[#6E7380] focus:border-[#D9A441] focus:outline-none"
                />
              </div>
            </div>
          </fieldset>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/10 bg-[#0F1117] p-4">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => {
                setConfirmed(e.target.checked);
                if (errorMessage) setErrorMessage(null);
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#D9A441]"
            />
            <span className="text-xs leading-relaxed text-[#CFD2DA]">
              I confirm that I am at least 18 years old and choose to view mature, adult-only narrative content.
            </span>
          </label>

          {errorMessage && (
            <p
              role="alert"
              className="text-xs font-medium text-[#E08A85]"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-2 text-xs text-[#8D919C]">
              <ShieldCheck className="h-4 w-4 text-[#D9A441]" aria-hidden="true" />
              <span>Verified locally on this device</span>
            </span>

            <button
              type="submit"
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-[#D9A441] px-6 py-2.5 text-sm font-semibold text-[#0B0C10] transition-colors hover:bg-[#E8B85C]"
            >
              Verify Age &amp; Enter
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
