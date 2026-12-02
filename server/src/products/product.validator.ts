import { HttpError } from '../errors/http-error.ts';
import { addOneYear, isIsoDate, todayIsoDate } from '../utils/date.utils.ts';
import type { ProductDto } from './product.types.ts';

type LengthRule = {
  field: 'id' | 'name' | 'description';
  min: number;
  max: number;
};

const LENGTH_RULES: readonly LengthRule[] = [
  { field: 'id', min: 3, max: 10 },
  { field: 'name', min: 5, max: 100 },
  { field: 'description', min: 10, max: 200 },
];

export function validateProduct(body: unknown, today: string = todayIsoDate()): ProductDto {
  if (!isRecord(body)) {
    throw HttpError.badRequest('Request body must be a JSON object');
  }
  const product = toProductDto(body);
  const errors = [
    ...LENGTH_RULES.flatMap((rule) => validateLength(product, rule)),
    ...validateLogo(product),
    ...validateDates(product, today),
  ];
  if (errors.length > 0) {
    throw HttpError.badRequest(`Invalid product: ${errors.join('; ')}`);
  }
  return product;
}

export function validateProductId(value: unknown): string {
  const id = typeof value === 'string' ? value.trim() : '';
  if (!id) {
    throw HttpError.badRequest('Query param id is required');
  }
  return id;
}

function toProductDto(body: Record<string, unknown>): ProductDto {
  return {
    id: readString(body, 'id'),
    name: readString(body, 'name'),
    description: readString(body, 'description'),
    logo: readString(body, 'logo'),
    date_release: readString(body, 'date_release'),
    date_revision: readString(body, 'date_revision'),
  };
}

function validateLength(product: ProductDto, { field, min, max }: LengthRule): string[] {
  const { length } = product[field];
  return length >= min && length <= max
    ? []
    : [`${field} must have between ${min} and ${max} characters`];
}

function validateLogo(product: ProductDto): string[] {
  return product.logo ? [] : ['logo is required'];
}

function validateDates(product: ProductDto, today: string): string[] {
  if (!isIsoDate(product.date_release)) {
    return ['date_release must be a valid date (YYYY-MM-DD)'];
  }
  const errors: string[] = [];
  if (product.date_release < today) {
    errors.push('date_release must be today or later');
  }
  if (product.date_revision !== addOneYear(product.date_release)) {
    errors.push('date_revision must be exactly one year after date_release');
  }
  return errors;
}

function readString(body: Record<string, unknown>, field: string): string {
  const value = body[field];
  return typeof value === 'string' ? value.trim() : '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
