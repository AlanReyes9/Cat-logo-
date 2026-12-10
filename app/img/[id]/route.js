import { getImage } from "@/lib/db";

export async function GET(_request, { params }) {
  const { id } = await params;
  const img = await getImage(id).catch(() => null);
  if (!img) return new Response("No encontrada", { status: 404 });
  return new Response(img.body, {
    headers: {
      "Content-Type": img.mime,
      "Content-Length": String(img.body.length),
      // Cada foto tiene un id único y nunca cambia: se puede guardar en caché para siempre
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
