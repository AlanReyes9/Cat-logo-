import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Gallery from "@/components/Gallery";
import ProductCard from "@/components/ProductCard";
import Rail from "@/components/Rail";
import { WaIcon } from "@/components/SiteHeader";
import { getProduct, getRelated, hasDatabase } from "@/lib/db";
import { money, discountPct, WHATSAPP } from "@/lib/format";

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
  const related = await getRelated(p, 10);
  const discount = discountPct(p);
  const specs = (p.specs || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const idx = l.indexOf(":");
    return idx > 0 ? [l.slice(0, idx).trim(), l.slice(idx + 1).trim()] : [l, ""];
  });
  const waText = encodeURIComponent(`Hola, me interesa: ${p.name}${p.sku ? ` (${p.sku})` : ""} — ${money(p.price)}`);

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
            {WHATSAPP && (
              <a className="btn btn-wa" href={`https://wa.me/${WHATSAPP}?text=${waText}`} target="_blank" rel="noopener noreferrer">
                <WaIcon /> Pedir por WhatsApp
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
        {WHATSAPP && (
          <a className="btn btn-wa" href={`https://wa.me/${WHATSAPP}?text=${waText}`} target="_blank" rel="noopener noreferrer">
            <WaIcon /> Pedir
          </a>
        )}
      </div>
      <SiteFooter />
    </>
  );
}
