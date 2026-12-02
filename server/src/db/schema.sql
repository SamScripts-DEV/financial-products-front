CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  logo TEXT NOT NULL,
  date_release TEXT NOT NULL,
  date_revision TEXT NOT NULL,
  author_id TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_author_id ON products (author_id);
