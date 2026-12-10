"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { isAdmin, passwordMatches, startSession, endSession } from "@/lib/auth";
import { upsertProduct, deleteProductById, setActive } from "@/lib/db";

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

function isBlobUrl(url) {
  try {
    return new URL(url).hostname.endsWith(".blob.vercel-storage.com");
  } catch {
    return false;
  }
}

export async function saveProduct(_prev, formData) {
  await requireAdmin();
  const id = formData.get("id") ? Number(formData.get("id")) : null;

  let images = [];
  try {
    images = JSON.parse(String(formData.get("images") || "[]"))
      .filter((u) => typeof u === "string" && /^https?:\/\//.test(u))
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
    removed = previous.filter((u) => !images.includes(u) && isBlobUrl(u));
  } catch {}

  let newId;
  try {
    newId = await upsertProduct(id, product);
  } catch (e) {
    return { error: "No se pudo guardar: " + e.message };
  }

  if (removed.length && process.env.BLOB_READ_WRITE_TOKEN) {
    await del(removed).catch(() => {});
  }

  revalidatePath("/", "layout");
  redirect(`/admin?ok=${id ? "editado" : "creado"}&id=${newId}`);
}

export async function deleteProduct(formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const images = await deleteProductById(id);
  const blobs = images.filter(isBlobUrl);
  if (blobs.length && process.env.BLOB_READ_WRITE_TOKEN) await del(blobs).catch(() => {});
  revalidatePath("/", "layout");
  redirect("/admin?ok=eliminado");
}

export async function toggleActive(formData) {
  await requireAdmin();
  await setActive(Number(formData.get("id")), formData.get("active") === "true");
  revalidatePath("/", "layout");
}
