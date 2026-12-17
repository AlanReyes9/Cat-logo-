import Link from "next/link";
import { STORE_NAME, waLink } from "@/lib/format";
import { getWhatsApp } from "@/lib/db";
import WaIcon from "./WaIcon";
import Logo from "./Logo";

export default async function SiteHeader({ q = "" }) {
  const wa = await getWhatsApp();
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label={`${STORE_NAME}, inicio`}>
          <Logo className="brand-mark" />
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
