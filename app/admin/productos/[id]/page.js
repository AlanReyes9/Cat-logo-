import { notFound, redirect } from "next/navigation";
import AdminHeader from "../../AdminHeader";
import ProductForm from "../../ProductForm";
import { isAdmin } from "@/lib/auth";
import { getProduct } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar producto", robots: { index: false } };

export default async function EditProductPage({ params }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  return (
    <>
      <AdminHeader />
      <main className="wrap main">
        <h1>Editar producto</h1>
        <ProductForm product={product} blobReady={Boolean(process.env.BLOB_READ_WRITE_TOKEN)} />
      </main>
    </>
  );
}
