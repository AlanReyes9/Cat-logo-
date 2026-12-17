import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Gallery from "@/components/Gallery";
import ProductCard from "@/components/ProductCard";
import Rail from "@/components/Rail";
import WaIcon from "@/components/WaIcon";
import ShareButton from "@/components/ShareButton";
import { SITE_URL } from "@/lib/site";
import { getProduct, getRelated, hasDatabase, getWhatsApp } from "@/lib/db";
import { money, discountPct, waLink, STORE_NAME } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  if (!hasDatabase()) return {};
  const p = await getProduct(id, { onlyActive: true }).catch(() => null);
  if (!p) return { title: "Producto no encontrado" };
  const title = `${p.name} · ${money(p.price)}`;
  const description = (p.description?.replace(/\s+/g, " ").slice(0, 160)) ||
    [p.brand, p.sku && `No. de parte ${p.sku}`, p.stock > 0 ? "Disponible" : "Agotado"].filter(Boolean).join(" · ");
  // ?v= cambia cuando se edita el producto, para que WhatsApp no muestre una foto vieja
  const v = new Date(p.updated_at).getTime() || 0;
  const images = p.images.length
    ? [{ url: `/og/producto/${p.id}?v=${v}`, width: 600, height: 600, type: "image/jpeg", alt: p.name }]
    : [{ url: "/og-logo.jpg", width: 600, height: 600, type: "image/jpeg" }];
  return {
    title: p.name,
    description,
    openGraph: { type: "website", title, description, url: `/producto/${p.id}`, images },
    twitter: { card: "summary", title, description, images: images.map((i) => i.url) },
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  if (!hasDatabase()) notFound();
  const p = await getProduct(id, { onlyActive: true });
  if (!p) notFound();
  const [related, wa] = await Promise.all([getRelated(p, 10), getWhatsApp()]);
  const discount = discountPct(p);
  const specs = (p.specs || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const idx = l.indexOf(":");
    return idx > 0 ? [l.slice(0, idx).trim(), l.slice(idx + 1).trim()] : [l, ""];
  });
  const inStock = p.stock > 0;
  const ref = `${p.name}${p.sku ? ` (${p.sku})` : ""}`;
  const waHref = wa
    ? waLink(wa, inStock ? `Hola, quiero pedir: ${ref}, ${money(p.price)}.` : `Hola, ¿cuándo vuelven a tener ${ref}?`)
    : null;
  const share = {
    url: `${SITE_URL}/producto/${p.id}`,
    title: p.name,
    text: `${p.name} · ${money(p.price)} en ${STORE_NAME}`,
    image: p.images[0] || null,
    price: money(p.price),
  };

  return (
    <>
      <SiteHeader />
      <main className="wrap main has-buybar">
        <nav className="crumbs" aria-label="Ruta">
          <Link href="/">Catálogo</Link>
          {p.category && <> / <Link href={`/?cat=${encodeURIComponent(p.category)}`}>{p.category}</Link></>}
          {" "}/ <span className="crumb-current">{p.name}</span>
        </nav>

        <div className="detail">
          <Gallery images={p.images} name={p.name} />
          <div className="detail-info">
            <h1>{p.name}</h1>
            {(p.brand || p.sku) && (
              <dl className="ids">
                {p.brand && <div><dt>Marca</dt><dd>{p.brand}</dd></div>}
                {p.sku && <div><dt>No. de parte</dt><dd className="sku">{p.sku}</dd></div>}
              </dl>
            )}
            <div className="detail-price">
              <span className="price big">{money(p.price)}</span>
              {discount > 0 && <><s className="price-old">{money(p.compare_price)}</s><span className="badge badge-sale static">Ahorras {discount}%</span></>}
            </div>
            <p className={p.stock > 0 ? "stock in" : "stock out"}>
              <span className="stock-led" aria-hidden />
              {p.stock > 0 ? `Disponible, ${p.stock} en existencia` : "Agotado por el momento"}
            </p>
            <div className="detail-actions">
              {waHref && (
                <a className="btn btn-wa" href={waHref} target="_blank" rel="noopener noreferrer">
                  <WaIcon /> {inStock ? "Pedir por WhatsApp" : "Preguntar por WhatsApp"}
                </a>
              )}
              <ShareButton {...share} />
            </div>
            {p.description && (
              <section className="block">
                <h2>Descripción</h2>
                <p className="pre">{p.description}</p>
              </section>
            )}
            {specs.length > 0 && (
              <section className="block">
                <h2>Especificaciones</h2>
                <table className="specs">
                  <tbody>
                    {specs.map(([k, v], i) => (
                      <tr key={i}><th>{k}</th><td>{v}</td></tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <Rail title={`Más en ${p.category}`}>
            {related.map((r) => <ProductCard key={r.id} p={r} />)}
          </Rail>
        )}
      </main>
      <div className="buybar">
        <div>
          <span className="price">{money(p.price)}</span>
          <span className={p.stock > 0 ? "stock in" : "stock out"}><span className="stock-led" aria-hidden />{p.stock > 0 ? "Disponible" : "Agotado"}</span>
        </div>
        <div className="buybar-actions">
          <ShareButton {...share} variant="icon" />
          {waHref && (
            <a className="btn btn-wa" href={waHref} target="_blank" rel="noopener noreferrer">
              <WaIcon /> {inStock ? "Pedir" : "Preguntar"}
            </a>
          )}
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
