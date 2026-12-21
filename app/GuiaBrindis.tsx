"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, LockKeyhole, UsersRound, X } from "lucide-react";
import { Brillo, Orb } from "./Temas";

const slides = [
  {
    title: "Escribí un",
    accent: "deseo.",
    explanation: "Escribilo con tus palabras. Se guarda en tu lista privada.",
  },
  {
    title: "Encontrá",
    accent: "afinidades.",
    explanation:
      "Si hay un círculo afín, te lo sugerimos. Si no, tu deseo sigue en tu lista privada.",
  },
  {
    title: "Vos",
    accent: "elegís.",
    explanation:
      "Elegís por separado si sumar el tema al mural y si unirte al círculo. Tu frase sigue privada.",
  },
];

function Story({ step }: { step: number }) {
  return (
    <div className={"st-story step-" + step} role="group" aria-label="Ejemplo ilustrado">
      {step === 0 && (
        <div className="st-trail" aria-hidden>
          <Brillo />
          <Brillo />
          <Brillo />
        </div>
      )}
      {step === 0 ? (
        <div className="st-story-note">
          <div>
            Quiero correr mis primeros 5 km
            <span aria-hidden />
            <i>
              <ArrowUp aria-hidden />
            </i>
          </div>
          <small>
            <LockKeyhole aria-hidden /> Solo vos
          </small>
        </div>
      ) : step === 1 ? (
        <div className="st-story-pair">
          <span>Correr 5 km</span>
          <span>Empezar a correr</span>
          <svg viewBox="0 0 300 60" fill="none" aria-hidden>
            <path
              d="M55 2 Q55 34 103 34 T150 58 Q150 34 197 34 T245 2"
              stroke="currentColor"
              strokeDasharray="3 4"
            />
          </svg>
          <Orb id="run" />
          <strong>Correr</strong>
        </div>
      ) : (
        <div className="st-story-options">
          <div>
            <Brillo />
            <span>
              <small>En el mural</small>
              <strong>Correr</strong>
            </span>
          </div>
          <div>
            <UsersRound aria-hidden />
            <span>
              <small>En el círculo</small>
              <strong>Mi alias · Luna</strong>
            </span>
          </div>
          <p>
            <LockKeyhole aria-hidden /> También podés seguir por tu cuenta.
          </p>
        </div>
      )}
    </div>
  );
}

export function Guia({ finish }: { finish: () => void }) {
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const slide = slides[step];
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowRight") setStep((i) => Math.min(slides.length - 1, i + 1));
      else if (e.key === "ArrowLeft") setStep((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [finish]);
  return (
    <section className="st-guide" aria-label="Cómo funciona Brindis">
      <header className="st-guide-head">
        <span className="st-logo">
          <Brillo /> Brindis
        </span>
        <button type="button" onClick={finish}>
          Saltar guía <X aria-hidden />
        </button>
      </header>
      <div className="st-guide-main">
        <div className="st-guide-copy st-in" key={step}>
          <p className="st-kicker">
            Ejemplo ficticio · {step + 1} de {slides.length}
          </p>
          <h1 tabIndex={-1} ref={heading}>
            {slide.title} <em>{slide.accent}</em>
          </h1>
          <Story step={step} />
          <p className="st-instruction">{slide.explanation}</p>
        </div>
        <div className="st-dots">
          {slides.map((s, i) => (
            <button
              key={s.title}
              aria-label={
                "Paso " + (i + 1) + " de " + slides.length + ". " + s.title + " " + s.accent
              }
              aria-current={step === i ? "step" : undefined}
              onClick={() => setStep(i)}
            >
              <i />
            </button>
          ))}
        </div>
        <div className="st-actions">
          {step > 0 && (
            <button type="button" className="st-link" onClick={() => setStep(step - 1)}>
              <ArrowLeft aria-hidden /> Atrás
            </button>
          )}
          <button
            type="button"
            className="st-btn"
            onClick={() => (step + 1 === slides.length ? finish() : setStep(step + 1))}
          >
            {step + 1 === slides.length ? "Escribir mi deseo" : "Siguiente"}{" "}
            <ArrowRight aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
