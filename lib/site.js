/** Dirección pública de la tienda; se usa para los enlaces que leen WhatsApp, Facebook, etc. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://aelectronic.duckdns.org").replace(/\/$/, "");
