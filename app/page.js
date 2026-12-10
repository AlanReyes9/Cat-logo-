import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ProductCard from "@/components/ProductCard";
import SetupNotice from "@/components/SetupNotice";
import SortSelect from "@/components/SortSelect";
import HeroSlider from "@/components/HeroSlider";
import Rail from "@/components/Rail";
import WaFloat from "@/components/WaFloat";
import { hasDatabase, listPublicProducts, listCategories, getWhatsApp } from "@/lib/db";
import { money, discountPct } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CatalogPage({ searchParams }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const category = typeof sp.cat === "string" ? sp.cat : "";
  const sort = typeof sp.orden === "string" ? sp.orden : "";
  const filtering = Boolean(q || category);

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
    for (const [k, v] of Object.entries({ q, cat: category, orden: sort, ...params })) if (v) u.set(k, v);
    const s = u.toString();
    return s ? `/?${s}` : "/";
  };

  // Destacados para el carrusel: los marcados como destacados; si no hay, los más recientes con foto
  const withImg = products.filter((p) => p.images.length);
  const byNewest = [...products].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  let featured = withImg.filter((p) => p.featured);
  if (!featured.length) featured = byNewest.filter((p) => p.images.length);
  const slides = featured.slice(0, 8).map((p) => ({
    id: p.id, name: p.name, brand: p.brand, category: p.category, image: p.images[0], image2: p.images[1] || null,
    priceText: money(p.price), oldText: discountPct(p) ? money(p.compare_price) : null, discount: discountPct(p),
  }));
  const offers = products.filter((p) => discountPct(p) > 0);
  const newest = byNewest.slice(0, 10);

  return (
    <>
      <SiteHeader q={q} />
      {!filtering && !error && slides.length > 0 && <HeroSlider slides={slides} waNumber={await getWhatsApp()} />}

      <main className="wrap main">
        {!hasDatabase() || error ? (
          <SetupNotice error={error} />
        ) : products.length === 0 && !filtering ? (
          <div className="empty">
            <h2>El catálogo está vacío</h2>
            <p>Agrega tu primer producto desde el panel de administración.</p>
          </div>
        ) : (
          <>
            {categories.length > 0 && (
              <nav className="cats" aria-label="Categorías">
                <Link href={link({ cat: "" })} className={!category ? "cat active" : "cat"} aria-current={!category ? "page" : undefined}>Todo</Link>
                {categories.map((c) => (
                  <Link key={c.category} href={link({ cat: c.category })} className={category === c.category ? "cat active" : "cat"} aria-current={category === c.category ? "page" : undefined}>
                    {c.category} <span className="cat-n">{c.total}</span>
                  </Link>
                ))}
              </nav>
            )}

            {!filtering && offers.length > 0 && (
              <Rail title="Ofertas" note="Precios rebajados por tiempo limitado">
                {offers.map((p) => <ProductCard key={p.id} p={p} />)}
              </Rail>
            )}
            {!filtering && newest.length > 3 && (
              <Rail title="Recién llegados">
                {newest.map((p) => <ProductCard key={p.id} p={p} />)}
              </Rail>
            )}

            <section className="catalog" id="catalogo">
              <div className="catalog-head">
                <div>
                  <h2>{q ? `Resultados para “${q}”` : category || "Todo el catálogo"}</h2>
                  <p className="muted small">
                    {products.length} {products.length === 1 ? "producto" : "productos"}
                    {filtering && <Link className="clear-filter" href="/">Quitar filtro</Link>}
                  </p>
                </div>
                <label className="sort">
                  <span className="muted small">Ordenar por</span>
                  <Suspense fallback={null}><SortSelect value={sort} /></Suspense>
                </label>
              </div>
              {products.length === 0 ? (
                <div className="empty">
                  <h2>No encontramos esa pieza</h2>
                  <p>Prueba con otro nombre o número de parte, o escríbenos y la buscamos por ti.</p>
                  <Link href="/" className="btn">Ver todo el catálogo</Link>
                </div>
              ) : (
                <div className="grid">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
              )}
            </section>
          </>
        )}
      </main>
      <SiteFooter />
      <WaFloat />
    </>
  );
}
