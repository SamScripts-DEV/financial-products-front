const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTHS_IN_YEAR = 12;
const DISPLAY_SEPARATOR = '/';

interface DateParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

export function isIsoDate(value: string): boolean {
  return toDateParts(value) !== null;
}

export function parseLocalDate(isoDate: string): Date {
  const { year, month, day } = requireDateParts(isoDate);
  return new Date(year, month - 1, day);
}

export function toIsoDate(date: Date): string {
  return formatIsoDate({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  });
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function addYears(isoDate: string, years: number): string {
  const { year, month, day } = requireDateParts(isoDate);
  const targetYear = year + years;
  return formatIsoDate({
    year: targetYear,
    month,
    day: Math.min(day, daysInMonth(targetYear, month)),
  });
}

export function formatDisplayDate(isoDate: string): string {
  const { year, month, day } = requireDateParts(isoDate);
  return [pad(day), pad(month), String(year)].join(DISPLAY_SEPARATOR);
}

function toDateParts(value: string): DateParts | null {
  const match = ISO_DATE_PATTERN.exec(value);

  if (!match) {
    return null;
  }

  const [year, month, day] = match.slice(1).map(Number);
  const parts = { year, month, day };
  return isRealDate(parts) ? parts : null;
}

function requireDateParts(isoDate: string): DateParts {
  const parts = toDateParts(isoDate);
  if (!parts) {
    throw new RangeError(`Invalid ISO date: ${isoDate}`);
  }

  return parts;
}

function isRealDate({ year, month, day }: DateParts): boolean {
  return month >= 1 && month <= MONTHS_IN_YEAR && day >= 1 && day <= daysInMonth(year, month);
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function formatIsoDate({ year, month, day }: DateParts): string {
  return [String(year).padStart(4, '0'), pad(month), pad(day)].join('-');
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}
