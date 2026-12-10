import { getWhatsApp } from "@/lib/db";
import { waLink } from "@/lib/format";
import WaIcon from "./WaIcon";

/** Botón flotante para pedir por WhatsApp desde el catálogo. */
export default async function WaFloat() {
  const wa = await getWhatsApp();
  if (!wa) return null;
  return (
    <a
      className="wa-float"
      href={waLink(wa, "Hola, quiero hacer un pedido.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Pedir por WhatsApp"
    >
      <WaIcon />
      <span>Pedir por WhatsApp</span>
    </a>
  );
}
