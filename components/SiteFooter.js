import { STORE_NAME, WHATSAPP } from "@/lib/format";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <span>© {new Date().getFullYear()} {STORE_NAME}</span>
        {WHATSAPP && (
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">
            Escríbenos por WhatsApp
          </a>
        )}
      </div>
    </footer>
  );
}
