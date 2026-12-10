import Link from "next/link";
import { money } from "@/lib/format";

export default function ProductCard({ p }) {
  const cover = p.images[0];
  const discount = p.compare_price && p.compare_price > p.price
    ? Math.round((1 - p.price / p.compare_price) * 100) : 0;
  return (
    <Link href={`/producto/${p.id}`} className="card">
      <div className="card-img">
        {cover ? <img src={cover} alt={p.name} loading="lazy" /> : <div className="no-img">Sin foto</div>}
        {discount > 0 && <span className="tag tag-sale">-{discount}%</span>}
        {p.images.length > 1 && <span className="tag tag-count">{p.images.length} fotos</span>}
      </div>
      <div className="card-body">
        {p.category && <span className="card-cat">{p.category}</span>}
        <h3 className="card-title">{p.name}</h3>
        {(p.brand || p.sku) && <p className="card-meta">{[p.brand, p.sku].filter(Boolean).join(" · ")}</p>}
        <div className="card-foot">
          <div>
            <span className="price">{money(p.price)}</span>
            {discount > 0 && <span className="price-old">{money(p.compare_price)}</span>}
          </div>
          <span className={p.stock > 0 ? "stock in" : "stock out"}>{p.stock > 0 ? "Disponible" : "Agotado"}</span>
        </div>
      </div>
    </Link>
  );
}
