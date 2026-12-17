import { redirect } from "next/navigation";
import AdminHeader from "../AdminHeader";
import SetupNotice from "@/components/SetupNotice";
import SettingsForm from "./SettingsForm";
import { isAdmin } from "@/lib/auth";
import { hasDatabase, getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contacto y redes", robots: { index: false } };

export default async function SettingsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const settings = await getSettings();
  return (
    <>
      <AdminHeader />
      <main className="wrap main narrow">
        <h1>Contacto y redes sociales</h1>
        {!hasDatabase() ? <SetupNotice /> : <SettingsForm initial={{ whatsapp: settings.whatsapp || "", facebook: settings.facebook || "", instagram: settings.instagram || "" }} />}
      </main>
    </>
  );
}
