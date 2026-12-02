import { DisplayDatePipe } from './display-date.pipe';

describe('DisplayDatePipe', () => {
  it('should format an ISO date as dd/MM/yyyy', () => {
    expect(new DisplayDatePipe().transform('2026-12-02')).toBe('02/12/2026');
  });
});
