"use client";
import { useActionState, useState } from "react";
import { saveSettings } from "../actions";
import { normalizePhone, formatPhone, waLink } from "@/lib/format";

export default function SettingsForm({ initial }) {
  const [state, action, pending] = useActionState(async (prev, fd) => {
    const res = await saveSettings(prev, fd);
    if (res?.ok) setValue(res.number ? formatPhone(res.number) : "");
    return res;
  }, null);
  const [value, setValue] = useState(initial ? formatPhone(initial) : "");
  const preview = normalizePhone(value);
  const valid = preview.length >= 8 && preview.length <= 15;

  return (
    <form action={action} className="panel settings">
      <p className="muted">
        Los clientes verán un botón verde de WhatsApp en cada producto y en el catálogo. Al tocarlo se abre
        un chat con este número, con el nombre y el precio de la pieza ya escritos.
      </p>
      <label className="field">
        <span>Número de WhatsApp</span>
        <input
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="809 555 1234"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <small className="muted">
          Los números de República Dominicana (809, 829, 849) se completan solos con el +1. Para otro país, escribe el código de país primero.
        </small>
      </label>

      {value && (
        <p className={valid ? "wa-preview" : "wa-preview bad"}>
          {valid ? <>Los pedidos llegarán a <b>{formatPhone(preview)}</b>. <a href={waLink(preview, "Prueba desde el catálogo")} target="_blank" rel="noopener noreferrer">Probar el enlace</a></> : "Faltan dígitos o sobran: revisa el número."}
        </p>
      )}

      {state?.error && <p className="error">{state.error}</p>}
      {state?.ok && <p className="flash">{state.ok}</p>}

      <div className="settings-actions">
        {initial && (
          <button type="submit" name="clear" value="1" className="btn-ghost" disabled={pending}>Quitar número</button>
        )}
        <button className="btn" disabled={pending || (value && !valid)}>{pending ? "Guardando…" : "Guardar número"}</button>
      </div>
    </form>
  );
}
