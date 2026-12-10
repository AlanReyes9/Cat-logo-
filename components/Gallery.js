"use client";
import { useState } from "react";

export default function Gallery({ images, name }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  if (!images.length) return <div className="gallery-main no-img">Sin foto</div>;
  const go = (d) => setI((x) => (x + d + images.length) % images.length);
  return (
    <div className="gallery">
      <div className="gallery-main">
        <img src={images[i]} alt={`${name} — foto ${i + 1}`} onClick={() => setZoom(true)} />
        {images.length > 1 && (
          <>
            <button className="nav prev" onClick={() => go(-1)} aria-label="Foto anterior">‹</button>
            <button className="nav next" onClick={() => go(1)} aria-label="Foto siguiente">›</button>
            <span className="counter">{i + 1} / {images.length}</span>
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
        <div className="lightbox" onClick={() => setZoom(false)} role="dialog" aria-label="Foto ampliada">
          <img src={images[i]} alt={name} />
          <button className="lightbox-close" aria-label="Cerrar">✕</button>
        </div>
      )}
    </div>
  );
}
