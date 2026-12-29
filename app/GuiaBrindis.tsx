"use client";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { guideLayout } from "../lib/guia";

const homeSteps = [
  {
    target: "editor",
    title: "Escribí tu deseo",
    body: "Escribí qué te gustaría lograr en 2027. Al guardar y sumar, se clasifica automáticamente y aparece en la nube. Normalmente aparece en segundos.",
  },
  {
    target: "mural",
    title: "El mural del equipo",
    body: "Acá aparecen los deseos agrupados por tema, sin nombres. Los temas más elegidos se ven más grandes.",
  },
  {
    target: "wishes",
    title: "Tu biblioteca de deseos",
    body: "Acá quedan todos tus deseos. Podés editarlos o eliminarlos cuando quieras.",
  },
] as const;

export type GuideStep = {target:string;title:string;body:string};
export function Guia({ finish, steps=homeSteps }: { finish: () => void; steps?:readonly GuideStep[] }) {
  const [step, setStep] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const highlight = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const current = steps[step];
  const last = step === steps.length - 1;

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    const opener = document.activeElement;
    const y = window.scrollY;
    modal.showModal();
    return () => {
      modal.close();
      window.scrollTo({ top: y, behavior: "instant" });
      const focus = opener instanceof HTMLButtonElement && opener.isConnected
        ? opener
        : document.querySelector<HTMLElement>(".st-content");
      focus?.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const modal = dialog.current;
    const card = panel.current;
    const inner = content.current;
    const ring = highlight.current;
    const target = document.querySelector<HTMLElement>('[data-guide="' + current.target + '"]');
    if (!modal || !card || !inner || !ring) return;

    function place() {
      if (!target || !modal || !card || !inner || !ring) return;
      const rect = target.getBoundingClientRect();
      // Include the first rows when they fit, keeping the highlight compact in landscape.
      const rows = current.target === "mural"
        ? target.parentElement?.querySelectorAll(".mural-topics li")
        : null;
      const lastRow = rows && modal.clientHeight >= 500
        ? rows[modal.clientHeight >= 690 ? 1 : 0] ?? rows[0]
        : null;
      const bottom = lastRow?.getBoundingClientRect().bottom ?? rect.bottom;
      const { spot, panel, scrollY } = guideLayout(
        { left: rect.left, top: rect.top + window.scrollY, width: rect.width, height: bottom - rect.top },
        { width: modal.clientWidth, height: modal.clientHeight, scrollY: window.scrollY,
          scrollHeight: document.documentElement.scrollHeight },
        { width: card.offsetWidth, height: inner.offsetHeight + 2 },
        current.target === "mural",
      );
      if (!spot || !panel) {
        ring.hidden = true;
        card.removeAttribute("style");
        return;
      }
      window.scrollTo({ top: scrollY, behavior: "instant" });
      Object.assign(ring.style, {
        left: spot.left + "px", top: spot.top + "px",
        width: spot.width + "px", height: spot.height + "px",
      });
      Object.assign(card.style, {
        left: panel.left + "px", top: panel.top + "px", maxHeight: panel.maxHeight + "px",
      });
      ring.hidden = false;
    }

    card.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
    place();
    const observer = new ResizeObserver(place);
    [modal, inner, target].forEach((el) => { if (el) observer.observe(el); });
    window.addEventListener("resize", place);
    document.fonts?.addEventListener("loadingdone", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      document.fonts?.removeEventListener("loadingdone", place);
    };
  }, [current]);

  function keys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setStep(Math.max(0, Math.min(steps.length - 1, step + (event.key === "ArrowRight" ? 1 : -1))));
    } else if (event.key === "Tab") {
      const buttons = event.currentTarget.querySelectorAll("button");
      const first = buttons[0];
      const end = buttons[buttons.length - 1];
      if (event.shiftKey && (event.target === first || event.target === heading.current)) {
        event.preventDefault();
        end.focus();
      } else if (!event.shiftKey && event.target === end) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  return (
    <dialog
      className="tour"
      ref={dialog}
      aria-labelledby="guide-title"
      aria-describedby="guide-copy"
      onCancel={(event) => { event.preventDefault(); finish(); }}
      onKeyDown={keys}
    >
      <div className="tour-spot" hidden aria-hidden ref={highlight} />
      <section className="tour-sheet" ref={panel}>
        <div ref={content}>
          <header>
            <span>Paso {step + 1} de {steps.length}</span>
            <button type="button" onClick={finish}>Saltar</button>
          </header>
          <h2 id="guide-title" tabIndex={-1} ref={heading} aria-describedby="guide-copy">
            {current.title}
          </h2>
          <p id="guide-copy">{current.body}</p>
          <footer>
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)}>
                <ArrowLeft aria-hidden /> Anterior
              </button>
            )}
            <button type="button" className="tour-next" onClick={() => last ? finish() : setStep(step + 1)}>
              {last ? <>Finalizar <Check aria-hidden /></> : <>Siguiente <ArrowRight aria-hidden /></>}
            </button>
          </footer>
        </div>
      </section>
    </dialog>
  );
}
