const currency = process.env.NEXT_PUBLIC_CURRENCY || "DOP";
// es-DO muestra el peso dominicano como “RD$1,234.50”
const fmt = new Intl.NumberFormat("es-DO", { style: "currency", currency, minimumFractionDigits: 2 });

export function money(n) {
  return fmt.format(Number(n) || 0);
}

export function discountPct(p) {
  return p.compare_price && p.compare_price > p.price ? Math.round((1 - p.price / p.compare_price) * 100) : 0;
}

export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "ElectroPartes";
export const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP || "").replace(/\D/g, "");
