import type { DatabaseSync, StatementSync } from 'node:sqlite';
import type { ProductDto, ProductRow } from './product.types.ts';

type ProductStatements = {
  findAllByAuthor: StatementSync;
  findById: StatementSync;
  exists: StatementSync;
  count: StatementSync;
  insert: StatementSync;
  update: StatementSync;
  delete: StatementSync;
};

export class ProductRepository {
  readonly #statements: ProductStatements;

  constructor(db: DatabaseSync) {
    this.#statements = prepareStatements(db);
  }

  findAllByAuthor(authorId: string): ProductRow[] {
    return this.#statements.findAllByAuthor.all(authorId).map(toProductRow);
  }

  findById(id: string): ProductRow | null {
    const row = this.#statements.findById.get(id);
    return row ? toProductRow(row) : null;
  }

  exists(id: string): boolean {
    return this.#statements.exists.get(id) !== undefined;
  }

  count(): number {
    return Number(this.#statements.count.get()?.['total'] ?? 0);
  }

  insert(product: ProductRow): void {
    this.#statements.insert.run({ ...product });
  }

  update(product: ProductDto): void {
    this.#statements.update.run({ ...product });
  }

  delete(id: string): void {
    this.#statements.delete.run(id);
  }
}

function prepareStatements(db: DatabaseSync): ProductStatements {
  return {
    findAllByAuthor: db.prepare(
      'SELECT id, name, description, logo, date_release, date_revision, author_id FROM products WHERE author_id = ? ORDER BY name',
    ),
    findById: db.prepare(
      'SELECT id, name, description, logo, date_release, date_revision, author_id FROM products WHERE id = ?',
    ),
    exists: db.prepare('SELECT 1 AS found FROM products WHERE id = ?'),
    count: db.prepare('SELECT COUNT(*) AS total FROM products'),
    insert: db.prepare(
      'INSERT INTO products (id, name, description, logo, date_release, date_revision, author_id) VALUES (:id, :name, :description, :logo, :date_release, :date_revision, :author_id)',
    ),
    update: db.prepare(
      'UPDATE products SET name = :name, description = :description, logo = :logo, date_release = :date_release, date_revision = :date_revision WHERE id = :id',
    ),
    delete: db.prepare('DELETE FROM products WHERE id = ?'),
  };
}

function toProductRow(row: Record<string, unknown>): ProductRow {
  return {
    id: String(row['id']),
    name: String(row['name']),
    description: String(row['description']),
    logo: String(row['logo']),
    date_release: String(row['date_release']),
    date_revision: String(row['date_revision']),
    author_id: String(row['author_id']),
  };
}
