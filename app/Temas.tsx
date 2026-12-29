"use client";
import { useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bike,
  BookOpen,
  Camera,
  Code2,
  ShieldCheck,
  GraduationCap,
  GitMerge,
  Cloud,
  Cpu,
  RotateCw,
  Check,
  ChefHat,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  Footprints,
  FlaskConical,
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
import { labelFor, prominence } from "../lib/temas";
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
  python: Code2, typescript: Code2, testing: ShieldCheck, cloud: Cloud, security: ShieldCheck, mentorship: UsersRound, certification: GraduationCap, opensource: GitMerge, ai: Cpu,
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
  const shortLabel = counted ? "Retirar del mural" : "Sumar al mural";
  return (
    <div className={"st-permission" + (compact ? " st-compact" : "")}>
      <button
        type="button"
        disabled={busy}
        className={counted ? "is-counted" : ""}
        aria-label={compact ? shortLabel + " · " + name : undefined}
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
        {compact ? shortLabel : counted ? "Retirar «" + name + "» del mural" : "Sumar «" + name + "» al mural"}
      </button>
      {!compact && (
        <small>
          {duplicate
            ? "Ya aportaste este tema con otro deseo. Contás una sola vez."
            : counted
              ? "Contás una sola vez por tema."
              : "Se comparte solo el tema, sin tu nombre ni tu frase."}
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
  const matchTitle = circle?.title || label || (personal ? "Ideas afines" : "Tema compartido");
  const savedOnly = wish && !topic;
  const create = () => show({ kind: "create", topic: label && topic ? topic.id : "new" });
  return (
    <section
      className="st-result st-in"
      aria-label={wish ? "Tu deseo guardado" : "Tema compartido"}
    >
      {!wish && topic && <Orb id={topic.id} />}
      {savedOnly ? (
        <h1>Guardado en privado</h1>
      ) : (
        <p className="st-kicker">
          {wish
            ? <><Check aria-hidden /> Guardado en privado</>
            : <>Tema compartido{circle?.demo && " · Ejemplo ficticio"}</>}
        </p>
      )}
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
      {wish && circle?.demo && <span className="fiction-tag">Círculo de ejemplo</span>}
      {!savedOnly && <h1>{matchTitle}</h1>}
      <p className="st-reason">
        {circle && topic
          ? "La propuesta es " + topic.why + "."
          : !eligible
            ? "Para cuidar tu privacidad, no sugerimos un tema. Evitá incluir contactos o datos sensibles."
            : personal
              ? "Tenés deseos parecidos en tu lista. Esa coincidencia es privada."
              : wish?.manual && !topic
                ? "Elegiste guardar este deseo sin tema."
                : !topic || !label
                  ? "Todavía no hay una coincidencia clara. Tu deseo queda en Mis deseos."
                  : "Este tema todavía no tiene un círculo. Podés crear el primero."}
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
              {others === 1
                ? (mine ? "Otra persona eligió" : "Una persona eligió")
                : others + (mine ? " personas más eligieron" : " personas eligieron")} «{label}».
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
              <ArrowLeft aria-hidden /> {wish ? "Volver a escribir" : "Volver al mural"}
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

const previewSize = 5;

export function Mural({
  hidden,
  choose,
  preview = false,
}: {
  hidden: boolean;
  choose: (id: string) => void;
  preview?: boolean;
}) {
  const { data: { totals }, busy, refresh } = useBrindis();
  const [expanded, setExpanded] = useState(false);
  const firstExtra = useRef<HTMLButtonElement>(null);
  const empty = totals.length === 0;
  const peak = totals[0]?.count ?? 0;
  return (
    <section className="mural" hidden={hidden} aria-labelledby="mural-heading">
      <div className="mural-head" data-guide="mural">
        <div>
          <h2 id="mural-heading">Mural del equipo</h2>
          {empty && <p>Acá van los temas que el equipo decida compartir.</p>}
          {!empty && preview && <p className="mural-test">Prueba local con datos ficticios</p>}
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={busy}
          aria-label="Actualizar temas"
          title="Actualizar temas"
        >
          <RefreshCw aria-hidden />
        </button>
      </div>
      {!empty && (
        <ul className="mural-topics" id="mural-topics">
          {totals.map(({ id, name, count }, index) => {
            const Icon = icons[id] || Sparkle;
            const scale = { "--weight": prominence(count, peak) } as CSSProperties;
            return (
              <li key={id} style={scale} hidden={!expanded && index >= previewSize}>
                <button
                  type="button"
                  ref={index === previewSize ? firstExtra : undefined}
                  disabled={busy}
                  onClick={() => choose(id)}
                >
                  <span className="topic-icon" aria-hidden>
                    {id === "run" ? <Zapatilla /> : <Icon />}
                  </span>
                  <strong>{name}</strong>
                  <span className="topic-count"><Count n={count} word="persona" /></span>
                  <ChevronRight aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {totals.length > previewSize && (
        <button
          className="mural-more"
          type="button"
          aria-expanded={expanded}
          aria-controls="mural-topics"
          disabled={busy}
          onClick={(event) => {
            const toggle = event.currentTarget;
            setExpanded(!expanded);
            requestAnimationFrame(() => (expanded ? toggle : firstExtra.current)?.focus());
          }}
        >
          {expanded ? "Ver menos" : "Ver los " + totals.length + " temas"}
          <ChevronDown aria-hidden />
        </button>
      )}
    </section>
  );
}

const inspiration = [
  ["Aprender TypeScript", "Hablar inglés con confianza", "Escribir mejores pruebas unitarias"],
  ["Aprender computación en la nube", "Contribuir a un proyecto open source", "Obtener una certificación técnica"],
  ["Compartir una mentoría", "Aprender sobre inteligencia artificial", "Programar en Python"],
  ["Correr 5 km", "Armar una huerta", "Dar una charla"],
];

export function WishIdeas({ choose, examples }: {
  choose: (s: string) => void;
  examples?: () => void;
}) {
  const { busy } = useBrindis();
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState(0);
  return (
    <>
      <button
        type="button"
        className="ideas-toggle"
        aria-controls="ideas"
        aria-expanded={open}
        disabled={busy}
        onClick={() => setOpen(!open)}
      >
        <Lightbulb aria-hidden />
        {open ? "Ocultar ideas" : "Dame ideas"}
      </button>
      <div className="composer-ideas" id="ideas" hidden={!open} role="group" aria-label="Ideas para inspirarte">
        <div aria-live="polite" aria-atomic="true">
          {inspiration[group].map((idea) => (
            <button type="button" key={idea} disabled={busy} onClick={() => choose(idea)}>
              <Plus aria-hidden /> {idea}
            </button>
          ))}
        </div>
        <div className="ideas-choices">
          {examples && (
            <button type="button" onClick={examples} aria-label="Probar con ejemplos ficticios">
              <FlaskConical aria-hidden /> Ejemplos ficticios
            </button>
          )}
          <button
            className="ideas-next"
            type="button"
            onClick={() => setGroup((group + 1) % inspiration.length)}
          >
            <RotateCw aria-hidden /> Otras ideas
          </button>
        </div>
      </div>
    </>
  );
}
