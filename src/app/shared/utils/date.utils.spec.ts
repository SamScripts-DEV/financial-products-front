import {
  addYears,
  formatDisplayDate,
  isIsoDate,
  parseLocalDate,
  toIsoDate,
  todayIso,
} from './date.utils';

describe('date.utils', () => {
  describe('isIsoDate', () => {
    it.each(['2026-12-02', '2028-02-29'])('should accept %s', (value) => {
      expect(isIsoDate(value)).toBe(true);
    });

    it.each(['2026-02-30', '2027-02-29', '2026-13-01', '02/12/2026', ''])(
      'should reject %s',
      (value) => {
        expect(isIsoDate(value)).toBe(false);
      },
    );
  });

  describe('parseLocalDate', () => {
    it('should build the date with local components', () => {
      const date = parseLocalDate('2026-01-01');

      expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 0, 1]);
    });

    it('should throw on an invalid date', () => {
      expect(() => parseLocalDate('2026-02-30')).toThrow(RangeError);
    });
  });

  describe('toIsoDate', () => {
    it('should keep the local day late at night', () => {
      const lateNight = new Date(2026, 0, 1, 23, 30);

      expect(toIsoDate(lateNight)).toBe('2026-01-01');
    });
  });

  describe('todayIso', () => {
    afterEach(() => jest.useRealTimers());

    it('should return the local current date', () => {
      jest.useFakeTimers().setSystemTime(new Date(2026, 11, 2, 23, 59));

      expect(todayIso()).toBe('2026-12-02');
    });
  });

  describe('addYears', () => {
    it('should add one exact year', () => {
      expect(addYears('2026-12-02', 1)).toBe('2027-12-02');
    });

    it('should move february 29 to february 28 on a non leap year', () => {
      expect(addYears('2028-02-29', 1)).toBe('2029-02-28');
    });

    it('should keep february 29 when the target year is a leap year', () => {
      expect(addYears('2028-02-29', 4)).toBe('2032-02-29');
    });
  });

  describe('formatDisplayDate', () => {
    it('should format as dd/MM/yyyy', () => {
      expect(formatDisplayDate('2026-03-05')).toBe('05/03/2026');
    });
  });
});
