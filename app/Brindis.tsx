"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CircleHelp,
  Ellipsis,
  LockKeyhole,
  RefreshCw,
  SlidersHorizontal,
  Stars,
  UsersRound,
} from "lucide-react";
import type { State, Room } from "../lib/service";
import { Context, useBrindis, type Screen, type Modal } from "./shared";
import { WishList, Browse, Facilitation } from "./Home";
import { CircleRoom } from "./CircleRoom";
import { Dialogs } from "./Dialogs";
import { Portada, Guia } from "./Cielo";
import Fireworks from "./Fireworks";
import { Deseo } from "./Deseo";

function PortadaVideo() {
  const [animate, setAnimate] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setAnimate(!motion.matches);
      if (motion.matches) setReady(false);
    };
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  if (!animate) return null;
  return (
    <video
      className={"portada-video" + (ready ? " is-playing" : "")}
      src="/brindis-ciudad-loop.mp4"
      autoPlay
      loop
      muted
      playsInline
      disablePictureInPicture
      tabIndex={-1}
      onPlaying={() => setReady(true)}
      onError={() => setReady(false)}
    />
  );
}

type Stage = "cover" | "tutorial" | "app";
const tutorialKey = "brindis:tutorial:v2";
function seen() {
  try {
    return localStorage.getItem(tutorialKey) === "done";
  } catch {
    return false;
  }
}
function prefersReducedMotion() {
  try {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
const href = (area: Screen, id?: string) =>
  area === "room"
    ? "#circulo/" + id
    : area === "list"
      ? "#lista"
      : area === "browse"
        ? "#circulos"
        : area === "admin"
          ? "#facilitacion"
          : "#deseos";

function Top({ replay, cover }: { replay: () => void; cover: () => void }) {
  const { data, busy, go, show } = useBrindis();
  const [menu, toggle] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const away = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) toggle(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        toggle(false);
        anchor.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
      document.removeEventListener("keydown", esc);
    };
  }, [menu]);
  return (
    <header className="night-head">
      <button
        className="signature"
        aria-label="Brindis, volver a la portada"
        onClick={cover}
        disabled={busy}
      >
        <Stars aria-hidden /> Brindis
      </button>
      <div className="pocket" ref={box}>
        <button className="mybook" disabled={busy} onClick={() => go("list")}>
          <BookOpen aria-hidden /> Mis deseos
          {data.wishes.length > 0 && <span className="book-count">{data.wishes.length}</span>}
        </button>
        <button
          aria-expanded={menu}
          aria-controls="opciones"
          aria-label="Más opciones"
          className="dots"
          disabled={busy}
          ref={anchor}
          onClick={() => toggle(!menu)}
        >
          <Ellipsis />
        </button>
        {menu && (
          <div
            className="options"
            id="opciones"
            onClick={() => {
              toggle(false);
              anchor.current?.focus();
            }}
          >
            <button onClick={() => go("browse")}>
              <UsersRound /> Círculos
            </button>
            {data.facilitator && (
              <button onClick={() => go("admin")}>
                <SlidersHorizontal /> Facilitación
              </button>
            )}
            <button onClick={replay}>
              <CircleHelp /> Volver a ver la guía
            </button>
            <button onClick={() => show({ kind: "help" })}>
              <LockKeyhole /> Privacidad y afinidad
            </button>
            <small>Prototipo privado de Brindis · No es un lanzamiento oficial de TELUS Digital.</small>
          </div>
        )}
      </div>
    </header>
  );
}

export default function Brindis({tester=false}:{tester?:boolean}) {
  const [stage, stageTo] = useState<Stage>("cover");
  const [leavingCover, setLeavingCover] = useState(false);
  const [fadingPyro, setFadingPyro] = useState(false);
  const [result, resultTo] = useState("");
  const [value, type] = useState("");
  const [data, set] = useState<State>();
  const [room, open] = useState<Room | null>(null);
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const [auth, login] = useState(false);
  const [screen, screenTo] = useState<Screen>("home");
  const [modal, dialog] = useState<Modal | null>(null);
  const [toast, message] = useState("");
  const locked = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pyroTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const guided = useRef(false);

  function say(txt: string) {
    message(txt);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => message(""), 3300);
  }
  function show(d: Modal | null) {
    if (!locked.current) {
      warn("");
      dialog(d);
    }
  }
  function switchTo(area: Screen, id?: string, write = true) {
    stageTo("app");
    screenTo(area);
    resultTo("");
    warn("");
    dialog(null);
    if (area !== "room") open(null);
    if (write && window.location.hash !== href(area, id)) history.pushState(null, "", href(area, id));
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.getElementById("contenido")?.focus({ preventScroll: true }));
  }

  async function request(
    action?: Record<string, unknown>,
    circle?: string,
    notice?: string,
    target?: Screen,
    write = true,
  ) {
    if (locked.current) return false;
    locked.current = true;
    wait(true);
    warn("");
    try {
      const url = "/api/brindis" + (circle ? "?circle=" + encodeURIComponent(circle) : "");
      const res = await fetch(url, {
        cache: "no-store",
        ...(action
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-Brindis": "1" },
              body: JSON.stringify(action),
            }
          : {}),
      });
      login(res.status === 401);
      if (!res.headers.get("content-type")?.includes("application/json")) {
        throw new Error("No se pudo abrir tu lista. Recargá la página.");
      }
      const obj = (await res.json()) as { state: State; room: Room | null; error?: string };
      if (!res.ok) throw Error(obj.error || "Revisá los datos y volvé a intentar.");
      const prevIds = new Set(data?.wishes.map((old) => old.id) || []);
      set(obj.state);
      open(obj.room);
      dialog(null);
      if (action?.op === "add" && typeof action.body === "string") {
        const normalized = action.body.trim().replace(/\s+/g, " ");
        const saved =
          obj.state.wishes.find((w) => w.body === normalized && !prevIds.has(w.id)) ||
          obj.state.wishes.find((w) => w.body === normalized) ||
          obj.state.wishes[0];
        resultTo(saved?.id || "");
        if (!saved) say("Tu deseo quedó guardado en privado.");
      }
      if (obj.room && (!room || room.id !== obj.room.id || screen !== "room")) {
        switchTo("room", obj.room.id, write);
      } else if (action?.op === "leave") {
        switchTo("browse");
      } else if (target && !obj.room) {
        switchTo(target === "admin" && !obj.state.facilitator ? "home" : target, undefined, write);
      }
      if (notice) say(notice);
      return true;
    } catch (e) {
      warn(
        e instanceof Error && e.name === "Error"
          ? e.message
          : "No pudimos conectar. Revisá la conexión y recargá.",
      );
      return false;
    } finally {
      locked.current = false;
      wait(false);
    }
  }

  function focusStage() {
    requestAnimationFrame(() => document.getElementById("contenido")?.focus({ preventScroll: true }));
  }

  function cover() {
    if (locked.current) return;
    clearTimeout(transitionTimer.current);
    clearTimeout(pyroTimer.current);
    setLeavingCover(false);
    setFadingPyro(false);
    history.pushState(null, "", location.pathname + location.search);
    stageTo("cover");
    warn("");
    dialog(null);
    focusStage();
  }

  function enterImmediate() {
    setLeavingCover(false);
    if (!guided.current && !seen()) {
      stageTo("tutorial");
      focusStage();
      if (!data) void request(undefined, undefined, undefined, undefined, false);
      return;
    }
    stageTo("app");
    screenTo("home");
    resultTo("");
    if (location.hash !== "#deseos") history.pushState(null, "", "#deseos");
    focusStage();
    if (!data) void request(undefined, undefined, undefined, "home", false);
  }

  function enter() {
    if (locked.current || leavingCover) return;
    // Precargar datos durante la transición para que el ingreso se sienta instantáneo
    if (!data) void request(undefined, undefined, undefined, undefined, false);
    if (stage === "cover" && !prefersReducedMotion()) {
      setLeavingCover(true);
      setFadingPyro(true);
      clearTimeout(transitionTimer.current);
      clearTimeout(pyroTimer.current);
      transitionTimer.current = setTimeout(() => {
        enterImmediate();
      }, 420);
      pyroTimer.current = setTimeout(() => {
        setFadingPyro(false);
      }, 860);
      return;
    }
    enterImmediate();
  }

  function finish() {
    guided.current = true;
    try {
      localStorage.setItem(tutorialKey, "done");
    } catch {}
    setLeavingCover(false);
    stageTo("app");
    screenTo("home");
    resultTo("");
    if (location.hash !== "#deseos") history.pushState(null, "", "#deseos");
    focusStage();
    if (!data) void request(undefined, undefined, undefined, "home", false);
  }

  function loadPage() {
    const h = window.location.hash;
    const match = /^#circulo\/([a-z0-9-]+)$/.exec(h);
    clearTimeout(transitionTimer.current);
    clearTimeout(pyroTimer.current);
    setLeavingCover(false);
    setFadingPyro(false);
    dialog(null);
    warn("");
    resultTo("");
    if (!h || h === "#portada") {
      stageTo("cover");
      focusStage();
      return;
    }
    stageTo("app");
    if (match) void request(undefined, match[1], undefined, undefined, false);
    else {
      void request(
        undefined,
        undefined,
        undefined,
        h === "#circulos"
          ? "browse"
          : h === "#facilitacion"
            ? "admin"
            : h === "#lista"
              ? "list"
              : "home",
        false,
      );
    }
  }

  useEffect(() => {
    if (location.hash) loadPage();
    const back = () => {
      if (!locked.current) loadPage();
    };
    window.addEventListener("popstate", back);
    return () => {
      window.removeEventListener("popstate", back);
      clearTimeout(timer.current);
      clearTimeout(transitionTimer.current);
      clearTimeout(pyroTimer.current);
    };
  }, []);

  function go(area: Screen, id?: string) {
    if (locked.current) return;
    if (area === "room" && id) void request(undefined, id);
    else switchTo(area);
  }

  const ctx = data
    ? {
        data,
        room,
        busy,
        act: (b: Record<string, unknown>, n?: string) => request(b, undefined, n),
        go,
        show,
        say,
        refresh: () => {
          void request(undefined, room?.id, "Ya estás al día.");
        },
      }
    : null;

  const issue =
    error && !modal ? (
      <div role="alert" className="problem">
        {error}{" "}
        {auth ? (
          <a href="/signin-with-chatgpt?return_to=%2F" target="_top">
            Iniciar sesión
          </a>
        ) : (
          <button onClick={() => request(undefined, undefined, undefined, "home")}>
            <RefreshCw /> Volver a intentar
          </button>
        )}
      </div>
    ) : null;

  const primary = stage !== "app" || screen === "home" || !ctx;
  const scene = (
    <main
      id="contenido"
      tabIndex={-1}
      className={primary ? "cinema " + stage + (leavingCover ? " transitioning" : "") : "secondary"}
    >
      {primary ? (
        <>
          <div className="sky" aria-hidden="true">
            <img className={stage==="cover"?"portada-ciudad":undefined} src={stage==="cover"?"/brindis-ciudad-oficina.webp":"/avenida.webp"} alt="" width={stage==="cover"?1536:2560} height={stage==="cover"?1024:1440} fetchPriority="high" />
            {stage === "cover" && <PortadaVideo />}
            <Fireworks active={stage === "cover" && !leavingCover} fading={fadingPyro} />
          </div>
          {stage === "cover" ? (
            <Portada enter={enter} leaving={leavingCover} tester={tester} />
          ) : stage === "tutorial" ? (
            <Guia finish={finish} />
          ) : ctx ? (
            <div className="writer">
              <Top
                replay={() => {
                  stageTo("tutorial");
                  focusStage();
                }}
                cover={cover}
              />
              <Deseo
                value={value}
                type={type}
                result={result}
                tester={tester}
                replay={() => {
                  stageTo("tutorial");
                  focusStage();
                }}
                select={(id) => {
                  warn("");
                  resultTo(id);
                }}
                reset={() => {
                  warn("");
                  resultTo("");
                }}
                problem={issue}
              />
            </div>
          ) : (
            <div className="waiting">{issue || <p role="status">Preparando tu cielo de deseos…</p>}</div>
          )}
        </>
      ) : (
        <>
          <div className="sidehead">
            <div className="wrap">
              <button disabled={busy} onClick={() => go("home")}>
                <ArrowLeft /> Volver a escribir
              </button>
              <span>
                Brindis <i>2027</i>
              </span>
              <button onClick={() => show({ kind: "help" })} aria-label="Privacidad y afinidad">
                <CircleHelp />
              </button>
            </div>
          </div>
          <div className="wrap pages">
            {issue}
            {screen === "list" ? (
              <WishList />
            ) : screen === "browse" ? (
              <Browse />
            ) : screen === "admin" && data?.facilitator ? (
              <Facilitation />
            ) : room ? (
              <CircleRoom />
            ) : (
              <WishList />
            )}
          </div>
          <footer className="wrap foot">
            <span>
              <LockKeyhole /> Prototipo privado · No es un lanzamiento oficial de TELUS Digital
            </span>
          </footer>
        </>
      )}
    </main>
  );

  return (
    <>
      {ctx ? (
        <Context.Provider value={ctx}>
          {scene}
          {modal && <Dialogs d={modal} error={error} />}
        </Context.Provider>
      ) : (
        scene
      )}
      <div aria-live="polite" role="status" className={toast ? "toast" : "sr-only"}>
        {toast && (
          <>
            <Check />
            {toast}
          </>
        )}
      </div>
    </>
  );
}
