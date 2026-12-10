import Link from "next/link";
export default function NotFound() {
  return (
    <main className="wrap main center">
      <h1>No encontrado</h1>
      <p className="muted">El producto no existe o ya no está disponible.</p>
      <Link className="btn" href="/">Volver al catálogo</Link>
    </main>
  );
}
