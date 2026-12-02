import { getInitials, normalizeText } from './text.utils';

describe('text.utils', () => {
  describe('normalizeText', () => {
    it.each([
      ['Crédito', 'credito'],
      ['  TARJETA Débito ', 'tarjeta debito'],
      ['Pequeño Ahorro', 'pequeno ahorro'],
    ])('should normalize %p to %p', (value, expected) => {
      expect(normalizeText(value)).toBe(expected);
    });
  });

  describe('getInitials', () => {
    it.each([
      ['Visa', 'V'],
      ['tarjeta crédito', 'TC'],
      ['Tarjeta de   Crédito', 'TC'],
      ['   ', ''],
    ])('should return initials of %p as %p', (name, expected) => {
      expect(getInitials(name)).toBe(expected);
    });
  });
});
