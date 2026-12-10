"use client";
import { useEffect, useRef, useState } from "react";
import { Chevron } from "./HeroSlider";

/** Fila horizontal deslizable (con flechas en computadora y dedo en celular). */
export default function Rail({ title, note, children }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(() => { update(); }, []);

  const scroll = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.85, behavior: "smooth" });

  return (
    <section className="rail">
      <div className="rail-head">
        <div>
          <h2>{title}</h2>
          {note && <p className="muted small">{note}</p>}
        </div>
        <div className="rail-arrows">
          <button onClick={() => scroll(-1)} disabled={edge.start} aria-label={`Desplazar ${title} a la izquierda`}><Chevron dir="left" /></button>
          <button onClick={() => scroll(1)} disabled={edge.end} aria-label={`Desplazar ${title} a la derecha`}><Chevron dir="right" /></button>
        </div>
      </div>
      <div className="rail-track" ref={ref} onScroll={update}>
        {children}
      </div>
    </section>
  );
}
