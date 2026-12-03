import { isIsoDate } from '../utils/date.utils';

export function isTodayOrLater(isoDate: string, todayIsoDate: string): boolean {
  return isIsoDate(isoDate) && isIsoDate(todayIsoDate) && isoDate >= todayIsoDate;
}
