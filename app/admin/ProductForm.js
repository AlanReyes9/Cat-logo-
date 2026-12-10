"use client";
import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { saveProduct } from "./actions";

const CATEGORIES = [
  "Resistencias", "Capacitores", "Semiconductores", "Circuitos integrados", "Microcontroladores",
  "Sensores", "Módulos", "Conectores", "Cables", "Fuentes de poder", "Baterías", "Displays",
  "Motores", "Herramientas", "Refacciones", "Accesorios",
];

/** Reduce la foto (máx. 1600 px, WebP) para que ocupe poco espacio en la base de datos. */
async function compress(file) {
  if (file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const blob = await new Promise((res) => canvas.toBlob(res, "image/webp", 0.82));
  if (blob && blob.type === "image/webp") return blob;
  return await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.85));
}

async function uploadImage(file) {
  const data = await compress(file);
  const body = new FormData();
  body.append("file", data, file.name);
  const res = await fetch("/api/images", { method: "POST", body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Error ${res.status}`);
  return json.url;
}

export default function ProductForm({ product }) {
  const p = product ?? { active: true, images: [], stock: 0 };
  const [state, action, pending] = useActionState(saveProduct, null);
  const [images, setImages] = useState(p.images ?? []);
  const [uploading, setUploading] = useState(0);
  const [upErr, setUpErr] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const fileRef = useRef(null);

  async function onFiles(files) {
    setUpErr("");
    const list = Array.from(files || []);
    if (!list.length) return;
    setUploading((n) => n + list.length);
    // Una por una para conservar el orden en que se eligieron
    for (const file of list) {
      try {
        const url = await uploadImage(file);
        setImages((prev) => [...prev, url]);
      } catch (e) {
        setUpErr(`No se pudo subir ${file.name}: ${e.message}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  function addUrl() {
    const u = urlInput.trim();
    if (!/^https?:\/\/\S+$/.test(u)) { setUpErr("Pega un enlace válido que empiece con http(s)://"); return; }
    setImages((prev) => [...prev, u]);
    setUrlInput("");
    setUpErr("");
  }

  const move = (i, d) => setImages((prev) => {
    const j = i + d;
    if (j < 0 || j >= prev.length) return prev;
    const next = [...prev];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });
  const makeCover = (i) => setImages((prev) => [prev[i], ...prev.filter((_, k) => k !== i)]);
  const remove = (i) => setImages((prev) => prev.filter((_, k) => k !== i));

  return (
    <form action={action} className="product-form">
      {p.id && <input type="hidden" name="id" value={p.id} />}
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="original_images" value={JSON.stringify(p.images ?? [])} />

      <div className="form-grid">
        <section className="panel">
          <h2>Información</h2>
          <label className="field"><span>Nombre *</span>
            <input name="name" required maxLength={200} defaultValue={p.name ?? ""} placeholder="Ej. Arduino Nano V3 ATmega328P" />
          </label>
          <div className="row3">
            <label className="field"><span>Categoría</span>
              <input name="category" list="cats" maxLength={100} defaultValue={p.category ?? ""} placeholder="Elige o escribe" />
              <datalist id="cats">{CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
            </label>
            <label className="field"><span>Marca</span>
              <input name="brand" maxLength={100} defaultValue={p.brand ?? ""} />
            </label>
            <label className="field"><span>No. de parte / SKU</span>
              <input name="sku" maxLength={100} defaultValue={p.sku ?? ""} />
            </label>
          </div>
          <label className="field"><span>Descripción</span>
            <textarea name="description" rows={5} defaultValue={p.description ?? ""} placeholder="Para qué sirve, compatibilidad, qué incluye…" />
          </label>
          <label className="field"><span>Especificaciones <small className="muted">(una por línea, formato “Clave: valor”)</small></span>
            <textarea name="specs" rows={5} defaultValue={p.specs ?? ""} placeholder={"Voltaje: 5V\nCorriente máx.: 500 mA\nEncapsulado: DIP-28"} />
          </label>
        </section>

        <section className="panel">
          <h2>Precio y existencia</h2>
          <div className="row2">
            <label className="field"><span>Precio *</span>
              <input name="price" type="number" inputMode="decimal" step="0.01" min="0" required defaultValue={p.price ?? ""} placeholder="0.00" />
            </label>
            <label className="field"><span>Precio anterior</span>
              <input name="compare_price" type="number" inputMode="decimal" step="0.01" min="0" defaultValue={p.compare_price ?? ""} placeholder="Opcional, para mostrar oferta" />
            </label>
          </div>
          <label className="field"><span>Stock</span>
            <input name="stock" type="number" inputMode="numeric" step="1" min="0" defaultValue={p.stock ?? 0} />
          </label>
          <label className="check"><input type="checkbox" name="active" defaultChecked={p.active} /> Visible en el catálogo</label>
          <label className="check"><input type="checkbox" name="featured" defaultChecked={p.featured} /> Destacado (aparece primero)</label>

          <h2 className="mt">Fotos <small className="muted">({images.length})</small></h2>
          <div className="img-grid">
            {images.map((src, i) => (
              <div key={src + i} className="img-item">
                <img src={src} alt={`Foto ${i + 1}`} />
                {i === 0 && <span className="tag cover">Portada</span>}
                <div className="img-actions">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="Mover a la izquierda">◀</button>
                  {i !== 0 && <button type="button" onClick={() => makeCover(i)} title="Usar como portada">★</button>}
                  <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} title="Mover a la derecha">▶</button>
                  <button type="button" onClick={() => remove(i)} className="danger" title="Quitar">✕</button>
                </div>
              </div>
            ))}
            {Array.from({ length: uploading }).map((_, i) => <div key={"up" + i} className="img-item loading">Subiendo…</div>)}
          </div>

          <label className="dropzone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}>
              <input ref={fileRef} type="file" accept="image/*" multiple onChange={(e) => onFiles(e.target.files)} hidden />
              <b>📷 Subir fotos</b>
              <span className="muted small">Toca para elegir de tu galería o tomar una foto · se optimizan automáticamente</span>
            </label>
          <div className="url-add">
            <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="…o pega el enlace de una imagen"
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }} />
            <button type="button" className="btn-ghost" onClick={addUrl}>Agregar</button>
          </div>
          {upErr && <p className="error">{upErr}</p>}
        </section>
      </div>

      {state?.error && <p className="error">{state.error}</p>}
      <div className="form-actions">
        <Link href="/admin" className="btn-ghost">Cancelar</Link>
        <button className="btn" disabled={pending || uploading > 0}>
          {pending ? "Guardando…" : uploading > 0 ? "Esperando fotos…" : p.id ? "Guardar cambios" : "Crear producto"}
        </button>
      </div>
    </form>
  );
}
