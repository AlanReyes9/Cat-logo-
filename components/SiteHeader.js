import Link from "next/link";
import { STORE_NAME, WHATSAPP } from "@/lib/format";

export default function SiteHeader({ q = "" }) {
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label={`${STORE_NAME}, inicio`}>
          <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden>
            <rect x="7" y="7" width="18" height="18" rx="3" fill="currentColor" />
            <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M11 3v4M16 3v4M21 3v4M11 25v4M16 25v4M21 25v4M3 11h4M3 16h4M3 21h4M25 11h4M25 16h4M25 21h4" />
            </g>
          </svg>
          <span>{STORE_NAME}</span>
        </Link>
        <form className="header-search" action="/" method="get" role="search">
          <svg viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input type="search" name="q" defaultValue={q} placeholder="Busca una pieza, marca o número de parte" aria-label="Buscar en el catálogo" />
        </form>
        {WHATSAPP && (
          <a className="header-wa" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">
            <WaIcon /> <span className="hide-sm">Escríbenos</span>
          </a>
        )}
      </div>
    </header>
  );
}

export function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3Z" />
    </svg>
  );
}
