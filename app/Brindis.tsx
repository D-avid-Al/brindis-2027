"use client";
import { lazy, Suspense, useEffect, useEffectEvent, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CircleHelp,
  Ellipsis,
  LockKeyhole,
  RefreshCw,
  SlidersHorizontal,
  UsersRound,
} from "lucide-react";
import type { State, Room } from "../lib/service";
import { labelFor, type TopicTotal } from "../lib/temas";
import { Context, useBrindis, type Screen, type Modal } from "./shared";
import { WishList, Facilitation } from "./Home";
import { CircleRoom } from "./CircleRoom";
import { Dialogs } from "./Dialogs";
import { Portada } from "./Cielo";
import { Guia } from "./GuiaBrindis";
import { Poster } from "./Poster";
import { Brillo } from "./Temas";
import Fireworks from "./Fireworks";
import { Deseo } from "./Deseo";

import type { BrindisAuth } from "../lib/firebase-settings";
const FirebaseSignIn = lazy(() => import("./FirebaseSignIn").then((m) => ({default: m.FirebaseSignIn})));

function PortadaVideo() {
  const [animate, setAnimate] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // The approved movie is landscape. Keep the full Obelisk in view in portrait
    // and skip the video download for reduced-motion and narrow viewports.
    const motion = window.matchMedia("(prefers-reduced-motion: reduce), (max-aspect-ratio: 3/4)");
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
      aria-hidden="true"
      onPlaying={() => setReady(true)}
      onError={() => setReady(false)}
    />
  );
}

type Stage = "cover" | "app";
const tutorialKey = "brindis:tutorial:temas-v2";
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

function Top({ replay, cover, logOut }: { replay: () => void; cover: () => void; logOut?: () => void }) {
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
        aria-label="2027 TELUS Digital, volver a la portada"
        onClick={cover}
        disabled={busy}
      >
        <Brillo /> <span>2027 <i>·</i> TELUS Digital</span>
      </button>
      <div className="pocket" ref={box}>
        <button
          type="button"
          className="st-replay"
          disabled={busy}
          onClick={replay}
          aria-label="Volver a ver la guía"
          title="Volver a ver la guía"
        >
          <CircleHelp aria-hidden />
          <span>Guía</span>
        </button>
        <button className="mybook" data-guide="wishes" title="Mis deseos" disabled={busy} onClick={() => go("list")}>
          <BookOpen aria-hidden /> <span>Mis deseos</span>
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
            <button onClick={() => go("home")}>
              <UsersRound /> Mural del equipo
            </button>
            {data.facilitator && (
              <button onClick={() => go("admin")}>
                <SlidersHorizontal /> Facilitación
              </button>
            )}
            <button onClick={() => show({ kind: "help" })}>
              <LockKeyhole /> Privacidad y afinidad
            </button>
            {logOut && <button type="button" disabled={busy} onClick={logOut}>Cerrar sesión</button>}
            <small>
              Prototipo privado · No es un lanzamiento oficial de TELUS Digital.
            </small>
          </div>
        )}
      </div>
    </header>
  );
}

export default function Brindis({ tester = false, showcase = false, aiEnabled=false, customMail=false, chatAutoPublic=false, mockTotals, signIn }: { tester?: boolean; showcase?:boolean; aiEnabled?:boolean; customMail?:boolean; chatAutoPublic?:boolean; mockTotals?:TopicTotal[]; signIn: BrindisAuth }) {
  const firebase = !showcase && signIn.mode === "firebase" ? signIn.options : null;
  const sessionVersion = useRef(0);
  const [stage, stageTo] = useState<Stage>("cover");
  const [guideOpen, setGuideOpen] = useState(false);
  const [leavingCover, setLeavingCover] = useState(false);
  const [fadingPyro, setFadingPyro] = useState(false);
  const [result, resultTo] = useState("");
  const [value, type] = useState("");
  const [data, set] = useState<State>();
  const [room, open] = useState<Room | null>(null);
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const [auth, login] = useState(false);
  const [unavailableRoom, denyRoom] = useState(false);
  const [screen, screenTo] = useState<Screen>("home");
  const [modal, dialog] = useState<Modal | null>(null);
  const [toast, message] = useState("");
  const locked = useRef(false);
  const requestVersion = useRef(0);
  const connectionReading = useRef(false);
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
    if (area !== "home") setGuideOpen(false);
    screenTo(area);
    resultTo("");
    warn("");
    dialog(null);
    if (area !== "room") open(null);
    if (write && window.location.hash !== href(area, id))
      history.pushState(null, "", href(area, id));
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      document.getElementById("contenido")?.focus({ preventScroll: true }),
    );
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
    requestVersion.current++;
    denyRoom(false);
    wait(true);
    warn("");
    const version = sessionVersion.current;
    try {
      const headers = new Headers();
      if (firebase) {
        const { firebaseAuth } = await import("../lib/firebase-browser");
        const auth = firebaseAuth(firebase);
        await auth.authStateReady();
        const token = await auth.currentUser?.getIdToken();
        if (token) headers.set("Authorization", "Bearer " + token);
      }
      if (action) {
        headers.set("Content-Type", "application/json");
        headers.set("X-Brindis", "1");
      }
      const url = "/api/brindis" + (circle ? "?circle=" + encodeURIComponent(circle) : "");
      const res = showcase ? (await import("../lib/showcase")).showcaseRequest(action,mockTotals) : await fetch(url, {
        cache: "no-store",
        headers,
        signal: AbortSignal.timeout(action?.op==="createGoogleChat"?40000:15000),
        ...(action
          ? {
              method: "POST",
              body: JSON.stringify(action),
            }
          : {}),
      });
      if (version !== sessionVersion.current) return false;
      login(res.status === 401);
      if ((res.status === 403 || res.status === 404) && circle) {
        denyRoom(true);
        open(null);
        if (screen === "room") screenTo("home");
      }
      if (res.status === 401) {
        // Expiration must also remove the last private response and any open form.
        set(undefined);
        open(null);
        dialog(null);
        type("");
        resultTo("");
        message("");
      }
      if (!res.headers.get("content-type")?.includes("application/json")) {
        throw new Error("No se pudo abrir tu lista. Recargá la página.");
      }
      const obj = (await res.json()) as { state: State; room: Room | null; error?: string };
      if (version !== sessionVersion.current) return false;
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
        resultTo("");
        const label = labelFor(saved?.sharedTopic ?? null,obj.state.topics);
        say(label ? `Deseo guardado · ${label} sumado al mural.` : saved?.aiPending ? "Deseo guardado · tema pendiente de revisión IA." : "Tu deseo quedó guardado en privado.");
      }
      if (obj.room && (!room || room.id !== obj.room.id || screen !== "room")) {
        switchTo("room", obj.room.id, write);
      } else if (action?.op === "leave") {
        switchTo("home");
      } else if (target && !obj.room) {
        switchTo(target === "admin" && !obj.state.facilitator ? "home" : target, undefined, write);
      }
      if (notice) say(notice);
      return true;
    } catch (e) {
      if (version !== sessionVersion.current) return false;
      warn(
        e instanceof Error && e.name === "Error"
          ? e.message
          : action
            ? "No pudimos confirmar el cambio. Actualizá la vista antes de repetirlo."
            : "No pudimos conectar. Revisá tu conexión y volvé a intentar.",
      );
      return false;
    } finally {
      locked.current = false;
      wait(false);
    }
  }

  function focusStage() {
    requestAnimationFrame(() =>
      document.getElementById("contenido")?.focus({ preventScroll: true }),
    );
  }

  function cover() {
    if (locked.current) return;
    clearTimeout(transitionTimer.current);
    clearTimeout(pyroTimer.current);
    setLeavingCover(false);
    setFadingPyro(false);
    history.pushState(null, "", location.pathname + location.search);
    stageTo("cover");
    setGuideOpen(false);
    set(undefined);
    open(null);
    warn("");
    dialog(null);
    focusStage();
  }

  function enterImmediate() {
    setLeavingCover(false);
    if (!guided.current && !seen()) setGuideOpen(true);
    stageTo("app");
    screenTo("home");
    resultTo("");
    if (location.hash !== "#deseos") history.pushState(null, "", "#deseos");
    focusStage();
  }

  function enter() {
    if (locked.current || leavingCover) return;
    // One fresh read per entry, even if the cover or the guide lasts longer than the request.
    set(undefined);
    open(null);
    login(false);
    void request(undefined, undefined, undefined, undefined, false);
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
    setGuideOpen(false);
  }

  function replayGuide() {
    setGuideOpen(true);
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
      set(undefined);
      open(null);
      stageTo("cover");
      setGuideOpen(false);
      focusStage();
      return;
    }
    stageTo("app");
    if (h === "#deseos" && !guided.current && !seen()) setGuideOpen(true);
    if (firebase && new URL(location.href).searchParams.get("brindis-login") === "1") {
      set(undefined);
      open(null);
      login(true);
      warn("Confirmá tu acceso por correo.");
      return;
    }
    if (match || h === "#circulos") {
      history.replaceState(null, "", "#deseos");
      void request(undefined, undefined, undefined, "home", false);
    }
    else {
      void request(
        undefined,
        undefined,
        undefined,
        h === "#facilitacion"
            ? "admin"
            : h === "#lista"
              ? "list"
              : "home",
        false,
      );
    }
  }

  // Use the latest data when a history entry is revisited, without resubscribing
  // on every keystroke or capturing the initial empty session.
  const syncHistory = useEffectEvent(() => {
    if (!locked.current) loadPage();
  });
  useEffect(() => {
    let active = true;
    const back = () => syncHistory();
    if (new URL(location.href).searchParams.get("brindis-login") === "1" && !location.hash) {
      history.replaceState(null, "", location.pathname + location.search + "#deseos");
    }
    if (location.hash)
      queueMicrotask(() => {
        if (active) back();
      });
    window.addEventListener("popstate", back);
    return () => {
      active = false;
      window.removeEventListener("popstate", back);
      clearTimeout(timer.current);
      clearTimeout(transitionTimer.current);
      clearTimeout(pyroTimer.current);
    };
  }, []);

  const clearFirebaseSession = useEffectEvent(() => {
    sessionVersion.current += 1;
    set(undefined);
    open(null);
    dialog(null);
    type("");
    resultTo("");
    message("");
    login(true);
    warn("Iniciá sesión para ver tus deseos.");
  });
  useEffect(() => {
    if (!firebase) return;
    let mounted = true;
    let unsub: (() => void) | undefined;
    let previous: string | undefined;
    void import("../lib/firebase-browser").then(({firebaseAuth}) => {
      if (!mounted) return;
      unsub = firebaseAuth(firebase).onAuthStateChanged((user) => {
        if (previous && previous !== user?.uid) clearFirebaseSession();
        previous = user?.uid;
      });
    }).catch(() => {});
    return () => { mounted = false; unsub?.(); };
  }, [firebase]);

  // Poll only memberships in an authenticated, visible page; no loading lock or form resets.
  const pollConnections = useEffectEvent(async () => {
    if (!firebase || showcase || stage !== "app" || !data?.connections.length || locked.current || connectionReading.current || document.visibilityState !== "visible") return;
    const version=sessionVersion.current, operation=requestVersion.current;
    connectionReading.current=true;
    try {
      const {firebaseAuth}=await import("../lib/firebase-browser");
      const auth=firebaseAuth(firebase);await auth.authStateReady();
      const token=await auth.currentUser?.getIdToken();
      if(!token)return;
      const response=await fetch("/api/brindis?connections=1",{headers:{Authorization:"Bearer "+token},cache:"no-store",signal:AbortSignal.timeout(10000)});
      if(!response.ok)return;
      const payload=await response.json() as {connections:State["connections"]};
      if(version!==sessionVersion.current||operation!==requestVersion.current||locked.current||!Array.isArray(payload.connections))return;
      set(previous=>previous?{...previous,connections:payload.connections}:previous);
    }catch{}finally{connectionReading.current=false}
  });
  const hasConnections=!!data?.connections.length;
  useEffect(()=>{
    if(!firebase||showcase||stage!=="app"||!hasConnections)return;
    const check=()=>void pollConnections();
    const interval=window.setInterval(check,20000);
    window.addEventListener("focus",check);
    document.addEventListener("visibilitychange",check);
    return ()=>{window.clearInterval(interval);window.removeEventListener("focus",check);document.removeEventListener("visibilitychange",check)};
  },[firebase,showcase,stage,hasConnections]);

  async function logOut() {
    if (!firebase || locked.current) return;
    try {
      const {firebaseAuth} = await import("../lib/firebase-browser");
      await firebaseAuth(firebase).signOut();
      cover();
    } catch {
      warn("No pudimos cerrar la sesión. Probá de nuevo.");
    }
  }

  function go(area: Screen, id?: string) {
    if (locked.current) return;
    if (area === "room" || area === "browse") switchTo("home");
    else switchTo(area);
  }

  const ctx = data
    ? {
        data,
        room,
        busy,
        chatConfig:(data.facilitator||chatAutoPublic)?firebase??undefined:undefined,
        act: (b: Record<string, unknown>, n?: string) => request(b, undefined, n),
        go,
        show,
        say,
        refresh: () => {
          void request(undefined, room?.id, "Ya estás al día.");
        },
      }
    : null;

  function retry() {
    if (unavailableRoom) void request(undefined, undefined, undefined, "home");
    else if (!data) loadPage();
    else void request(undefined, room?.id);
  }

  const issue =
    error && !modal ? (
      <div role="alert" className={"st-issue" + (auth ? " st-signin" : "")}>
        {auth && (
          <>
            <LockKeyhole aria-hidden />
            <h1>Tu lista es privada</h1>
          </>
        )}
        <p>{unavailableRoom && !auth ? "Este círculo no está disponible para tu cuenta." : error}</p>
        {auth && firebase ? (
          <Suspense fallback={<p role="status">Cargando opciones de acceso.</p>}>
            <FirebaseSignIn customMail={customMail} options={firebase} onSignedIn={loadPage} />
          </Suspense>
        ) : auth && signIn.mode === "sites" ? (
          <a className="st-btn" href="/signin-with-chatgpt?return_to=%2F%23deseos" target="_top">
            Iniciar sesión
          </a>
        ) : (
          <button disabled={busy} onClick={retry}>
            {unavailableRoom ? <ArrowLeft aria-hidden /> : <RefreshCw aria-hidden />}{" "}
            {unavailableRoom
              ? "Volver a escribir"
              : data
                ? "Actualizar vista"
                : "Volver a intentar"}
          </button>
        )}
        {!data && (
          <button type="button" className="st-link" onClick={cover} disabled={busy}>
            Volver a la portada
          </button>
        )}
      </div>
    ) : null;

  const primary = stage !== "app" || screen === "home" || !data;
  const scene = (
    <main
      id="contenido"
      tabIndex={-1}
      className={primary ? "cinema " + stage + (leavingCover ? " transitioning" : "") : "secondary"}
    >
      {primary ? (
        <>
          <div className="sky" aria-hidden="true">
            <Poster cover={stage === "cover"} />
            {stage === "cover" && <PortadaVideo />}
            <Fireworks active={stage === "cover" && !leavingCover} fading={fadingPyro} />
          </div>
          {stage === "cover" ? (
            <Portada enter={enter} leaving={leavingCover} tester={tester} />
          ) : data ? (
            <div className="writer">
              <Top
                replay={replayGuide}
                cover={cover}
                logOut={firebase ? () => void logOut() : undefined}
              />
              {showcase && <div className="showcase-disclaimer" role="status">{mockTotals?`Simulación · ${mockTotals.reduce((n,t)=>n+t.count,0)} aportes ficticios. Tus pruebas quedan en esta pestaña y no afectan el mural real.`:"Modo demo · Los deseos de prueba se guardan solo en esta pestaña; no se comparten online."} {mockTotals&&<a href="/" style={{color:"inherit",textDecoration:"underline"}}>Volver a la app real</a>}</div>}
              <Deseo
                guiding={guideOpen}
                value={value}
                type={type}
                result={result}
                tester={tester}
                aiEnabled={aiEnabled&&(!showcase||!!mockTotals)}
                replay={replayGuide}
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
            <div className="waiting">
              {issue || (
                <p className="st-loading" role="status">
                  <Brillo /> Abriendo tu lista…
                </p>
              )}
            </div>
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
                <Brillo /> 2027 · TELUS Digital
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
      {data ? (
        <Context.Provider value={ctx}>
          {scene}
          {modal && <Dialogs d={modal} error={error} />}
          {guideOpen && stage === "app" && screen === "home" && !modal && <Guia finish={finish} />}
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
