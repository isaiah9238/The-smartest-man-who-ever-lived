export const MIN_ADULT_AGE = 18;
export const AGE_GATE_STORAGE_KEY = 'after-the-quiet-adult-verified-v1';

export interface AgeVerificationResult {
  valid: boolean;
  isAdult: boolean;
  age?: number;
  error?: string;
}

export function calculateAge(
  year: number,
  month: number,
  day: number,
  today: Date = new Date(),
): number {
  let age = today.getFullYear() - year;
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  if (currentMonth < month || (currentMonth === month && currentDay < day)) {
    age -= 1;
  }
  return age;
}

export function validateAdultBirthDate(
  monthRaw: string,
  dayRaw: string,
  yearRaw: string,
  confirmedCheckbox: boolean,
  today: Date = new Date(),
): AgeVerificationResult {
  const monthStr = monthRaw.trim();
  const dayStr = dayRaw.trim();
  const yearStr = yearRaw.trim();

  if (!monthStr || !dayStr || !yearStr) {
    return {
      valid: false,
      isAdult: false,
      error: 'Enter your complete date of birth (month, day, and year).',
    };
  }

  if (!/^\d{1,2}$/.test(monthStr) || !/^\d{1,2}$/.test(dayStr) || !/^\d{4}$/.test(yearStr)) {
    return {
      valid: false,
      isAdult: false,
      error: 'Use numeric values for month, day, and a 4-digit birth year.',
    };
  }

  const month = Number(monthStr);
  const day = Number(dayStr);
  const year = Number(yearStr);
  const currentYear = today.getFullYear();

  if (year < 1900 || year > currentYear) {
    return {
      valid: false,
      isAdult: false,
      error: `Enter a valid birth year between 1900 and ${currentYear}.`,
    };
  }

  if (month < 1 || month > 12) {
    return {
      valid: false,
      isAdult: false,
      error: 'Enter a month between 1 and 12.',
    };
  }

  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return {
      valid: false,
      isAdult: false,
      error: 'That calendar date does not exist. Check the day and month.',
    };
  }

  if (candidate.getTime() > today.getTime()) {
    return {
      valid: false,
      isAdult: false,
      error: 'Birth date cannot be in the future.',
    };
  }

  if (!confirmedCheckbox) {
    return {
      valid: false,
      isAdult: false,
      error: 'Check the confirmation box to verify you are at least 18 years old.',
    };
  }

  const age = calculateAge(year, month, day, today);
  return {
    valid: true,
    isAdult: age >= MIN_ADULT_AGE,
    age,
  };
}
