"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Play, Repeat2 } from "lucide-react";
import { celebrationReady, illustration, initialPhase } from "../lib/wrapped";
import { Wrapped } from "./Wrapped";

type Phase = "countdown" | "story" | "greeting";

type Props = {
  mode: "live" | "test";
  early: boolean;
  started: boolean;
  enter: () => void;
  replay: () => void;
  back: () => void;
};

export function Cierre({ mode, early, started, enter, replay, back }: Props) {
  const test = mode === "test";
  const [phase, setPhase] = useState<Phase>(() => initialPhase(test, early, started));
  const [remaining, setRemaining] = useState(3);
  const heading = useRef<HTMLHeadingElement>(null);
  const origin = useRef<number | null>(null);
  const greet = useCallback(() => setPhase("greeting"), []);
  const confirmed = celebrationReady(test, started);

  useEffect(() => {
    if (phase !== "countdown") return;
    let animationFrame = 0;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const draw = (now: number) => {
      origin.current ??= now;
      const elapsed = now - origin.current;
      // In live mode, only the server can end the countdown. Never make
      // someone wait for the whole story before showing the New Year greeting.
      if (confirmed && (!test || preference.matches || elapsed >= 3000)) {
        setPhase(test ? "story" : "greeting");
        return;
      }
      setRemaining(Math.max(1, 3 - Math.floor(elapsed / 1000)));
      if (elapsed < 3000) animationFrame = requestAnimationFrame(draw);
    };
    animationFrame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationFrame);
  }, [confirmed, phase, test]);

  useEffect(() => {
    if (phase === "greeting") heading.current?.focus({ preventScroll: true });
  }, [phase]);

  if (phase === "story") {
    return (
      <section className="cierre cierre-montaje" aria-label="Celebración de Año Nuevo">
        <Wrapped finish={greet} exit={test ? back : undefined} />
      </section>
    );
  }

  const arrived = phase === "greeting";
  return (
    <section className={`cierre ${arrived ? "cierre-final" : "cierre-rush"}`} aria-label="Celebración de Año Nuevo">
      {arrived ? (
        <div className="cierre-saludo">
          <p>FELIZ AÑO NUEVO · TELUS DIGITAL</p>
          <div className="cierre-ano" aria-hidden="true">2027</div>
          <h2 ref={heading} tabIndex={-1}>Que no quede en un deseo.</h2>
          <button type="button" className="gold" onClick={enter}>
            Escribir mi deseo <ArrowRight aria-hidden="true" />
          </button>
          {!test && (
            <button className="wr-replay" type="button" onClick={() => setPhase("story")}>
              <Play aria-hidden="true" /> Ver el resumen de 2026
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="cierre-carretera" aria-hidden="true" />
          <div className="cierre-count"><p>23:59</p><strong key={remaining}>{remaining}</strong></div>
          {test && (
            <picture hidden aria-hidden="true">
              <source media="(orientation: portrait)" srcSet={illustration(0, true)} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={illustration(0, false)} alt="" />
            </picture>
          )}
        </>
      )}
      {(!arrived || test) && (
        <div className="cierre-controls">
          {arrived ? (
            <button type="button" onClick={replay}><Repeat2 aria-hidden="true" /> Volver a ver</button>
          ) : (
            <button type="button" onClick={confirmed ? greet : back}>Saltar</button>
          )}
          {test && <button type="button" onClick={back}>Salir del tester</button>}
        </div>
      )}
    </section>
  );
}
