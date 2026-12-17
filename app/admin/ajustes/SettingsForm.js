"use client";
import { useActionState, useState } from "react";
import { saveSettings } from "../actions";
import { normalizePhone, formatPhone, waLink, socialUrl, socialHandle } from "@/lib/format";
import WaIcon from "@/components/WaIcon";
import { FbIcon, IgIcon } from "@/components/SocialIcons";

function Preview({ url, bad }) {
  if (url === "") return null;
  if (url === null) return <p className="wa-preview bad">{bad}</p>;
  return (
    <p className="wa-preview">
      Enlace: <a href={url} target="_blank" rel="noopener noreferrer">{socialHandle(url)}</a>
    </p>
  );
}

export default function SettingsForm({ initial }) {
  const [wa, setWa] = useState(initial.whatsapp ? formatPhone(initial.whatsapp) : "");
  const [fb, setFb] = useState(initial.facebook);
  const [ig, setIg] = useState(initial.instagram ? socialHandle(initial.instagram) : "");
  const [state, action, pending] = useActionState(async (prev, fd) => {
    const res = await saveSettings(prev, fd);
    if (res?.ok) {
      setWa(res.values.whatsapp ? formatPhone(res.values.whatsapp) : "");
      setFb(res.values.facebook);
      setIg(res.values.instagram ? socialHandle(res.values.instagram) : "");
    }
    return res;
  }, null);

  const phone = normalizePhone(wa);
  const waValid = !wa || (phone.length >= 8 && phone.length <= 15);
  const fbUrl = socialUrl("facebook", fb);
  const igUrl = socialUrl("instagram", ig);
  const canSave = waValid && fbUrl !== null && igUrl !== null;

  return (
    <form action={action} className="panel settings">
      <p className="muted">
        Esto aparece arriba en el catálogo, junto al logo, y en el pie de página. Deja un campo vacío para que no se muestre.
      </p>

      <label className="field">
        <span className="field-icon"><WaIcon /> WhatsApp para pedidos</span>
        <input name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="809 555 1234" value={wa} onChange={(e) => setWa(e.target.value)} />
        <small className="muted">
          Los números de República Dominicana (809, 829, 849) llevan el +1 automáticamente. Los botones “Pedir” de cada producto escriben a este número.
        </small>
      </label>
      {wa && (
        <p className={waValid ? "wa-preview" : "wa-preview bad"}>
          {waValid
            ? <>Los pedidos llegarán a <b>{formatPhone(phone)}</b>. <a href={waLink(phone, "Prueba desde el catálogo")} target="_blank" rel="noopener noreferrer">Probar el enlace</a></>
            : "Faltan dígitos o sobran: revisa el número."}
        </p>
      )}

      <label className="field">
        <span className="field-icon"><FbIcon /> Facebook</span>
        <input name="facebook" type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="facebook.com/aelectronic" value={fb} onChange={(e) => setFb(e.target.value)} />
        <small className="muted">Pega el enlace de tu página o escribe solo el nombre de usuario.</small>
      </label>
      <Preview url={fbUrl} bad="Ese enlace no es de Facebook. Cópialo desde tu página." />

      <label className="field">
        <span className="field-icon"><IgIcon /> Instagram</span>
        <input name="instagram" type="text" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="@aelectronic" value={ig} onChange={(e) => setIg(e.target.value)} />
        <small className="muted">Escribe tu usuario con o sin @, o pega el enlace del perfil.</small>
      </label>
      <Preview url={igUrl} bad="Ese usuario no es válido: usa solo letras, números, puntos y guiones bajos." />

      {state?.error && <p className="error">{state.error}</p>}
      {state?.ok && <p className="flash">{state.ok}</p>}

      <div className="settings-actions">
        <button className="btn" disabled={pending || !canSave}>{pending ? "Guardando…" : "Guardar"}</button>
      </div>
    </form>
  );
}
