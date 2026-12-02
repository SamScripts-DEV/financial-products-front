const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTHS_IN_YEAR = 12;

type DateParts = {
  year: number;
  month: number;
  day: number;
};

export function todayIsoDate(): string {
  return formatLocalDate(new Date());
}

export function isIsoDate(value: string): boolean {
  return parseIsoDate(value) !== null;
}

export function addDays(isoDate: string, days: number): string {
  const { year, month, day } = requireDateParts(isoDate);
  return formatLocalDate(new Date(year, month - 1, day + days));
}

export function addOneYear(isoDate: string): string {
  const { year, month, day } = requireDateParts(isoDate);
  const nextYear = year + 1;
  return formatIsoDate({ year: nextYear, month, day: Math.min(day, daysInMonth(nextYear, month)) });
}

function parseIsoDate(value: string): DateParts | null {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) {
    return null;
  }
  const [year, month, day] = match.slice(1).map(Number);
  const parts = { year, month, day };
  return isRealDate(parts) ? parts : null;
}

function requireDateParts(isoDate: string): DateParts {
  const parts = parseIsoDate(isoDate);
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

function formatLocalDate(date: Date): string {
  const month = date.getMonth() + 1;
  return formatIsoDate({ year: date.getFullYear(), month, day: date.getDate() });
}

function formatIsoDate({ year, month, day }: DateParts): string {
  return [String(year).padStart(4, '0'), pad(month), pad(day)].join('-');
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}
