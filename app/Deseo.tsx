"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, FlaskConical, LockKeyhole, RefreshCw, Sparkles, X } from "lucide-react";
import { useBrindis } from "./shared";
import { createAlias } from "./Dialogs";
import { Mural, Recommendation, WishIdeas } from "./Temas";
import type { CircleView } from "../lib/service";

const testCases = [
  {
    id: "match",
    label: "1. Tema conocido",
    hint: "Agrupa deseos de conversación en inglés",
    body: "Dejar de trabarme cuando hablo en inglés",
  },
  {
    id: "topic-new",
    label: "2. Otro tema",
    hint: "Sugiere un tema para sumar al mural",
    body: "Aprender a tocar la guitarra con amigos",
  },
  {
    id: "private",
    label: "3. Sin coincidencia",
    hint: "Guarda en privado sin inventar",
    body: "Quiero volar un barrilete en la costanera",
  },
  {
    id: "false-positive",
    label: "4. Evitar falso positivo",
    hint: "«Budín inglés» no va a inglés",
    body: "Hacer un budín inglés con confianza",
  },
] as const;

function Sumarse({ circle: c, solo }: { circle: CircleView; solo: () => void }) {
  const { busy, act } = useBrindis();
  const [accepted, agree] = useState(false);
  const [alias, rename] = useState(createAlias);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, []);
  return (
    <form
      className="invitation result-card"
      onSubmit={(event) => {
        event.preventDefault();
        if (!accepted || busy) return;
        void act({ op: "join", id: c.id, alias, accept: true }, "Ya estás en el círculo.");
      }}
    >
      <p className="st-kicker">Sumate al círculo{c.demo ? " · Ejemplo ficticio" : ""}</p>
      <h1 ref={title} tabIndex={-1}>
        {c.title}
      </h1>
      <p className="st-goal">{c.goal}</p>
      <label htmlFor="seudonimo">Tu alias en este círculo</label>
      <div>
        <input
          disabled={busy}
          id="seudonimo"
          value={alias}
          required
          minLength={3}
          maxLength={26}
          autoComplete="off"
          onChange={(e) => {
            rename(e.target.value);
            agree(false);
          }}
        />
        <button
          type="button"
          disabled={busy}
          aria-label="Elegir otro alias"
          title="Elegir otro alias"
          onClick={() => {
            rename(createAlias());
            agree(false);
          }}
        >
          <RefreshCw />
        </button>
      </div>
      <label className="agree">
        <input
          type="checkbox"
          disabled={busy}
          checked={accepted}
          onChange={(e) => agree(e.target.checked)}
        />
        <span>
          Acepto compartir mi alias, pasos y mensajes con el círculo. Mi deseo sigue privado.
        </span>
      </label>
      <div className="duo">
        <button className="gold" disabled={busy || !accepted || alias.trim().length < 3}>
          Confirmar y sumarme
        </button>
        <button className="free" type="button" disabled={busy} onClick={solo}>
          Seguir por mi cuenta
        </button>
      </div>
    </form>
  );
}

type Editor = {
  guiding: boolean;
  result: string;
  select: (id: string) => void;
  reset: () => void;
  value: string;
  type: (s: string) => void;
  problem: ReactNode;
  replay?: () => void;
  tester?: boolean;
  aiEnabled?:boolean;
};

export function Deseo({
  guiding,
  result,
  select,
  reset,
  value,
  type,
  problem,
  replay,
  tester = false,
  aiEnabled = false,
}: Editor) {
  const { data, act, busy, go } = useBrindis();
  const input = useRef<HTMLTextAreaElement>(null);
  const region = useRef<HTMLDivElement>(null);
  const recents = useRef<HTMLDetailsElement>(null);
  const examples = useRef<HTMLElement>(null);
  const returnTarget = useRef<Element | null>(null);
  const [joining, join] = useState<CircleView | null>(null);
  const [selected, showTopics] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [labOpen, setLabOpen] = useState(false);
  const wish = data.wishes.find((w) => w.id === result);
  const current = wish?.id || selected;
  const recent = data.wishes.slice(0, 3);
  const normalHome = guiding || (!saving && !joining && !wish && !selected);
  const body = value.trim().replace(/\s+/g, " ");
  const tooShort = value.length > 0 && body.length < 3;
  const duplicate=body.length>=3&&data.wishes.some(w=>w.body.trim().replace(/\s+/g," ").toLocaleLowerCase("es")===body.toLocaleLowerCase("es"));
  const valid = body.length >= 3 && !duplicate && !busy && !saving && !guiding;

  function focusInput() {
    requestAnimationFrame(() => input.current?.focus());
  }
  function closeResult() {
    reset();
    join(null);
    showTopics(null);
    const previous = selected && !wish ? returnTarget.current : null;
    returnTarget.current = null;
    requestAnimationFrame(() => {
      if (previous instanceof HTMLButtonElement && previous.isConnected) {
        previous.focus();
      } else {
        window.scrollTo(0, 0);
        region.current?.focus({ preventScroll: true });
      }
    });
  }
  function chooseTopic(id: string) {
    setLabOpen(false);
    returnTarget.current = document.activeElement;
    showTopics(id);
  }

  useEffect(() => {
    const field = input.current;
    if (!field) return;
    const resize = () => {
      field.style.overflowY = "hidden";
      field.style.height = "auto";
      field.style.height = field.scrollHeight + "px";
      if (field.scrollHeight > field.clientHeight) field.style.overflowY = "auto";
    };
    resize();
    // Font metrics and wrapping change both when rotating and when a font finishes loading.
    window.addEventListener("resize", resize);
    document.fonts?.addEventListener("loadingdone", resize);
    return () => {
      window.removeEventListener("resize", resize);
      document.fonts?.removeEventListener("loadingdone", resize);
    };
  }, [value, joining, guiding, normalHome]);

  useEffect(() => {
    if (current && !joining && !saving) {
      region.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [current, joining, saving]);

  async function save(share:boolean,joinGroup=false) {
    if (!valid) return;
    setSaving(true);
    setLabOpen(false);
    const ok = await act({ op: "add", body, share, aiReview:aiEnabled&&share, joinGroup:joinGroup?"personal-organizer-and-mural":null });
    setSaving(false);
    if (ok) {
      showTopics(null);
      type("");
      input.current?.blur();
      if (recents.current) recents.current.open = false;
    } else {
      focusInput();
    }
  }

  return (
    <div className={"st-studio" + (normalHome ? " wish-desk" : "")}>
      <div
        className="st-content"
        tabIndex={-1}
        ref={region}
        role="region"
        aria-label={
          normalHome
            ? "Escribir un deseo"
            : joining
              ? "Participar en el círculo"
              : wish
                ? "Guardado en privado"
                : "Tema elegido"
        }
      >
        {normalHome && (
          <h1 className="wish-title">¿Qué deseás <em>para 2027?</em></h1>
        )}
        {/* Reopening the tour must preserve the recommendation and any consent form in progress. */}
        <div className="wish-state" hidden={normalHome}>
          {saving ? (
            <p className="st-loading" role="status">
              <Sparkles aria-hidden /> Guardando en privado…
            </p>
          ) : joining ? (
            <Sumarse circle={joining} solo={closeResult} />
          ) : wish || selected ? (
            <Recommendation
              key={current}
              wish={wish}
              topicId={wish ? wish.topic : selected}
              back={closeResult}
            />
          ) : null}
        </div>
        {problem}
      </div>
      {normalHome && (
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            void save(true,true);
          }}
        >
          <label htmlFor="deseo" className="sr-only">Escribí tu deseo</label>
          <div className="composer-line" data-guide="editor">
            <textarea
              id="deseo"
              ref={input}
              aria-describedby="wish-hint"
              minLength={3}
              maxLength={240}
              rows={1}
              required
              value={value}
              readOnly={saving || busy}
              autoComplete="off"
              placeholder={normalHome ? "Este año quiero…" : "Escribí otro deseo…"}
              onChange={(e) => {
                if (current) {
                  reset();
                  showTopics(null);
                }
                setLabOpen(false);
                type(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void save(true,true);
                }
              }}
            />
            <button type="submit" aria-label="Guardar deseo y unirme al grupo" disabled={!valid}>
              Guardar y unirme <ArrowRight aria-hidden />
            </button>
          </div>
          <div className="composer-help">
            <p id="wish-hint">
              <LockKeyhole aria-hidden />
              <span aria-live="polite">
                {tooShort ? "Escribí al menos 3 caracteres." : duplicate ? "Ya tenés ese deseo guardado." : aiEnabled ? "La IA clasifica tu deseo y te suma al grupo. Tu correo se comparte con sus integrantes y el organizador para Google Chat." : "Tu deseo suma al tema. Tu correo se comparte con sus integrantes y el organizador para Google Chat."}
              </span>
              {value.length > 199 && <span>{value.length}/240</span>}
            </p>
            {body.length>=3 && <div className="composer-actions"><button type="button" disabled={!valid} onClick={()=>void save(true)}>Solo sumar al mural</button><button type="button" disabled={!valid} onClick={()=>void save(false)}>Guardar en privado</button></div>}
            {normalHome && !value.trim() && !labOpen && (
              <WishIdeas
                examples={tester ? () => {
                  setLabOpen(true);
                  requestAnimationFrame(() => examples.current?.focus());
                } : undefined}
                choose={(idea) => {
                  type(idea);
                  focusInput();
                }}
              />
            )}
          </div>
        </form>
      )}
      {tester && labOpen && normalHome && (
        <section className="lab-panel" ref={examples} tabIndex={-1} aria-label="Ejemplos ficticios">
          <div className="lab-head">
            <span>
              <FlaskConical aria-hidden /> Banco de pruebas · Ejemplos ficticios
            </span>
            <div className="lab-head-actions">
              {replay && (
                <button type="button" className="lab-mini" onClick={replay}>
                  Ver tutorial
                </button>
              )}
              <button
                type="button"
                className="card-icon"
                aria-label="Cerrar banco de pruebas"
                onClick={() => { setLabOpen(false); focusInput(); }}
              >
                <X aria-hidden />
              </button>
            </div>
          </div>
          <div className="lab-grid">
            {testCases.map((tc) => (
              <button
                key={tc.id}
                type="button"
                className="lab-case"
                disabled={busy || saving}
                onClick={() => {
                  type(tc.body);
                  setLabOpen(false);
                  requestAnimationFrame(() => input.current?.focus());
                }}
              >
                <strong>{tc.label}</strong>
                <span>“{tc.body}”</span>
                <small>{tc.hint}</small>
              </button>
            ))}
          </div>
        </section>
      )}
      <Mural hidden={!normalHome} choose={chooseTopic} />
      {normalHome && recent.length > 0 && (
        <div className="st-aux">
          <details className="constellation st-recent" ref={recents}>
            <summary>
              <LockKeyhole aria-hidden /> Deseos recientes
            </summary>
            <div className="constellation-head">
              <span>
                <LockKeyhole aria-hidden /> Guardados en privado ({data.wishes.length})
              </span>
              {data.wishes.length > 3 && (
                <button type="button" className="constellation-more" onClick={() => go("list")}>
                  Ver todos
                </button>
              )}
            </div>
            <div className="wish-ribbon">
              {recent.map((item) => {
                const t =
                  item.safe && item.topic
                    ? data.topics.find((x) => x.id === item.topic && !x.paused)
                    : null;
                const hasAffinity = !!t && data.totals.some(x=>x.id===t.id&&x.count>0);
                const active = result === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    className={"wish-pill" + (active ? " active" : "")}
                    aria-pressed={active}
                    onClick={() => {
                      showTopics(null);
                      if (recents.current) recents.current.open = false;
                      select(active ? "" : item.id);
                    }}
                  >
                    <span
                      className={"wish-dot" + (hasAffinity ? " affinity" : "")}
                      aria-hidden="true"
                    />
                    <span className="wish-pill-text">{item.body}</span>
                  </button>
                );
              })}
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
