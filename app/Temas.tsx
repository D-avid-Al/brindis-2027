"use client";
import { useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bike,
  BookOpen,
  Camera,
  Check,
  ChefHat,
  ChevronDown,
  Footprints,
  Globe2,
  Guitar,
  Languages,
  Leaf,
  MessageCircle,
  Mountain,
  Music2,
  PencilLine,
  Pencil,
  Trash2,
  Plus,
  RefreshCw,
  Sparkle,
  Sprout,
  UsersRound,
  Waves,
} from "lucide-react";
import { labelFor, prominence, type TopicTotal } from "../lib/temas";
import { useBrindis, Count, type Wish } from "./shared";
import type { CircleView } from "../lib/service";

export function Brillo({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 32 32" fill="currentColor">
      <path d="M16 0C17.5 12.8 19 14.3 32 16 19 17.6 17.6 19 16 32 14.5 19 13 17.6 0 16 13 14.4 14.4 13 16 0Z" />
    </svg>
  );
}

function Zapatilla() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12.5 10 9c2 3 5 3 7 0l2-2 4 8c2 3 6 4 8 6 1 1 1 4 1 6H13c-3 0-5-1-6-4L4 16c-.5-1-.3-2.6 1-3.5Z" />
      <path d="m22 13-4 2m6 1-4 2m6 1-3 2M5 19l8 4h19M1 27h5M1 23h2" />
    </svg>
  );
}
const icons: Record<string, typeof Sprout> = {
  english: MessageCircle,
  garden: Sprout,
  read: BookOpen,
  bike: Bike,
  walk: Footprints,
  guitar: Guitar,
  photo: Camera,
  portuguese: Languages,
  swim: Waves,
  mountain: Mountain,
  bread: ChefHat,
  draw: PencilLine,
  writing: PencilLine,
  sing: Music2,
  plants: Leaf,
  excel: Globe2,
};
const colors: Record<string, string> = {
  run: "#ffcf8e",
  english: "#bcadff",
  garden: "#b8e9a9",
  read: "#ffadc4",
  bike: "#89dcf4",
  swim: "#9fdcff",
  guitar: "#ffadc4",
  photo: "#b0e5ff",
  walk: "#ffd779",
  meditation: "#d2b1ff",
};

export function Orb({ id }: { id: string }) {
  const Icon = icons[id] || Sparkle;
  return (
    <span
      className="st-orb"
      aria-hidden="true"
      style={{ "--tone": colors[id] || "#ffc9a5" } as CSSProperties}
    >
      <span>{id === "run" ? <Zapatilla /> : <Icon />}</span>
      <Brillo className="st-glint" />
    </span>
  );
}

export function SharedControl({ w, compact = false }: { w: Wish; compact?: boolean }) {
  const { data, act, busy } = useBrindis();
  const key = w.sharedTopic || (w.safe ? w.topic : null);
  const name = labelFor(key);
  if (!key || !name) return null;
  const counted = data.wishes.some((item) => item.sharedTopic === key);
  const duplicate = counted && !w.sharedTopic;
  return (
    <div className={"st-permission" + (compact ? " st-compact" : "")}>
      <button
        type="button"
        disabled={busy}
        className={counted ? "is-counted" : ""}
        onClick={() =>
          void act(
            counted
              ? { op: "retract", topic: key }
              : { op: "contribute", id: w.id, topic: key, accept: true },
            counted
              ? "Retiraste tu aporte. Tu lista sigue intacta."
              : "Se sumó tu tema. Tu deseo sigue privado.",
          )
        }
      >
        {counted ? <Check aria-hidden /> : <Plus aria-hidden />}
        {counted ? "Retirar «" + name + "» del mural" : "Sumar «" + name + "» al mural"}
      </button>
      {!compact && (
        <small>
          {duplicate
            ? "Ya aportaste este tema con otro deseo. Contás una sola vez."
            : counted
              ? "Contás una sola vez por tema."
              : "Solo se suma el tema, sin tu nombre ni tu frase."}
        </small>
      )}
    </div>
  );
}

export function Recommendation({
  wish,
  topicId,
  back,
  invite,
}: {
  wish?: Wish;
  topicId: string | null;
  back: () => void;
  invite: (circle: CircleView) => void;
}) {
  const { data, go, show, busy } = useBrindis();
  const topic = data.topics.find((t) => t.id === topicId && !t.paused);
  const label = labelFor(topic?.id ?? null);
  const groups = topic
    ? data.circles.filter((c) => c.topic === topic.id && (!c.disabled || c.alias))
    : [];
  const circle = groups.find((c) => c.alias) || groups.find((c) => !c.demo) || groups[0];
  const count = data.totals.find((t) => t.id === topicId)?.count || 0;
  const mine = topicId && data.wishes.some((w) => w.sharedTopic === topicId);
  const others = Math.max(0, count - (mine ? 1 : 0));
  const eligible = wish?.safe || !wish;
  const personal = topic?.id.startsWith("private-");
  const matchTitle = circle?.title || label || (personal ? "Ideas afines" : "Solo para vos");
  const create = () => show({ kind: "create", topic: label && topic ? topic.id : "new" });
  return (
    <section
      className="st-result st-in"
      aria-label={wish ? "Tu deseo guardado" : "Tema compartido"}
    >
      {topic ? <Orb id={topic.id} /> : <Brillo className="st-single" />}
      <p className="st-kicker">
        {wish ? (
          <>
            <Check aria-hidden /> Guardado en privado
          </>
        ) : (
          "Tema compartido"
        )}
      </p>
      {wish && (
        <div className="st-own">
          <p>“{wish.body}”</p>
          <button
            type="button"
            className="card-icon"
            aria-label="Editar este deseo"
            title="Editar deseo"
            disabled={busy}
            onClick={() => show({ kind: "edit", wish })}
          >
            <Pencil aria-hidden />
          </button>
          <button
            type="button"
            className="card-icon"
            aria-label="Eliminar este deseo"
            title="Eliminar deseo"
            disabled={busy}
            onClick={() => show({ kind: "remove", wish })}
          >
            <Trash2 aria-hidden />
          </button>
        </div>
      )}
      {circle?.demo && <span className="fiction-tag">Ejemplo ficticio</span>}
      <h1>{matchTitle}</h1>
      <p className="st-reason">
        {circle && topic
          ? "La idea del círculo es " + topic.why + "."
          : !eligible
            ? "Para cuidar tu privacidad, no sugerimos un tema. Evitá incluir contactos o datos sensibles."
            : personal
              ? "Tenés deseos parecidos en tu lista. Esa coincidencia es privada."
              : wish?.manual && !topic
                ? "Elegiste guardar este deseo sin tema."
                : !topic || !label
                  ? "Por ahora no hay una coincidencia clara. Podés volver a verlo en Mis deseos."
                  : "Todavía no hay un círculo para este tema. Podés proponer el primero."}
      </p>
      {circle && circle.count > 0 && (
        <p className="st-members">
          <Count n={circle.count} word="integrante" />
          {circle.alias ? " · Ya participás" : ""}
        </p>
      )}
      {(others > 0 || (mine && !wish)) && label && (
        <p className="st-others">
          <UsersRound aria-hidden />
          {others > 0 ? (
            <>
              {others === 1 ? "Otra persona eligió" : others + " personas más eligieron"} «{label}».
            </>
          ) : (
            "Tu aporte es el primero para este tema."
          )}
        </p>
      )}
      <div className="st-actions">
        {circle ? (
          <button
            className="st-btn"
            disabled={busy}
            onClick={() => (circle.alias ? go("room", circle.id) : invite(circle))}
          >
            {circle.alias ? "Ver mi plan" : "Conocer el círculo"} <ArrowUpRight aria-hidden />
          </button>
        ) : (
          eligible &&
          topic && (
            <button disabled={busy} className="st-btn" onClick={create}>
              <Plus aria-hidden /> Crear un círculo
            </button>
          )
        )}
        <button className="st-link" disabled={busy} onClick={back}>
          {wish && circle && !circle.alias ? (
            "Seguir por mi cuenta"
          ) : (
            <>
              <ArrowLeft aria-hidden /> Volver al mural
            </>
          )}
        </button>
      </div>
      {wish && <SharedControl w={wish} />}
      {wish?.safe && !topic && !wish.manual && (
        <button
          type="button"
          className="st-link st-pick"
          disabled={busy}
          onClick={() => show({ kind: "tag", wish })}
        >
          Elegir un tema
        </button>
      )}
    </section>
  );
}

function SkyMap({ items, pick }: { items: TopicTotal[]; pick: (id: string) => void }) {
  const { busy } = useBrindis();
  const head = items.slice(0, 5);
  const order = [[0], [0, 1], [1, 0, 2], [2, 0, 1, 3], [3, 1, 0, 2, 4]][head.length - 1];
  const dots = order.map((rank, i) => [((i + 0.5) * 100) / head.length, [41, 68, 27, 63, 38][i]]);
  return (
    <div className="st-map" data-size={head.length}>
      <svg
        className="st-trace"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden
      >
        <polyline
          points={dots.map((pt) => pt.join(",")).join(" ")}
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          strokeDasharray="3 5"
        />
      </svg>
      <ul style={{ "--size": head.length } as CSSProperties}>
        {order.map((rank, i) => {
          const t = head[rank];
          return (
            <li
              key={t.id}
              style={
                {
                  "--weight": prominence(t.count),
                  "--rise": dots[i][1] + "%",
                  "--delay": i * 55 + "ms",
                } as CSSProperties
              }
              data-rank={rank}
            >
              <button type="button" disabled={busy} onClick={() => pick(t.id)}>
                <Orb id={t.id} />
                <strong>{t.name}</strong>
                <span className="st-count">
                  <Count n={t.count} word="persona" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Mural({
  choose,
  preview = false,
}: {
  choose: (key: string) => void;
  preview?: boolean;
}) {
  const {
    data: { totals },
    busy,
    refresh,
  } = useBrindis();
  const [all, toggle] = useState(false);
  return (
    <section
      className={"st-main st-in" + (all ? " st-show-all" : "")}
      aria-label="Temas compartidos"
    >
      {preview && totals.length > 0 && (
        <p className="st-preview">Prueba local con datos ficticios</p>
      )}
      <h1>
        {totals.length > 0 ? <>Lo que queremos <em>para 2027</em></> : <>¿Qué deseás <em>para 2027?</em></>}
      </h1>
      {totals.length > 0 ? (
        <>
          <div className="st-explain">
            <span>Cada persona cuenta una vez por tema.</span>
            <button
              onClick={refresh}
              disabled={busy}
              aria-label="Actualizar los temas"
              title="Actualizar los temas"
            >
              <RefreshCw aria-hidden />
            </button>
          </div>
          <SkyMap items={totals} pick={choose} />
          {totals.length > 5 && (
            <>
              <button
                className="st-more"
                aria-expanded={all}
                aria-controls="st-rest"
                onClick={() => toggle(!all)}
              >
                {all ? "Ver menos" : "Ver los " + totals.length + " temas"}{" "}
                <ChevronDown aria-hidden />
              </button>
              <ul className="st-rest" id="st-rest" hidden={!all}>
                {totals.slice(5).map((t) => (
                  <li key={t.id}>
                    <button disabled={busy} onClick={() => choose(t.id)}>
                      {t.name}
                      <span>
                        <Count n={t.count} word="persona" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      ) : (
        <div className="st-empty st-empty-intro">
          <p>Empezá con algo que te gustaría cumplir este año. Vos elegís qué compartir.</p>
        </div>
      )}
    </section>
  );
}

export function EmptyMuralActions({ idea }: { idea: (s: string) => void }) {
  const { busy, refresh } = useBrindis();
  return (
    <div className="st-empty-actions">
      <div className="st-inspiration" aria-label="Ideas para inspirarte">
        <span>Ideas para empezar</span>
        <div className="st-inspiration-list">
          {([{ label: "Correr 5 km", Icon: Footprints }, { label: "Hablar inglés con confianza", Icon: MessageCircle }, { label: "Armar una huerta", Icon: Sprout }] as const).map(({label, Icon}) => (
            <button key={label} type="button" onClick={() => idea(label)} disabled={busy}>
              <Icon aria-hidden />{label}<Plus className="st-idea-plus" aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <div className="st-mural-status">
        <div className="st-mural-status-copy">
          <UsersRound aria-hidden />
          <div><strong>Mural del equipo</strong><span>Todavía no hay temas compartidos.</span></div>
        </div>
        <button type="button" onClick={refresh} disabled={busy} aria-label="Actualizar temas" title="Actualizar temas"><RefreshCw aria-hidden /></button>
      </div>
    </div>
  );
}
