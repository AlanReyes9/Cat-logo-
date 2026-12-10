import { neon } from "@neondatabase/serverless";

const DB_URL = () => process.env.DATABASE_URL || process.env.POSTGRES_URL;

export function hasDatabase() {
  return Boolean(DB_URL());
}

let _sql;
function sql() {
  if (!hasDatabase()) throw new Error("Falta la variable DATABASE_URL (conecta la base de datos Neon al proyecto en Vercel).");
  if (!_sql) _sql = neon(DB_URL());
  return _sql;
}

let schemaReady;
export function ensureSchema() {
  if (!schemaReady) {
    const db = sql();
    schemaReady = (async () => {
      await db`
        CREATE TABLE IF NOT EXISTS products (
          id            SERIAL PRIMARY KEY,
          name          TEXT NOT NULL,
          sku           TEXT,
          brand         TEXT,
          category      TEXT,
          description   TEXT,
          specs         TEXT,
          price         NUMERIC(12,2) NOT NULL DEFAULT 0,
          compare_price NUMERIC(12,2),
          stock         INTEGER NOT NULL DEFAULT 0,
          images        JSONB NOT NULL DEFAULT '[]'::jsonb,
          featured      BOOLEAN NOT NULL DEFAULT false,
          active        BOOLEAN NOT NULL DEFAULT true,
          created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await db`CREATE INDEX IF NOT EXISTS products_active_idx ON products (active, category)`;
    })().catch((e) => {
      schemaReady = undefined;
      throw e;
    });
  }
  return schemaReady;
}

function normalize(row) {
  if (!row) return null;
  return {
    ...row,
    price: Number(row.price),
    compare_price: row.compare_price == null ? null : Number(row.compare_price),
    images: Array.isArray(row.images) ? row.images : [],
  };
}

/** Productos visibles para el cliente, con búsqueda y filtro por categoría. */
export async function listPublicProducts({ q = "", category = "", sort = "" } = {}) {
  await ensureSchema();
  const like = `%${q.trim()}%`;
  const order =
    sort === "precio-asc" ? "price ASC" :
    sort === "precio-desc" ? "price DESC" :
    sort === "nombre" ? "name ASC" :
    "featured DESC, created_at DESC";
  const rows = await sql().query(
    `SELECT * FROM products
     WHERE active = true
       AND ($1 = '%%' OR name ILIKE $1 OR sku ILIKE $1 OR brand ILIKE $1 OR description ILIKE $1)
       AND ($2 = '' OR category = $2)
     ORDER BY ${order}`,
    [like, category]
  );
  return rows.map(normalize);
}

export async function listCategories() {
  await ensureSchema();
  const rows = await sql()`
    SELECT category, COUNT(*)::int AS total FROM products
    WHERE active = true AND category IS NOT NULL AND category <> ''
    GROUP BY category ORDER BY category`;
  return rows;
}

export async function listAllProducts() {
  await ensureSchema();
  const rows = await sql()`SELECT * FROM products ORDER BY updated_at DESC`;
  return rows.map(normalize);
}

export async function getProduct(id, { onlyActive = false } = {}) {
  await ensureSchema();
  const n = Number.parseInt(id, 10);
  if (!Number.isFinite(n)) return null;
  const rows = onlyActive
    ? await sql()`SELECT * FROM products WHERE id = ${n} AND active = true`
    : await sql()`SELECT * FROM products WHERE id = ${n}`;
  return normalize(rows[0]);
}

export async function getRelated(product, limit = 4) {
  if (!product?.category) return [];
  const rows = await sql()`
    SELECT * FROM products
    WHERE active = true AND category = ${product.category} AND id <> ${product.id}
    ORDER BY featured DESC, created_at DESC LIMIT ${limit}`;
  return rows.map(normalize);
}

export async function upsertProduct(id, p) {
  await ensureSchema();
  const images = JSON.stringify(p.images ?? []);
  if (id) {
    const rows = await sql()`
      UPDATE products SET
        name = ${p.name}, sku = ${p.sku}, brand = ${p.brand}, category = ${p.category},
        description = ${p.description}, specs = ${p.specs}, price = ${p.price},
        compare_price = ${p.compare_price}, stock = ${p.stock}, images = ${images}::jsonb,
        featured = ${p.featured}, active = ${p.active}, updated_at = now()
      WHERE id = ${id} RETURNING id`;
    return rows[0]?.id;
  }
  const rows = await sql()`
    INSERT INTO products (name, sku, brand, category, description, specs, price, compare_price, stock, images, featured, active)
    VALUES (${p.name}, ${p.sku}, ${p.brand}, ${p.category}, ${p.description}, ${p.specs}, ${p.price},
            ${p.compare_price}, ${p.stock}, ${images}::jsonb, ${p.featured}, ${p.active})
    RETURNING id`;
  return rows[0].id;
}

export async function deleteProductById(id) {
  await ensureSchema();
  const rows = await sql()`DELETE FROM products WHERE id = ${id} RETURNING images`;
  return rows[0]?.images ?? [];
}

export async function setActive(id, active) {
  await ensureSchema();
  await sql()`UPDATE products SET active = ${active}, updated_at = now() WHERE id = ${id}`;
}
