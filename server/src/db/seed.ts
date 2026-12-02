import type { DatabaseSync } from 'node:sqlite';
import { ProductRepository } from '../products/product.repository.ts';
import type { ProductRow } from '../products/product.types.ts';
import { addDays, addOneYear, todayIsoDate } from '../utils/date.utils.ts';

const SEED_AUTHOR_ID = 'bp-frontend-dev';
const LOGO_BASE_URL = 'https://placehold.co/96x96/0f265c/ffffff/png?text=';

type SeedProduct = {
  id: string;
  name: string;
  description: string;
  releaseOffsetDays: number;
};

const SEED_PRODUCTS: readonly SeedProduct[] = [
  {
    id: 'trj-crd',
    name: 'Tarjeta de Crédito Visa',
    description: 'Tarjeta de consumo bajo la modalidad de crédito con beneficios exclusivos.',
    releaseOffsetDays: 0,
  },
  {
    id: 'trj-deb',
    name: 'Tarjeta de Débito',
    description: 'Tarjeta para compras y retiros directos desde tu cuenta de ahorros.',
    releaseOffsetDays: 5,
  },
  {
    id: 'cta-aho',
    name: 'Cuenta de Ahorros',
    description: 'Cuenta para ahorrar con tasa de interés competitiva y sin costo de manejo.',
    releaseOffsetDays: 10,
  },
  {
    id: 'cta-cte',
    name: 'Cuenta Corriente',
    description: 'Cuenta con chequera para manejar los pagos y cobros de tu negocio.',
    releaseOffsetDays: 15,
  },
  {
    id: 'dep-plz',
    name: 'Depósito a Plazo Fijo',
    description: 'Inversión a plazo fijo con tasa garantizada desde 30 días.',
    releaseOffsetDays: 30,
  },
  {
    id: 'cre-hip',
    name: 'Crédito Hipotecario',
    description: 'Financiamiento para comprar, construir o remodelar tu vivienda.',
    releaseOffsetDays: 45,
  },
  {
    id: 'cre-aut',
    name: 'Crédito Automotriz',
    description: 'Financiamiento para adquirir un vehículo nuevo o usado con cuotas fijas.',
    releaseOffsetDays: 60,
  },
  {
    id: 'cre-con',
    name: 'Crédito de Consumo',
    description: 'Préstamo de libre destino para cubrir tus necesidades personales.',
    releaseOffsetDays: 90,
  },
  {
    id: 'seg-vid',
    name: 'Seguro de Vida',
    description: 'Protección económica para tu familia ante cualquier eventualidad.',
    releaseOffsetDays: 120,
  },
  {
    id: 'inv-fon',
    name: 'Fondo de Inversión',
    description: 'Fondo administrado para hacer crecer tu dinero con un riesgo moderado.',
    releaseOffsetDays: 180,
  },
];

export function seedIfEmpty(db: DatabaseSync): void {
  const repository = new ProductRepository(db);
  if (repository.count() > 0) {
    return;
  }
  const today = todayIsoDate();
  SEED_PRODUCTS.forEach((product) => repository.insert(toProductRow(product, today)));
}

function toProductRow(
  { id, name, description, releaseOffsetDays }: SeedProduct,
  today: string,
): ProductRow {
  const dateRelease = addDays(today, releaseOffsetDays);
  return {
    id,
    name,
    description,
    logo: `${LOGO_BASE_URL}${encodeURIComponent(id.toUpperCase())}`,
    date_release: dateRelease,
    date_revision: addOneYear(dateRelease),
    author_id: SEED_AUTHOR_ID,
  };
}
