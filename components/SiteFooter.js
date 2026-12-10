import Link from "next/link";
import { STORE_NAME, WHATSAPP } from "@/lib/format";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <div>
          <strong className="footer-brand">{STORE_NAME}</strong>
          <p>Piezas y componentes electrónicos en República Dominicana. Precios en pesos dominicanos (RD$).</p>
        </div>
        <nav className="footer-links" aria-label="Enlaces">
          <Link href="/">Catálogo</Link>
          {WHATSAPP && <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
        </nav>
      </div>
      <div className="wrap footer-legal">© {new Date().getFullYear()} {STORE_NAME}</div>
    </footer>
  );
}
