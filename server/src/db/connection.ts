import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { seedIfEmpty } from './seed.ts';

const IN_MEMORY_PATH = ':memory:';
const SCHEMA_SQL = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');

export function openDatabase(path: string): DatabaseSync {
  ensureParentDirectory(path);
  const db = new DatabaseSync(path);
  db.exec(SCHEMA_SQL);
  seedIfEmpty(db);
  return db;
}

function ensureParentDirectory(path: string): void {
  if (path !== IN_MEMORY_PATH) {
    mkdirSync(dirname(path), { recursive: true });
  }
}
