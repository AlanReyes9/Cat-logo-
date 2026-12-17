import Link from "next/link";
import { STORE_NAME, waLink } from "@/lib/format";
import { getContacts } from "@/lib/db";
import WaIcon from "./WaIcon";
import Logo from "./Logo";
import { FbIcon, IgIcon } from "./SocialIcons";

export default async function SiteHeader({ q = "" }) {
  const { wa, facebook, instagram } = await getContacts();
  const ext = { target: "_blank", rel: "noopener noreferrer" };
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
        {(wa || facebook || instagram) && (
          <nav className="header-social" aria-label="Contacto y redes sociales">
            {facebook && <a className="social-btn" href={facebook} {...ext} aria-label="Facebook" title="Facebook"><FbIcon /></a>}
            {instagram && <a className="social-btn" href={instagram} {...ext} aria-label="Instagram" title="Instagram"><IgIcon /></a>}
            {wa && (
              <a className="header-wa" href={waLink(wa, "Hola, tengo una consulta.")} {...ext} aria-label="WhatsApp">
                <WaIcon /> <span className="hide-sm">Escríbenos</span>
              </a>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
