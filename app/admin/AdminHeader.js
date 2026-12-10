import Link from "next/link";
import { logout } from "./actions";
import { STORE_NAME } from "@/lib/format";

export default function AdminHeader() {
  return (
    <header className="site-header admin">
      <div className="wrap header-row">
        <Link href="/admin" className="brand"><span className="brand-mark" aria-hidden>⚙</span><span>{STORE_NAME} <span className="hide-sm">· </span><small className="admin-badge">Admin</small></span></Link>
        <nav className="header-nav">
          <Link href="/admin">Productos</Link>
          <Link href="/admin/productos/nuevo">+ Nuevo</Link>
          <Link href="/admin/ajustes">WhatsApp</Link>
          <Link href="/" target="_blank">Catálogo ↗</Link>
          <form action={logout}><button className="linklike">Salir</button></form>
        </nav>
      </div>
    </header>
  );
}
