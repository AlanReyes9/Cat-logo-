import "@fontsource-variable/bricolage-grotesque/wdth.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./globals.css";
import { STORE_NAME } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION = "Catálogo de piezas y componentes electrónicos con precios en RD$ y fotos reales.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${STORE_NAME} · Piezas electrónicas`, template: `%s · ${STORE_NAME}` },
  description: DESCRIPTION,
  // Vista previa al compartir el enlace (WhatsApp, Facebook, Instagram…)
  openGraph: {
    type: "website",
    locale: "es_DO",
    siteName: STORE_NAME,
    title: `${STORE_NAME} · Piezas electrónicas`,
    description: DESCRIPTION,
    url: "/",
    images: [{ url: "/og-logo.jpg", width: 600, height: 600, type: "image/jpeg", alt: STORE_NAME }],
  },
  twitter: { card: "summary", images: ["/og-logo.jpg"] },
};

export const viewport = { themeColor: "#13284A" };

export default function RootLayout({ children }) {
  return (
    <html lang="es-DO">
      <body>{children}</body>
    </html>
  );
}
