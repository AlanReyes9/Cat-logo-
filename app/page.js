import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ProductCard from "@/components/ProductCard";
import SetupNotice from "@/components/SetupNotice";
import { hasDatabase, listPublicProducts, listCategories } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CatalogPage({ searchParams }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const category = typeof sp.cat === "string" ? sp.cat : "";
  const sort = typeof sp.orden === "string" ? sp.orden : "";

  let products = [], categories = [], error = null;
  if (hasDatabase()) {
    try {
      [products, categories] = await Promise.all([listPublicProducts({ q, category, sort }), listCategories()]);
    } catch (e) {
      error = e.message;
    }
  }

  const link = (params) => {
    const u = new URLSearchParams();
    const merged = { q, cat: category, orden: sort, ...params };
    for (const [k, v] of Object.entries(merged)) if (v) u.set(k, v);
    const s = u.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <>
      <SiteHeader />
      <section className="hero">
        <div className="wrap">
          <h1>Piezas y componentes electrónicos</h1>
          <p>Encuentra lo que necesitas para tu proyecto o reparación. Precios actualizados y fotos reales.</p>
          <form className="search" action="/" method="get">
            <input type="search" name="q" defaultValue={q} placeholder="Buscar por nombre, marca o número de parte…" aria-label="Buscar" />
            {category && <input type="hidden" name="cat" value={category} />}
            {sort && <input type="hidden" name="orden" value={sort} />}
            <button type="submit">Buscar</button>
          </form>
        </div>
      </section>

      <main className="wrap main">
        {!hasDatabase() || error ? (
          <SetupNotice error={error} />
        ) : (
          <>
            <div className="toolbar">
              <div className="chips">
                <Link href={link({ cat: "" })} className={!category ? "chip active" : "chip"}>Todas</Link>
                {categories.map((c) => (
                  <Link key={c.category} href={link({ cat: c.category })} className={category === c.category ? "chip active" : "chip"}>
                    {c.category} <small>{c.total}</small>
                  </Link>
                ))}
              </div>
              <form action="/" method="get" className="sort">
                {q && <input type="hidden" name="q" value={q} />}
                {category && <input type="hidden" name="cat" value={category} />}
                <label>
                  Ordenar:{" "}
                  <select name="orden" defaultValue={sort}>
                    <option value="">Destacados</option>
                    <option value="precio-asc">Precio: menor a mayor</option>
                    <option value="precio-desc">Precio: mayor a menor</option>
                    <option value="nombre">Nombre</option>
                  </select>
                </label>
                <button type="submit" className="btn-ghost small">Aplicar</button>
              </form>
            </div>

            <p className="muted small results">
              {products.length} {products.length === 1 ? "producto" : "productos"}
              {q && <> para “{q}” · <Link href={link({ q: "" })}>quitar búsqueda</Link></>}
            </p>

            {products.length === 0 ? (
              <div className="empty">
                <p>No hay productos que coincidan.</p>
              </div>
            ) : (
              <div className="grid">
                {products.map((p) => <ProductCard key={p.id} p={p} />)}
              </div>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
