import Link from "next/link";
import { logout } from "./actions";
import { STORE_NAME } from "@/lib/format";
import Logo from "@/components/Logo";

export default function AdminHeader() {
  return (
    <header className="site-header admin">
      <div className="wrap header-row">
        <Link href="/admin" className="brand"><Logo className="brand-mark" /><span>{STORE_NAME} <span className="hide-sm">· </span><small className="admin-badge">Admin</small></span></Link>
        <nav className="header-nav">
          <Link href="/admin">Productos</Link>
          <Link href="/admin/productos/nuevo">+ Nuevo</Link>
          <Link href="/admin/ajustes">Contacto</Link>
          <Link href="/" target="_blank">Catálogo ↗</Link>
          <form action={logout}><button className="linklike">Salir</button></form>
        </nav>
      </div>
    </header>
  );
}
