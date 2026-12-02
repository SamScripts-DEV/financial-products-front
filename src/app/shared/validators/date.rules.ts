import { addYears, isIsoDate } from '../utils/date.utils';

export function isTodayOrLater(isoDate: string, todayIsoDate: string): boolean {
  return isIsoDate(isoDate) && isIsoDate(todayIsoDate) && isoDate >= todayIsoDate;
}

export function isExactlyYearsAfter(
  startIsoDate: string,
  endIsoDate: string,
  years: number,
): boolean {
  return (
    isIsoDate(startIsoDate) && isIsoDate(endIsoDate) && addYears(startIsoDate, years) === endIsoDate
  );
}
