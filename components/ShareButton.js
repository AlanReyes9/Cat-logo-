"use client";
import { useEffect, useId, useRef, useState } from "react";
import WaIcon from "./WaIcon";
import { FbIcon } from "./SocialIcons";

const ShareIcon = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
    <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
  </svg>
);
const XIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="currentColor">
    <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.3 4.7H5.5l11.2 14.5Z" />
  </svg>
);
const TgIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="currentColor">
    <path d="M21.5 4.3 18.3 19.6c-.2 1-.9 1.3-1.8.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6 13.3l-4.7-1.5c-1-.3-1-1 .2-1.5L20.2 3c.9-.3 1.6.2 1.3 1.3Z" />
  </svg>
);
const MailIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" />
  </svg>
);
const LinkIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
  </svg>
);
const MoreIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="currentColor">
    <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
  </svg>
);

/**
 * Botón "Compartir" con un panel de redes y "Copiar enlace".
 * variant="icon" muestra solo el ícono (barra inferior del celular).
 */
export default function ShareButton({ url, title, text, image, price, variant = "full" }) {
  const dialog = useRef(null);
  const titleId = useId();
  const [copied, setCopied] = useState(false);
  const [canNative, setCanNative] = useState(false);

  useEffect(() => { setCanNative(typeof navigator !== "undefined" && !!navigator.share); }, []);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  const u = encodeURIComponent(url);
  const msg = encodeURIComponent(`${text}\n${url}`);
  const networks = [
    { key: "wa", label: "WhatsApp", icon: <WaIcon />, href: `https://wa.me/?text=${msg}` },
    { key: "fb", label: "Facebook", icon: <FbIcon />, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { key: "x", label: "X", icon: <XIcon />, href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${u}` },
    { key: "tg", label: "Telegram", icon: <TgIcon />, href: `https://t.me/share/url?url=${u}&text=${encodeURIComponent(text)}` },
    { key: "mail", label: "Correo", icon: <MailIcon />, href: `mailto:?subject=${encodeURIComponent(title)}&body=${msg}` },
  ];

  const open = () => dialog.current?.showModal();
  const close = () => dialog.current?.close();

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Navegadores sin permiso de portapapeles: seleccionar a mano
      const input = dialog.current?.querySelector(".share-url input");
      input?.select();
      document.execCommand?.("copy");
    }
    setCopied(true);
  }

  async function native() {
    try {
      await navigator.share({ title, text, url });
      close();
    } catch { /* el usuario canceló */ }
  }

  return (
    <>
      {variant === "icon" ? (
        <button type="button" className="share-icon-btn" onClick={open} aria-label="Compartir producto">
          <ShareIcon size={20} />
        </button>
      ) : (
        <button type="button" className="btn btn-ghost share-btn" onClick={open}>
          <ShareIcon /> Compartir
        </button>
      )}

      <dialog ref={dialog} className="share-sheet" aria-labelledby={titleId}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="share-inner">
          <div className="share-head">
            <h2 id={titleId}>Compartir producto</h2>
            <button type="button" className="share-close" onClick={close} aria-label="Cerrar">×</button>
          </div>

          <div className="share-item">
            {image ? <img src={image} alt="" /> : <span className="share-noimg" />}
            <div>
              <p className="share-name">{title}</p>
              {price && <p className="share-price">{price}</p>}
            </div>
          </div>

          <ul className="share-grid">
            {networks.map((n) => (
              <li key={n.key}>
                <a className={`share-net net-${n.key}`} href={n.href} target="_blank" rel="noopener noreferrer" onClick={close}>
                  <span className="share-dot">{n.icon}</span>{n.label}
                </a>
              </li>
            ))}
            {canNative && (
              <li>
                <button type="button" className="share-net net-more" onClick={native}>
                  <span className="share-dot"><MoreIcon /></span>Más
                </button>
              </li>
            )}
          </ul>

          <div className="share-url">
            <input readOnly value={url} aria-label="Enlace del producto" onFocus={(e) => e.target.select()} />
            <button type="button" className={copied ? "btn copied" : "btn"} onClick={copy}>
              <LinkIcon /> {copied ? "¡Copiado!" : "Copiar enlace"}
            </button>
          </div>
          <p className="share-hint" aria-live="polite">
            {copied ? "Enlace copiado. Pégalo en Instagram, Messenger o donde quieras." : "Para Instagram o Messenger, copia el enlace y pégalo en el chat."}
          </p>
        </div>
      </dialog>
    </>
  );
}
