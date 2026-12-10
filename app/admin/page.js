import Link from "next/link";
import { redirect } from "next/navigation";
import AdminHeader from "./AdminHeader";
import SetupNotice from "@/components/SetupNotice";
import { isAdmin } from "@/lib/auth";
import { hasDatabase, listAllProducts } from "@/lib/db";
import { money } from "@/lib/format";
import { deleteProduct, toggleActive } from "./actions";
import ConfirmButton from "./ConfirmButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Productos", robots: { index: false } };

const MSG = { creado: "Producto creado.", editado: "Cambios guardados.", eliminado: "Producto eliminado." };

export default async function AdminPage({ searchParams }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const sp = await searchParams;
  let products = [], error = null;
  if (hasDatabase()) {
    try { products = await listAllProducts(); } catch (e) { error = e.message; }
  }
  const blobReady = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  return (
    <>
      <AdminHeader />
      <main className="wrap main">
        {sp.ok && MSG[sp.ok] && <p className="flash">{MSG[sp.ok]}</p>}
        {!blobReady && (
          <p className="warn small">Para subir fotos desde tu equipo conecta un <b>Blob store</b> al proyecto en Vercel (Storage → Blob). Mientras tanto puedes pegar enlaces de imágenes.</p>
        )}
        {!hasDatabase() || error ? <SetupNotice error={error} /> : (
          <>
            <div className="admin-top">
              <h1>Productos <small className="muted">({products.length})</small></h1>
              <Link className="btn" href="/admin/productos/nuevo">+ Agregar producto</Link>
            </div>
            {products.length === 0 ? (
              <div className="empty"><p>Aún no hay productos. Agrega el primero.</p></div>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Foto</th><th>Producto</th><th>Categoría</th><th className="r">Precio</th><th className="r">Stock</th><th>Estado</th><th></th></tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} className={p.active ? "" : "inactive"}>
                        <td>{p.images[0] ? <img className="mini" src={p.images[0]} alt="" /> : <div className="mini no-img" />}</td>
                        <td>
                          <Link href={`/admin/productos/${p.id}`}><b>{p.name}</b></Link>
                          <div className="muted small">{[p.brand, p.sku].filter(Boolean).join(" · ")} · {p.images.length} foto(s){p.featured ? " · ★ destacado" : ""}</div>
                        </td>
                        <td>{p.category || <span className="muted">—</span>}</td>
                        <td className="r">{money(p.price)}</td>
                        <td className="r">{p.stock}</td>
                        <td>
                          <form action={toggleActive}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="active" value={String(!p.active)} />
                            <button className={p.active ? "pill on" : "pill off"} title="Cambiar visibilidad">{p.active ? "Visible" : "Oculto"}</button>
                          </form>
                        </td>
                        <td className="actions">
                          <Link href={`/admin/productos/${p.id}`} className="btn-ghost small">Editar</Link>
                          {p.active && <Link href={`/producto/${p.id}`} target="_blank" className="btn-ghost small">Ver</Link>}
                          <form action={deleteProduct}>
                            <input type="hidden" name="id" value={p.id} />
                            <ConfirmButton message={`¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`} className="btn-ghost small danger">Eliminar</ConfirmButton>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
