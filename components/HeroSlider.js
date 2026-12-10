"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import WaIcon from "./WaIcon";

const DURATION = 6000;

/**
 * Slideshow de productos destacados.
 * Las diapositivas se funden entre sí; la barra de cada pestaña se llena mientras
 * la diapositiva está a la vista y, al llenarse, pasa a la siguiente.
 * Se pausa al pasar el mouse, al enfocar con teclado o al tocarla, y se desliza con el dedo.
 */
export default function HeroSlider({ slides, waNumber }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const touch = useRef(null);
  const n = slides.length;
  const go = useCallback((d) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Pausa también cuando la pestaña del navegador no está visible
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (!n) return null;
  const auto = n > 1 && !still;

  return (
    <section
      className={`hero${paused ? " is-paused" : ""}${auto ? " is-auto" : ""}`}
      aria-roledescription="carrusel"
      aria-label="Productos destacados"
      style={{ "--dur": `${DURATION}ms` }}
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
        setTimeout(() => setPaused(false), 2500);
      }}
    >
      <div className="hero-stage">
        {slides.map((s, k) => {
          const on = k === i;
          const wa = waNumber
            ? `https://wa.me/${waNumber}?text=${encodeURIComponent(`Hola, quiero pedir: ${s.name}, ${s.priceText}.`)}`
            : null;
          return (
            <article
              key={s.id}
              className={on ? "hero-slide is-active" : "hero-slide"}
              aria-roledescription="diapositiva"
              aria-label={`${k + 1} de ${n}: ${s.name}`}
              aria-hidden={!on}
              inert={!on ? true : undefined}
            >
              <div className="wrap hero-grid">
                <div className="hero-copy">
                  <p className="hero-kicker">
                    {s.discount ? `Oferta: ahorra ${s.discount}%` : s.category || "Destacado"}
                  </p>
                  <h2 className="hero-title">{s.name}</h2>
                  {s.brand && <p className="hero-brand">{s.brand}</p>}
                  <p className="hero-price">
                    <span>{s.priceText}</span>
                    {s.oldText && <s>{s.oldText}</s>}
                  </p>
                  <div className="hero-ctas">
                    <Link href={`/producto/${s.id}`} className="btn btn-copper">Ver producto</Link>
                    {wa && (
                      <a href={wa} className="btn hero-wa" target="_blank" rel="noopener noreferrer">
                        <WaIcon /> Pedir
                      </a>
                    )}
                  </div>
                </div>

                <Link href={`/producto/${s.id}`} className="hero-media" tabIndex={-1} aria-hidden>
                  {s.image2 && (
                    <span className="hero-card hero-card-back">
                      <img src={s.image2} alt="" loading="lazy" />
                    </span>
                  )}
                  <span className="hero-card">
                    <img src={s.image} alt="" loading={k === 0 ? "eager" : "lazy"} fetchPriority={k === 0 ? "high" : undefined} />
                  </span>
                  {s.discount > 0 && <span className="hero-tag">-{s.discount}%</span>}
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {n > 1 && (
        <div className="wrap hero-controls">
          <div className="hero-tabs" role="tablist" aria-label="Elegir producto destacado">
            {slides.map((s, k) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={k === i}
                aria-label={`Ver ${s.name}`}
                className={k === i ? "hero-tab is-active" : k < i ? "hero-tab is-done" : "hero-tab"}
                onClick={() => setI(k)}
              >
                <img src={s.image} alt="" loading="lazy" />
                <span className="hero-tab-name">{s.name}</span>
                <span className="hero-tab-bar">
                  <span
                    key={k === i ? `on-${i}` : "off"}
                    className="hero-tab-fill"
                    onAnimationEnd={k === i && auto ? () => go(1) : undefined}
                  />
                </span>
              </button>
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
