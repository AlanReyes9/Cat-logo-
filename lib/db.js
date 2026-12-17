import { cache } from "react";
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
      await db`
        CREATE TABLE IF NOT EXISTS images (
          id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          mime        TEXT NOT NULL,
          size        INTEGER NOT NULL,
          data        BYTEA NOT NULL,
          created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await db`
        CREATE TABLE IF NOT EXISTS settings (
          key         TEXT PRIMARY KEY,
          value       TEXT NOT NULL,
          updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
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

/* ---------- Fotos guardadas en la base de datos ---------- */

const IMG_PREFIX = "/img/";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function imageIdFromUrl(url) {
  if (typeof url !== "string" || !url.startsWith(IMG_PREFIX)) return null;
  const id = url.slice(IMG_PREFIX.length);
  return UUID_RE.test(id) ? id : null;
}

export async function saveImage(mime, buffer) {
  await ensureSchema();
  const b64 = Buffer.from(buffer).toString("base64");
  const rows = await sql()`
    INSERT INTO images (mime, size, data)
    VALUES (${mime}, ${buffer.byteLength}, decode(${b64}, 'base64'))
    RETURNING id`;
  return IMG_PREFIX + rows[0].id;
}

export async function getImage(id) {
  if (!UUID_RE.test(id)) return null;
  await ensureSchema();
  const rows = await sql()`SELECT mime, encode(data, 'base64') AS b64 FROM images WHERE id = ${id}`;
  if (!rows[0]) return null;
  return { mime: rows[0].mime, body: Buffer.from(rows[0].b64, "base64") };
}

export async function deleteImages(urls) {
  const ids = urls.map(imageIdFromUrl).filter(Boolean);
  if (!ids.length) return;
  await sql()`DELETE FROM images WHERE id = ANY(${ids}::uuid[])`;
}

/** Borra fotos subidas hace más de un día que ningún producto usa. */
export async function cleanupOrphanImages() {
  await sql()`
    DELETE FROM images i
    WHERE i.created_at < now() - interval '1 day'
      AND NOT EXISTS (SELECT 1 FROM products p WHERE p.images ? ('/img/' || i.id::text))`;
}

/* ---------- Ajustes de la tienda (clave/valor) ---------- */

/** Lee todos los ajustes una sola vez por petición. */
export const getSettings = cache(async () => {
  if (!hasDatabase()) return {};
  try {
    await ensureSchema();
    const rows = await sql()`SELECT key, value FROM settings`;
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } catch {
    return {};
  }
});

export async function setSetting(key, value) {
  await ensureSchema();
  if (value == null || value === "") {
    await sql()`DELETE FROM settings WHERE key = ${key}`;
  } else {
    await sql()`
      INSERT INTO settings (key, value) VALUES (${key}, ${value})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
  }
}

/** Número de WhatsApp (solo dígitos): el del panel, o el de la variable de entorno si no hay. */
export async function getWhatsApp() {
  const s = await getSettings();
  return (s.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP || "").replace(/\D/g, "");
}

/** Datos de contacto de la tienda que se muestran a los clientes. */
export async function getContacts() {
  const s = await getSettings();
  return {
    wa: (s.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP || "").replace(/\D/g, ""),
    facebook: s.facebook || "",
    instagram: s.instagram || "",
  };
}
