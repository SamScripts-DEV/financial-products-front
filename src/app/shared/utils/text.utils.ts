const COMBINING_MARKS_PATTERN = /\p{M}/gu;
const WHITESPACE_PATTERN = /\s+/;
const LOCALE = 'es';

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(COMBINING_MARKS_PATTERN, '')
    .toLocaleLowerCase(LOCALE)
    .trim();
}

export function getInitials(name: string): string {
  const words = name.trim().split(WHITESPACE_PATTERN).filter(Boolean);

  return words
    .filter((_, index) => index === 0 || index === words.length - 1)
    .map((word) => word.charAt(0))
    .join('')
    .toLocaleUpperCase(LOCALE);
}
