import { redirect } from "next/navigation";
import AdminHeader from "../../AdminHeader";
import ProductForm from "../../ProductForm";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuevo producto", robots: { index: false } };

export default async function NewProductPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <>
      <AdminHeader />
      <main className="wrap main">
        <h1>Nuevo producto</h1>
        <ProductForm blobReady={Boolean(process.env.BLOB_READ_WRITE_TOKEN)} />
      </main>
    </>
  );
}
