import Link from "next/link";
import { money, discountPct } from "@/lib/format";

export default function ProductCard({ p }) {
  const [cover, second] = p.images;
  const discount = discountPct(p);
  const out = p.stock <= 0;
  return (
    <Link href={`/producto/${p.id}`} className={out ? "card is-out" : "card"}>
      <div className="card-img">
        {cover ? (
          <>
            <img src={cover} alt={p.name} loading="lazy" />
            {second && <img src={second} alt="" loading="lazy" className="card-img-alt" />}
          </>
        ) : <div className="no-img">Sin foto</div>}
        {discount > 0 && <span className="badge badge-sale">-{discount}%</span>}
        {out && <span className="badge badge-out">Agotado</span>}
      </div>
      <div className="card-body">
        <h3 className="card-title">{p.name}</h3>
        {(p.brand || p.sku) && <p className="card-meta">{p.brand}{p.brand && p.sku ? ", " : ""}{p.sku && <span className="sku">{p.sku}</span>}</p>}
        <p className="card-price">
          <span className="price">{money(p.price)}</span>
          {discount > 0 && <s className="price-old">{money(p.compare_price)}</s>}
        </p>
      </div>
    </Link>
  );
}
