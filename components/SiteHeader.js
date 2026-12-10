import Link from "next/link";
import { STORE_NAME, waLink } from "@/lib/format";
import { getWhatsApp } from "@/lib/db";
import WaIcon from "./WaIcon";

export default async function SiteHeader({ q = "" }) {
  const wa = await getWhatsApp();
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
        {wa && (
          <a className="header-wa" href={waLink(wa, "Hola, tengo una consulta.")} target="_blank" rel="noopener noreferrer">
            <WaIcon /> <span className="hide-sm">Escríbenos</span>
          </a>
        )}
      </div>
    </header>
  );
}
