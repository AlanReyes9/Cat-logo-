import "@fontsource-variable/bricolage-grotesque/wdth.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./globals.css";
import { STORE_NAME } from "@/lib/format";

export const metadata = {
  title: { default: `${STORE_NAME} · Piezas electrónicas`, template: `%s · ${STORE_NAME}` },
  description: "Catálogo de piezas y componentes electrónicos con precios en RD$ y fotos reales.",
};

export const viewport = { themeColor: "#0E3B2E" };

export default function RootLayout({ children }) {
  return (
    <html lang="es-DO">
      <body>{children}</body>
    </html>
  );
}
