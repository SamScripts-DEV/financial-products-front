import { todayIso } from '../utils/date.utils';
import { isExactlyYearsAfter, isTodayOrLater } from './date.rules';

describe('date.rules', () => {
  describe('isTodayOrLater', () => {
    const today = '2026-12-02';

    it.each([
      ['today', '2026-12-02', true],
      ['tomorrow', '2026-12-03', true],
      ['next year', '2027-01-01', true],
      ['yesterday', '2026-12-01', false],
      ['last year', '2025-12-31', false],
    ])('should evaluate %s', (_label, date, expected) => {
      expect(isTodayOrLater(date, today)).toBe(expected);
    });

    it.each(['', '2026-02-30', '02/12/2026'])('should reject the invalid date %s', (date) => {
      expect(isTodayOrLater(date, today)).toBe(false);
    });

    it('should reject when today is not a valid date', () => {
      expect(isTodayOrLater('2026-12-02', '')).toBe(false);
    });

    describe('with the local clock', () => {
      afterEach(() => jest.useRealTimers());

      it('should accept the local today late at night', () => {
        jest.useFakeTimers().setSystemTime(new Date(2026, 11, 2, 23, 59));

        expect(isTodayOrLater('2026-12-02', todayIso())).toBe(true);
      });

      it('should accept the local today right after midnight', () => {
        jest.useFakeTimers().setSystemTime(new Date(2026, 11, 2, 0, 1));

        expect(isTodayOrLater('2026-12-02', todayIso())).toBe(true);
        expect(isTodayOrLater('2026-12-01', todayIso())).toBe(false);
      });
    });
  });

  describe('isExactlyYearsAfter', () => {
    it('should accept one exact year later', () => {
      expect(isExactlyYearsAfter('2026-12-02', '2027-12-02', 1)).toBe(true);
    });

    it.each(['2027-12-01', '2027-12-03', '2028-12-02'])('should reject %s', (revision) => {
      expect(isExactlyYearsAfter('2026-12-02', revision, 1)).toBe(false);
    });

    it('should map february 29 to february 28 of the next year', () => {
      expect(isExactlyYearsAfter('2028-02-29', '2029-02-28', 1)).toBe(true);
      expect(isExactlyYearsAfter('2028-02-29', '2029-03-01', 1)).toBe(false);
    });

    it.each([
      ['', '2027-12-02'],
      ['2026-12-02', ''],
    ])('should reject invalid dates (%s, %s)', (start, end) => {
      expect(isExactlyYearsAfter(start, end, 1)).toBe(false);
    });
  });
});
