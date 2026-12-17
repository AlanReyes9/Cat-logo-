import sharp from "sharp";
import { getProduct, getImage, imageIdFromUrl, hasDatabase } from "@/lib/db";

export const runtime = "nodejs";

const SIZE = 600;

/** Lee los bytes de la portada del producto, sea una foto guardada en la base de datos o un enlace externo. */
async function coverBytes(url) {
  const id = imageIdFromUrl(url);
  if (id) return (await getImage(id))?.body ?? null;
  if (/^https?:\/\//.test(url)) {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  }
  return null;
}

/**
 * Vista previa del producto para WhatsApp y redes: su foto de portada en JPEG
 * cuadrado de 600 px con fondo blanco (WhatsApp no siempre muestra WebP).
 */
export async function GET(request, { params }) {
  const { id } = await params;
  const fallback = () => Response.redirect(new URL("/og-logo.jpg", request.url), 302);
  if (!hasDatabase()) return fallback();
  try {
    const p = await getProduct(id, { onlyActive: true });
    if (!p?.images[0]) return fallback();
    const bytes = await coverBytes(p.images[0]);
    if (!bytes) return fallback();
    const jpeg = await sharp(bytes, { animated: false })
      .rotate()
      .resize(SIZE, SIZE, { fit: "contain", background: "#ffffff" })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    return new Response(jpeg, {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(jpeg.length),
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
    });
  } catch {
    return fallback();
  }
}
