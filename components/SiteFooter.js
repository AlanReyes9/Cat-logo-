import Link from "next/link";
import { STORE_NAME, formatPhone, waLink } from "@/lib/format";
import { getContacts } from "@/lib/db";
import Logo from "./Logo";

export default async function SiteFooter() {
  const { wa, facebook, instagram } = await getContacts();
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <div>
          <strong className="footer-brand"><Logo className="footer-mark" />{STORE_NAME}</strong>
          <p>Piezas y componentes electrónicos en República Dominicana. Precios en pesos dominicanos (RD$).</p>
        </div>
        <nav className="footer-links" aria-label="Enlaces">
          <Link href="/">Catálogo</Link>
          {wa && <a href={waLink(wa)} target="_blank" rel="noopener noreferrer">WhatsApp {formatPhone(wa)}</a>}
          {facebook && <a href={facebook} target="_blank" rel="noopener noreferrer">Facebook</a>}
          {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}
        </nav>
      </div>
      <div className="wrap footer-legal">© {new Date().getFullYear()} {STORE_NAME}</div>
    </footer>
  );
}
