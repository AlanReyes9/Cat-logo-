const currency = process.env.NEXT_PUBLIC_CURRENCY || "MXN";
const fmt = new Intl.NumberFormat("es-MX", { style: "currency", currency });

export function money(n) {
  return fmt.format(Number(n) || 0);
}

export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "ElectroPartes";
export const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP || "").replace(/\D/g, "");
