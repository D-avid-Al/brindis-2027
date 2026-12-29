"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Sparkles, X } from "lucide-react";
import { chapters, frameAt, frameCount, framesPerChapter, illustration } from "../lib/wrapped";

const two = (n: number) => String(n).padStart(2, "0");
const reduceMotion = "(prefers-reduced-motion: reduce)";
const pictureTimeout = 4500;

type Status = "ready" | "failed";
type Shot = {
  id: number;
  current: boolean;
  previous: boolean;
  status?: Status;
  settle: (id: number, status: Status) => void;
};

/** Only the visible shot, its outgoing layer and a single lookahead stay mounted. */
function Artwork({ id, current, previous, status, settle }: Shot) {
  const state = previous ? "out" : current && status === "ready" ? "in" : "waiting";
  return (
    <picture className={`wr-shot wr-${state}`} aria-hidden={!current || status !== "ready"}>
      <source media="(orientation: portrait)" srcSet={illustration(id, true)} />
      {/* Art-directed local WebPs. Never fetch an external image or a second camera. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={current ? frameAt(id).alt : ""}
        src={illustration(id, false)}
        decoding="async"
        fetchPriority={current ? "high" : "low"}
        onLoad={() => settle(id, "ready")}
        onError={() => settle(id, "failed")}
      />
    </picture>
  );
}

export function Wrapped({ finish, exit }: { finish: () => void; exit?: () => void }) {
  const [shot, setShot] = useState({ index: 0, previous: -1 });
  const [status, setStatus] = useState<Record<number, Status | undefined>>({});
  const [paused, setPaused] = useState(() => window.matchMedia(reduceMotion).matches);
  const [hidden, setHidden] = useState(() => document.hidden);
  const [slow, setSlow] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const { index, previous } = shot;
  const { chapter, story, position } = frameAt(index);
  const ready = status[index];
  const running = !paused && !hidden && !!ready;
  const last = index === frameCount - 1;
  const toggle = useCallback(() => setPaused(value => !value), []);

  const settle = useCallback((id: number, result: Status) => {
    setStatus(old => old[id] === result ? old : { ...old, [id]: result });
  }, []);

  const move = useCallback((target: number) => {
    if (target >= frameCount) return finish();
    if (target < 0 || target === index) return;
    elapsed.current = 0;
    setSlow(false);
    setShot({ index: target, previous: ready === "ready" ? index : -1 });
  }, [finish, index, ready]);

  useEffect(() => {
    screen.current?.focus({ preventScroll: true });
    const visibility = () => setHidden(document.hidden);
    const motion = window.matchMedia(reduceMotion);
    const stop = () => { if (motion.matches) setPaused(true); };
    document.addEventListener("visibilitychange", visibility);
    motion.addEventListener("change", stop);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", stop);
    };
  }, []);

  useEffect(() => {
    if (ready) return;
    const hint = window.setTimeout(() => setSlow(true), 650);
    // An unavailable file must never block the greeting or the wish form.
    const fallback = window.setTimeout(() => settle(index, "failed"), pictureTimeout);
    return () => {
      clearTimeout(hint);
      clearTimeout(fallback);
    };
  }, [index, ready, settle]);

  useEffect(() => {
    if (!running) return;
    let animationFrame = 0;
    let lastTick = performance.now();
    function draw(now: number) {
      if (document.hidden) return;
      elapsed.current += Math.max(0, now - lastTick);
      lastTick = now;
      const ratio = Math.min(elapsed.current / story.frameMs, 1);
      if (meter.current) {
        meter.current.style.transform = `scaleX(${(position + ratio) / framesPerChapter})`;
      }
      if (ratio >= 1) move(index + 1);
      else animationFrame = requestAnimationFrame(draw);
    }
    animationFrame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationFrame);
  }, [index, move, position, running, story.frameMs]);

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape") {
        e.preventDefault();
        finish();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const direction = e.key === "ArrowLeft" ? -1 : 1;
        const track = e.target instanceof Element && e.target.closest(".wr-track");
        if (track) {
          const target = Math.min(chapters.length - 1, Math.max(0, chapter + direction));
          move(target * framesPerChapter);
          track.querySelectorAll("button")[target]?.focus({ preventScroll: true });
        } else move(index + direction);
      } else if (e.key.toLowerCase() === "k" || (e.key === " " && !(e.target instanceof HTMLButtonElement))) {
        e.preventDefault();
        if (!e.repeat) toggle();
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [chapter, finish, index, move, toggle]);

  const layers = [...new Set([previous, index, ...(hidden ? [] : [index + 1])])];
  return (
    <div ref={screen} tabIndex={-1} role="region" aria-label="TELUS Digital, resumen de 2026"
         className={`wr-screen${running ? "" : " wr-still"}`}>
      <div className="wr-art">
        {layers.filter(id => id >= 0 && id < frameCount).map(id =>
          <Artwork key={id} id={id} current={id === index}
            previous={id === previous && ready !== "failed"}
            status={status[id]} settle={settle} />
        )}
      </div>
      <div className="wr-tone" aria-hidden="true" />
      <header className="wr-head">
        <span className="wr-brand"><span className="telus-dot" />TELUS Digital <span>2026</span></span>
        <button type="button" className="wr-skip" onClick={finish}>
          Saltar <ArrowRight aria-hidden="true" />
        </button>
        {exit && <button type="button" className="wr-close" onClick={exit} title="Salir del tester" aria-label="Salir del tester">
          <X aria-hidden="true" />
        </button>}
      </header>
      <div className="wr-space">
        {ready === "failed" ? <div className="wr-missing" role="status">
          <Sparkles aria-hidden="true" /> Imagen no disponible
        </div> : !ready && slow ? <span className="wr-loading" role="status">Cargando imagen…</span> : null}
      </div>
      <div className="wr-story" aria-live={paused ? "polite" : "off"} aria-atomic="true">
        <div key={chapter} className="wr-text">
          <p className="wr-place">
            <span>{two(chapter + 1)} <span aria-hidden="true">/</span> {two(chapters.length)}</span>
            <i aria-hidden="true" />{story.place}
          </p>
          <h2>{story.title}</h2>
          <p className="wr-description">{story.description}</p>
        </div>
      </div>
      <footer className="wr-foot">
        <div role="group" className="wr-controls" aria-label="Reproducción">
          <button type="button" aria-label="Imagen anterior" title="Imagen anterior (←)"
                  disabled={index === 0} onClick={() => move(index - 1)}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className="wr-play" aria-label={paused ? "Reproducir" : "Pausar"}
                  title={paused ? "Reproducir (K)" : "Pausar (K)"} onClick={toggle}>
            {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </button>
          <button type="button" aria-label={last ? "Ver saludo de 2027" : "Imagen siguiente"}
                  title={last ? "Ver saludo de 2027" : "Imagen siguiente (→)"} onClick={() => move(index + 1)}>
            {last ? <ArrowRight aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
          </button>
        </div>
        <span className="wr-caption">Imágenes ilustrativas</span>
      </footer>
      <nav className="wr-track" aria-label="Capítulos del resumen">
        {chapters.map((item, i) =>
          <button key={item.title} type="button" title={item.title}
                  aria-label={`Capítulo ${i + 1}. ${item.title}`}
                  tabIndex={i === chapter ? 0 : -1}
                  aria-current={i === chapter ? "step" : undefined}
                  onClick={() => move(i * framesPerChapter)}>
            <span className="wr-rail">
              <span key={i === chapter ? index : i < chapter ? "done" : "next"}
                    ref={i === chapter ? meter : undefined}
                    style={{transform: `scaleX(${i === chapter ? position / framesPerChapter : i < chapter ? 1 : 0})`}} />
            </span>
          </button>
        )}
      </nav>
    </div>
  );
}
