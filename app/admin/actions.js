"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin, passwordMatches, startSession, endSession } from "@/lib/auth";
import { upsertProduct, deleteProductById, setActive, deleteImages, cleanupOrphanImages, setSetting } from "@/lib/db";
import { normalizePhone, socialUrl } from "@/lib/format";

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function login(_prev, formData) {
  if (!process.env.ADMIN_PASSWORD) return { error: "Configura la variable ADMIN_PASSWORD en Vercel." };
  if (!passwordMatches(formData.get("password"))) return { error: "Contraseña incorrecta." };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

function text(formData, key, max = 5000) {
  const v = String(formData.get(key) ?? "").trim();
  return v ? v.slice(0, max) : null;
}

function num(formData, key) {
  const raw = String(formData.get(key) ?? "").replace(/,/g, "").trim();
  if (raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : NaN;
}

export async function saveProduct(_prev, formData) {
  await requireAdmin();
  const id = formData.get("id") ? Number(formData.get("id")) : null;

  let images = [];
  try {
    images = JSON.parse(String(formData.get("images") || "[]"))
      .filter((u) => typeof u === "string" && (/^https?:\/\//.test(u) || u.startsWith("/img/")))
      .slice(0, 20);
  } catch {
    return { error: "Lista de fotos inválida." };
  }

  const product = {
    name: text(formData, "name", 200),
    sku: text(formData, "sku", 100),
    brand: text(formData, "brand", 100),
    category: text(formData, "category", 100),
    description: text(formData, "description"),
    specs: text(formData, "specs"),
    price: num(formData, "price"),
    compare_price: num(formData, "compare_price"),
    stock: num(formData, "stock") ?? 0,
    images,
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
  };

  if (!product.name) return { error: "El nombre es obligatorio." };
  if (product.price == null || Number.isNaN(product.price) || product.price < 0) return { error: "Escribe un precio válido." };
  if (Number.isNaN(product.compare_price)) return { error: "El precio anterior no es válido." };
  if (Number.isNaN(product.stock)) return { error: "El stock no es válido." };
  product.stock = Math.max(0, Math.trunc(product.stock));

  let removed = [];
  try {
    const previous = JSON.parse(String(formData.get("original_images") || "[]"));
    removed = previous.filter((u) => !images.includes(u));
  } catch {}

  let newId;
  try {
    newId = await upsertProduct(id, product);
  } catch (e) {
    return { error: "No se pudo guardar: " + e.message };
  }

  await deleteImages(removed).catch(() => {});
  await cleanupOrphanImages().catch(() => {});

  revalidatePath("/", "layout");
  redirect(`/admin?ok=${id ? "editado" : "creado"}&id=${newId}`);
}

export async function deleteProduct(formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const images = await deleteProductById(id);
  await deleteImages(images).catch(() => {});
  revalidatePath("/", "layout");
  redirect("/admin?ok=eliminado");
}

export async function toggleActive(formData) {
  await requireAdmin();
  await setActive(Number(formData.get("id")), formData.get("active") === "true");
  revalidatePath("/", "layout");
}

export async function saveSettings(_prev, formData) {
  await requireAdmin();
  const raw = String(formData.get("whatsapp") ?? "").trim();
  const number = normalizePhone(raw);
  if (raw && (number.length < 8 || number.length > 15)) {
    return { error: "Ese número de WhatsApp no parece válido. Escríbelo con el código de país, por ejemplo 1 809 555 1234." };
  }
  const facebook = socialUrl("facebook", formData.get("facebook"));
  if (facebook === null) return { error: "Revisa el enlace de Facebook. Pega el enlace de tu página, por ejemplo facebook.com/aelectronic." };
  const instagram = socialUrl("instagram", formData.get("instagram"));
  if (instagram === null) return { error: "Revisa el usuario de Instagram. Escríbelo como @aelectronic o pega el enlace del perfil." };

  try {
    await setSetting("whatsapp", number);
    await setSetting("facebook", facebook);
    await setSetting("instagram", instagram);
  } catch (e) {
    return { error: "No se pudo guardar: " + e.message };
  }
  revalidatePath("/", "layout");
  return { ok: "Datos guardados. Ya se ven en el catálogo.", values: { whatsapp: number, facebook, instagram } };
}
