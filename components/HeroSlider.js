"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

/** Carrusel principal con los productos destacados. Se mueve solo, se pausa al tocarlo y se desliza con el dedo. */
export default function HeroSlider({ slides }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);
  const n = slides.length;
  const go = useCallback((d) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go(1), 6000);
    return () => clearInterval(t);
  }, [n, paused, go]);

  if (!n) return null;

  return (
    <section
      className="hero"
      aria-roledescription="carrusel"
      aria-label="Productos destacados"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; setPaused(true); }}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="hero-track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s, k) => (
          <article key={s.id} className="hero-slide" aria-roledescription="diapositiva" aria-label={`${k + 1} de ${n}`} aria-hidden={k !== i} inert={k !== i ? true : undefined}>
            <div className="wrap hero-grid">
              <div className="hero-copy">
                <p className="hero-kicker">{s.discount ? `Oferta: ahorra ${s.discount}%` : s.category || "Destacado"}</p>
                <h2 className="hero-title">{s.name}</h2>
                {s.brand && <p className="hero-brand">{s.brand}</p>}
                <p className="hero-price">
                  <span>{s.priceText}</span>
                  {s.oldText && <s>{s.oldText}</s>}
                </p>
                <Link href={`/producto/${s.id}`} className="btn btn-copper">Ver producto</Link>
              </div>
              <div className="hero-media">
                <div className="hero-pad">
                  <img src={s.image} alt="" loading={k === 0 ? "eager" : "lazy"} />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {n > 1 && (
        <div className="wrap hero-controls">
          <div className="leds" role="tablist" aria-label="Elegir diapositiva">
            {slides.map((s, k) => (
              <button key={s.id} role="tab" aria-selected={k === i} aria-label={`Ver ${s.name}`} className={k === i ? "led on" : "led"} onClick={() => setI(k)} />
            ))}
          </div>
          <div className="hero-arrows">
            <button onClick={() => go(-1)} aria-label="Anterior"><Chevron dir="left" /></button>
            <button onClick={() => go(1)} aria-label="Siguiente"><Chevron dir="right" /></button>
          </div>
        </div>
      )}
    </section>
  );
}

export function Chevron({ dir }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {dir === "left" ? <path d="m15 5-7 7 7 7" /> : <path d="m9 5 7 7-7 7" />}
    </svg>
  );
}
