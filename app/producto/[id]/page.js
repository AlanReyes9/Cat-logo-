import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Gallery from "@/components/Gallery";
import ProductCard from "@/components/ProductCard";
import { getProduct, getRelated, hasDatabase } from "@/lib/db";
import { money, WHATSAPP } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  if (!hasDatabase()) return {};
  const p = await getProduct(id, { onlyActive: true }).catch(() => null);
  if (!p) return { title: "Producto no encontrado" };
  return {
    title: p.name,
    description: p.description?.slice(0, 160) || `${p.name} — ${money(p.price)}`,
    openGraph: { images: p.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  if (!hasDatabase()) notFound();
  const p = await getProduct(id, { onlyActive: true });
  if (!p) notFound();
  const related = await getRelated(p);
  const discount = p.compare_price && p.compare_price > p.price ? Math.round((1 - p.price / p.compare_price) * 100) : 0;
  const specs = (p.specs || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const idx = l.indexOf(":");
    return idx > 0 ? [l.slice(0, idx).trim(), l.slice(idx + 1).trim()] : [l, ""];
  });
  const waText = encodeURIComponent(`Hola, me interesa: ${p.name}${p.sku ? ` (${p.sku})` : ""} — ${money(p.price)}`);

  return (
    <>
      <SiteHeader />
      <main className="wrap main has-buybar">
        <nav className="crumbs">
          <Link href="/">Catálogo</Link>
          {p.category && <> / <Link href={`/?cat=${encodeURIComponent(p.category)}`}>{p.category}</Link></>}
          {" "}/ <span className="crumb-current">{p.name}</span>
        </nav>

        <div className="detail">
          <Gallery images={p.images} name={p.name} />
          <div className="detail-info">
            {p.category && <span className="card-cat">{p.category}</span>}
            <h1>{p.name}</h1>
            {(p.brand || p.sku) && (
              <p className="muted">
                {p.brand && <>Marca: <b>{p.brand}</b></>}
                {p.brand && p.sku && " · "}
                {p.sku && <>No. de parte: <b>{p.sku}</b></>}
              </p>
            )}
            <div className="detail-price">
              <span className="price big">{money(p.price)}</span>
              {discount > 0 && <><span className="price-old">{money(p.compare_price)}</span><span className="tag tag-sale static">-{discount}%</span></>}
            </div>
            <p className={p.stock > 0 ? "stock in" : "stock out"}>
              {p.stock > 0 ? `Disponible · ${p.stock} en existencia` : "Agotado por el momento"}
            </p>
            {WHATSAPP && (
              <a className="btn btn-wa" href={`https://wa.me/${WHATSAPP}?text=${waText}`} target="_blank" rel="noopener noreferrer">
                Pedir por WhatsApp
              </a>
            )}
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
          <section className="related">
            <h2>También te puede interesar</h2>
            <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
          </section>
        )}
      </main>
      <div className="buybar">
        <div>
          <span className="price">{money(p.price)}</span>
          <span className={p.stock > 0 ? "stock in" : "stock out"}>{p.stock > 0 ? "Disponible" : "Agotado"}</span>
        </div>
        {WHATSAPP && (
          <a className="btn btn-wa" href={`https://wa.me/${WHATSAPP}?text=${waText}`} target="_blank" rel="noopener noreferrer">
            Pedir por WhatsApp
          </a>
        )}
      </div>
      <SiteFooter />
    </>
  );
}
