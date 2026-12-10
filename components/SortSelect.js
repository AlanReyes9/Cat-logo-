"use client";
import { useRouter, useSearchParams } from "next/navigation";

/** Selector de orden que se aplica al instante (sin botón “Aplicar”). */
export default function SortSelect({ value }) {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <select
      name="orden"
      defaultValue={value}
      aria-label="Ordenar productos"
      onChange={(e) => {
        const u = new URLSearchParams(params.toString());
        if (e.target.value) u.set("orden", e.target.value); else u.delete("orden");
        const s = u.toString();
        router.push(s ? `/?${s}` : "/");
      }}
    >
      <option value="">Relevancia</option>
      <option value="precio-asc">Precio: menor a mayor</option>
      <option value="precio-desc">Precio: mayor a menor</option>
      <option value="nombre">Nombre</option>
    </select>
  );
}
