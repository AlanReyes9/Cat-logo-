"use client";
import { useRef, useState } from "react";

export default function Gallery({ images, name }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const touch = useRef(null);
  if (!images.length) return <div className="gallery-main no-img">Sin foto</div>;
  const go = (d) => setI((x) => (x + d + images.length) % images.length);
  // Deslizar con el dedo para cambiar de foto
  const swipe = {
    onTouchStart: (e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; },
    onTouchEnd: (e) => {
      if (!touch.current || images.length < 2) return;
      const dx = e.changedTouches[0].clientX - touch.current.x;
      const dy = e.changedTouches[0].clientY - touch.current.y;
      touch.current = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    },
  };
  return (
    <div className="gallery">
      <div className="gallery-main" {...swipe}>
        <img src={images[i]} alt={`${name} — foto ${i + 1}`} onClick={() => setZoom(true)} />
        {images.length > 1 && (
          <>
            <button className="nav prev" onClick={() => go(-1)} aria-label="Foto anterior">‹</button>
            <button className="nav next" onClick={() => go(1)} aria-label="Foto siguiente">›</button>
            <span className="counter">{i + 1} / {images.length}</span>
            <div className="dots" aria-hidden>{images.map((_, k) => <span key={k} className={k === i ? "on" : ""} />)}</div>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((src, k) => (
            <button key={src + k} className={k === i ? "thumb active" : "thumb"} onClick={() => setI(k)} aria-label={`Ver foto ${k + 1}`}>
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
      {zoom && (
        <div className="lightbox" onClick={() => setZoom(false)} role="dialog" aria-label="Foto ampliada" {...swipe}>
          <img src={images[i]} alt={name} />
          <button className="lightbox-close" aria-label="Cerrar">✕</button>
        </div>
      )}
    </div>
  );
}
