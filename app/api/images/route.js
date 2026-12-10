import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { saveImage } from "@/lib/db";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX_BYTES = 3 * 1024 * 1024; // las fotos se comprimen en el navegador antes de subir

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  let file;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return NextResponse.json({ error: "Archivo inválido" }, { status: 400 });
  }
  if (!file || typeof file === "string") return NextResponse.json({ error: "Falta el archivo" }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Formato no permitido" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "La foto pesa más de 3 MB" }, { status: 400 });
  try {
    const url = await saveImage(file.type, new Uint8Array(await file.arrayBuffer()));
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
