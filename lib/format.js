const currency = process.env.NEXT_PUBLIC_CURRENCY || "DOP";
// es-DO muestra el peso dominicano como “RD$1,234.50”
const fmt = new Intl.NumberFormat("es-DO", { style: "currency", currency, minimumFractionDigits: 2 });

export function money(n) {
  return fmt.format(Number(n) || 0);
}

export function discountPct(p) {
  return p.compare_price && p.compare_price > p.price ? Math.round((1 - p.price / p.compare_price) * 100) : 0;
}

export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "A Electronic";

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

const SOCIAL = {
  facebook: { base: "https://www.facebook.com/", hosts: ["facebook.com", "fb.com", "fb.me"] },
  instagram: { base: "https://www.instagram.com/", hosts: ["instagram.com", "instagr.am"] },
};

/**
 * Convierte lo que escriba el administrador en el enlace de su página.
 * Acepta el enlace completo, "facebook.com/mitienda", "@mitienda" o solo "mitienda".
 * Devuelve "" si está vacío y null si no es válido.
 */
export function socialUrl(kind, input) {
  const cfg = SOCIAL[kind];
  let v = String(input || "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v) || cfg.hosts.some((h) => v.toLowerCase().replace(/^www\.|^m\./, "").startsWith(h))) {
    try {
      const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
      const host = u.hostname.toLowerCase().replace(/^(www|m|web)\./, "");
      if (!cfg.hosts.includes(host)) return null;
      if (u.pathname === "/" || !u.pathname) return null;
      u.protocol = "https:";
      // Quita parámetros de rastreo (?mibextid=…, ?igsh=…), salvo el id de perfiles sin nombre
      const id = u.searchParams.get("id");
      u.search = id ? `?id=${id}` : "";
      u.hash = "";
      return u.toString();
    } catch {
      return null;
    }
  }
  v = v.replace(/^@/, "");
  return /^[A-Za-z0-9._-]{2,80}$/.test(v) ? cfg.base + v : null;
}

/** Muestra "@usuario" a partir del enlace guardado. */
export function socialHandle(url) {
  try {
    const u = new URL(url);
    const id = u.searchParams.get("id");
    const part = u.pathname.split("/").filter(Boolean)[0];
    return id ? url : part && part !== "profile.php" ? `@${part}` : url;
  } catch {
    return url;
  }
}
