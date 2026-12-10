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

/**
 * Convierte lo que escriba el administrador en un número válido para wa.me.
 * Acepta "809-555-1234", "+1 (829) 555 1234", etc. Los números dominicanos de
 * 10 dígitos (809/829/849) reciben el código de país 1 automáticamente.
 */
export function normalizePhone(input) {
  let d = String(input || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 10 && /^(809|829|849)/.test(d)) d = "1" + d;
  return d;
}

export function formatPhone(d) {
  if (/^1(809|829|849)\d{7}$/.test(d)) return `+1 ${d.slice(1, 4)}-${d.slice(4, 7)}-${d.slice(7)}`;
  return d ? `+${d}` : "";
}

export function waLink(number, text) {
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
