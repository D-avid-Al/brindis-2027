"use client";
import { useRef, useState, useEffect, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUp,
  Check,
  LockKeyhole,
  RefreshCw,
  Sparkles,
  Stars,
  UsersRound,
} from "lucide-react";
import { Count, useBrindis } from "./shared";
import { Estela } from "./Cielo";
import { createAlias } from "./Dialogs";
import type { CircleView } from "../lib/service";

function Sumarse({ circle: c, solo }: { circle: CircleView; solo: () => void }) {
  const { busy, act } = useBrindis();
  const [accepted, agree] = useState(false);
  const [alias, rename] = useState(createAlias);
  return (
    <form
      className="invitation result-card"
      onSubmit={(event) => {
        event.preventDefault();
        if (!accepted || busy) return;
        void act({ op: "join", id: c.id, alias, accept: true }, "Ya estás en el círculo.");
      }}
    >
      <p className="overline">
        Sumarte a {c.title}
        {c.demo ? " · Ejemplo ficticio" : ""}
      </p>
      <label htmlFor="seudonimo">Tu alias en este círculo</label>
      <div>
        <input
          autoFocus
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
  result: string;
  select: (id: string) => void;
  reset: () => void;
  value: string;
  type: (s: string) => void;
  problem: ReactNode;
};

export function Deseo({ result, select, reset, value, type, problem }: Editor) {
  const { data, act, busy, go } = useBrindis();
  const field = useRef<HTMLTextAreaElement>(null);
  const [joining, join] = useState(false);
  const [saving, save] = useState(false);
  const [draft, setDraft] = useState("");

  const w = data.wishes.find((item) => item.id === result);
  const topic =
    w?.safe && w.topic ? data.topics.find((t) => t.id === w.topic && !t.paused) : null;
  const matches = topic
    ? data.circles.filter((item) => item.topic === topic.id && (!item.disabled || item.alias))
    : [];
  const c = matches.find((item) => item.alias) || matches[0];
  const ready = value.trim().replace(/\s+/g, " ").length >= 3 && !busy;

  function solo() {
    reset();
    join(false);
    requestAnimationFrame(() => field.current?.focus());
  }

  useEffect(() => {
    const a = field.current;
    if (a) {
      a.style.height = "auto";
      a.style.height = a.scrollHeight + "px";
    }
  }, [value, joining]);

  async function submit() {
    if (!ready || saving) return;
    const text = value.trim().replace(/\s+/g, " ");
    setDraft(text);
    save(true);
    const ok = await act({ op: "add", body: text });
    save(false);
    setDraft("");
    if (ok) {
      type("");
      field.current?.blur();
    }
  }

  const recent = data.wishes.slice(0, 3);

  return (
    <div className="studio">
      <div className="thought">
        <div
          key={(saving ? "saving" : result) + (joining ? "invite" : "")}
          className="response"
          aria-live="polite"
          aria-atomic="true"
        >
          {saving ? (
            <div className="result-card saving-card" role="status">
              <div className="status-row">
                <span className="status-pill gold-pill">
                  <Sparkles aria-hidden /> Guardando tu deseo…
                </span>
              </div>
              <p className="saved-wish">“{draft}”</p>
              <p className="why">Revisando afinidades en privado, sin salir de esta pantalla.</p>
            </div>
          ) : c && joining ? (
            <Sumarse circle={c} solo={solo} />
          ) : w && c && topic ? (
            <div className="result-card matched-card">
              <div className="status-row">
                <span className="status-pill ok-pill">
                  <Check aria-hidden /> Deseo guardado en privado
                </span>
                {c.demo && <span className="fiction-tag">Ejemplo ficticio</span>}
              </div>
              <p className="saved-wish">“{w.body}”</p>
              <div className="match-divider" aria-hidden="true" />
              <p className="overline">Círculo afín sugerido</p>
              <h1 className="result-title">{c.title}</h1>
              <p className="why">Coincide porque acá también quieren {topic.why}.</p>
              <p className="circle-meta">
                <UsersRound aria-hidden /> <Count n={c.count} word="integrante" />
                {c.alias ? " · Ya participás" : ""}
              </p>
              <div className="duo">
                <button
                  className="gold"
                  disabled={busy}
                  onClick={() => (c.alias ? go("room", c.id) : join(true))}
                >
                  {c.alias ? "Ver mi círculo" : "Sumarme"}
                  <ArrowRight aria-hidden />
                </button>
                <button className="free" disabled={busy} onClick={solo}>
                  {c.alias ? "Escribir otro deseo" : "Seguir por mi cuenta"}
                </button>
              </div>
            </div>
          ) : w ? (
            <div className="result-card private-card">
              <div className="status-row">
                <span className="status-pill ok-pill">
                  <LockKeyhole aria-hidden /> Guardado en privado
                </span>
              </div>
              <p className="saved-wish">“{w.body}”</p>
              <h1 className="result-title">Tu deseo quedó guardado en privado</h1>
              <p className="why">
                {w.safe
                  ? "Por ahora no hay un círculo afín. Solo vos podés verlo, sin forzar ninguna coincidencia."
                  : "Solo vos podés verlo. Para cuidarte, evitá incluir contactos o datos sensibles."}
              </p>
              <div className="duo">
                <button className="free" type="button" disabled={busy} onClick={solo}>
                  Escribir otro deseo
                </button>
              </div>
            </div>
          ) : (
            <div className="greeting">
              <Estela step={4} />
              <h1>
                ¿Qué deseás <em>para 2027?</em>
              </h1>
              <p className="lead">
                Escribilo en privado. Si hay un círculo afín, te lo mostramos acá mismo.
              </p>
            </div>
          )}
        </div>
        {problem}
      </div>

      {!(c && joining) && recent.length > 0 && (
        <section className="constellation" aria-label="Tus deseos guardados">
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
              const hasCircle =
                !!t && data.circles.some((x) => x.topic === t.id && (!x.disabled || x.alias));
              const active = result === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  className={"wish-pill" + (active ? " active" : "")}
                  aria-pressed={active}
                  onClick={() => {
                    join(false);
                    select(active ? "" : item.id);
                  }}
                >
                  <span className={"wish-dot" + (hasCircle ? " affinity" : "")} aria-hidden="true" />
                  <span className="wish-pill-text">{item.body}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {!(c && joining) && (
        <form
          className={"pen" + (saving ? " saving" : "")}
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <div className="ink">
            <Stars aria-hidden />
            <textarea
              id="deseo"
              ref={field}
              aria-label="Escribí tu deseo"
              aria-describedby="privado"
              maxLength={240}
              rows={1}
              required
              minLength={3}
              value={value}
              readOnly={saving}
              autoComplete="off"
              placeholder="Escribí tu deseo para 2027…"
              onChange={(e) => {
                if (result) reset();
                type(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void submit();
                }
              }}
            />
            <button
              type="submit"
              aria-label="Guardar deseo"
              title="Guardar deseo"
              disabled={!ready || saving}
            >
              <ArrowUp aria-hidden />
            </button>
          </div>
          <p id="privado">
            {saving ? (
              "Guardando en privado…"
            ) : (
              <>
                <LockKeyhole aria-hidden /> Solo vos podés ver tus deseos
              </>
            )}
            {value.length > 180 && <span>{value.length}/240</span>}
          </p>
        </form>
      )}
    </div>
  );
}
