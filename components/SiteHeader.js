import Link from "next/link";
import { STORE_NAME } from "@/lib/format";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden>⚡</span>
          <span>{STORE_NAME}</span>
        </Link>
        <nav className="header-nav">
          <Link href="/">Catálogo</Link>
        </nav>
      </div>
    </header>
  );
}
