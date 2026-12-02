import { fileURLToPath } from 'node:url';

const DEFAULT_PORT = 3002;
const DEFAULT_DB_PATH = fileURLToPath(new URL('../../data/products.db', import.meta.url));

export const env = {
  port: Number(process.env['PORT'] ?? DEFAULT_PORT),
  dbPath: process.env['DB_PATH'] ?? DEFAULT_DB_PATH,
} as const;
