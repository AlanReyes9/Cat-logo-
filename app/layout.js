import "./globals.css";
import { STORE_NAME } from "@/lib/format";

export const metadata = {
  title: { default: `${STORE_NAME} · Catálogo de electrónica`, template: `%s · ${STORE_NAME}` },
  description: "Catálogo de piezas y componentes electrónicos con precios y fotos.",
};

export const viewport = { themeColor: "#0b1220" };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
