"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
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
import { labelFor } from "../lib/temas";
import { packMural } from "../lib/mural-layout";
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
  python: Code2, typescript: Code2, frontend: Code2, backend: Code2, programming: Code2, devops: GitMerge, design: PencilLine, testing: ShieldCheck, cloud: Cloud, security: ShieldCheck, mentorship: UsersRound, certification: GraduationCap, opensource: GitMerge, ai: Cpu,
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

export function SharedControl({ w, compact = false, featured = false }: { w: Wish; compact?: boolean; featured?:boolean }) {
  const { data, act, busy } = useBrindis();
  const key = w.sharedTopic || (w.safe ? w.topic : null);
  const name = labelFor(key,data.topics);
  if (!key || !name) return null;
  const counted = data.wishes.some((item) => item.sharedTopic === key);
  const duplicate = counted && !w.sharedTopic;
  const shortLabel = counted ? "Retirar del mural" : "Sumar al mural";
  return (
    <div className={"st-permission" + (compact ? " st-compact" : "") + (featured && !counted ? " st-featured" : "")}>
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
}: {
  wish?: Wish;
  topicId: string | null;
  back: () => void;
}) {
  const { data, show, busy } = useBrindis();
  const topic = data.topics.find((t) => t.id === topicId && !t.paused);
  const label = labelFor(topic?.id ?? null,data.topics);
  const count = data.totals.find((t) => t.id === topicId)?.count || 0;
  const mine = topicId && data.wishes.some((w) => w.sharedTopic === topicId);
  const others = Math.max(0, count - (mine ? 1 : 0));
  const eligible = wish?.safe || !wish;
  const personal = topic?.id.startsWith("private-");
  const matchTitle = label || (personal ? "Ideas afines" : "Tema compartido");
  const savedOnly = wish && !topic;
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
            : <>Tema del mural</>}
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
      {!savedOnly && <h1>{matchTitle}</h1>}
      <p className="st-reason">
        {!eligible
            ? "Para cuidar tu privacidad, no sugerimos un tema. Evitá incluir contactos o datos sensibles."
            : personal
              ? "Tenés deseos parecidos en tu lista. Esa coincidencia es privada."
              : wish?.manual && !topic
                ? "Elegiste guardar este deseo sin tema."
                : !topic || !label
                  ? "Todavía no hay una coincidencia clara. Tu deseo queda en Mis deseos."
                  : wish ? (mine ? "Tu tema ya está en el mural. Tu frase sigue siendo privada." : "Tu deseo coincide con este tema. Podés sumarlo al mural sin compartir tu frase.") : "Los deseos que coinciden con este tema se cuentan juntos."}
      </p>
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
      {wish && label && <div className="next-step"><span className="next-step-label">{mine ? "Tema sumado al mural" : "Tu tema todavía es privado"}</span><SharedControl w={wish} featured={!mine} /></div>}
      <div className="st-actions">
        <button className={wish && label && !mine ? "st-link" : "st-btn"} disabled={busy} onClick={back}>
          {wish ? (label && !mine ? "Ahora no, seguir escribiendo" : "Escribir otro deseo") : "Volver al mural"}<ArrowLeft aria-hidden />
        </button>
      </div>
      {wish && !label && <SharedControl w={wish} />}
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

const previewSize = 18;
const muralColors = ["#cdf495", "#d6b4ff", "#ffd887", "#8dd9f1", "#f3a6d2", "#9de4bd", "#f9f0db"];

function muralColor(id: string) {
  // A topic keeps its colour even when the number of votes changes.
  let hash = 0;
  for (const letter of id) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;
  return muralColors[hash % muralColors.length];
}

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
  const cloud = useRef<HTMLUListElement>(null);
  const visible = useMemo(()=>expanded?totals:totals.slice(0,previewSize),[totals,expanded]);
  const [layout,setLayout]=useState(()=>packMural(visible,320));
  useEffect(()=>{
    const el=cloud.current;
    if(!el||hidden)return;
    let active=true,lastWidth=0;
    const canvas=document.createElement("canvas").getContext("2d");
    const family=getComputedStyle(el).getPropertyValue("--st-sans").trim()||getComputedStyle(el).fontFamily;
    const render=(force=false)=>{
      if(!active)return;
      const w=Math.floor(el.clientWidth);
      if(!w||(!force&&w===lastWidth))return;
      lastWidth=w;
      setLayout(packMural(visible,w,canvas?(text,size)=>{canvas.font=`650 ${size}px ${family}`;return canvas.measureText(text).width}:undefined));
    };
    render(true);
    const observer=new ResizeObserver(()=>render());observer.observe(el);
    void document.fonts?.ready.then(()=>render(true));
    return ()=>{active=false;observer.disconnect()};
  },[visible,hidden]);
  const empty = totals.length === 0;
  const contributions = totals.reduce((sum, topic) => sum + topic.count, 0);
  return (
    <section className="mural" hidden={hidden} aria-labelledby="mural-heading">
      <div className="mural-head" data-guide="mural">
        <div>
          <h2 id="mural-heading">Mural del equipo</h2>
          <p>Los temas más elegidos crecen. Tocá uno para descubrirlo.</p>
          {preview && <p className="mural-test">Prueba local</p>}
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
      <div className="mural-stage">
        {empty ? (
          <div className="mural-empty">
            <span className="mural-empty-art" aria-hidden="true">
              <Brillo /><Brillo /><Brillo />
            </span>
            <strong>Todo empieza con un deseo.</strong>
            <p>Compartí el tema de tu deseo y dale el primer color al mural.</p>
          </div>
        ) : (
          <>
            <p className="mural-stats" aria-live="polite">
              <span><Count n={totals.length} word="tema" /></span>
              <span aria-hidden="true">·</span>
              <span><Count n={contributions} word="aporte" /></span>
            </p>
            <ul className="mural-topics mural-cloud" ref={cloud} id="mural-topics" aria-label="Nube de temas compartidos" style={{height:layout.height}}>
              {layout.words.filter(w=>visible.some(t=>t.id===w.id)).map(({ id, name, count, font, left, top, width, height, horizontalWidth, horizontalHeight, vertical, wrapped }, index) => {
                const position={left,top,width,height,"--topic-tone":muralColor(id),"--cloud-size":`${font}px`,"--cloud-width":`${horizontalWidth}px`,"--cloud-height":`${horizontalHeight}px`,"--cloud-angle":vertical?"-90deg":"0deg"} as CSSProperties;
                return (
                  <li key={id} style={position} className={wrapped?"cloud-wrap":undefined}>
                    <button
                      type="button"
                      ref={index === previewSize ? firstExtra : undefined}
                      disabled={busy}
                      aria-label={name + ", " + count + (count === 1 ? " persona" : " personas") + ". Ver tema"}
                      title={count+(count===1?" persona":" personas")}
                      onClick={() => choose(id)}
                    >
                      <strong>{name}</strong>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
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
