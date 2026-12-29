"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, Check, LockKeyhole, Sparkles, Stars, X } from "lucide-react";
import { useReloj } from "./reloj";
import { Cierre } from "./Cierre";

// Tipografía escultórica y luminosa para el 2027.
function Year() {
  return (
    <div className="year-wrap">
      <h1 className="year" aria-label="2027">
        <span className="year-num" aria-hidden="true">
          2027
        </span>
        <svg className="year-glints" viewBox="0 0 600 220" aria-hidden="true">
          <path
            className="glint g1"
            d="M112 24 Q113.5 42 130 43.5 Q113.5 45 112 63 Q110.5 45 94 43.5 Q110.5 42 112 24Z"
            fill="#fffbe8"
          />
          <path
            className="glint g2"
            d="M276 172 Q277 183 287 184 Q277 185 276 196 Q275 185 265 184 Q275 183 276 172Z"
            fill="#a7f25a"
          />
          <path
            className="glint g3"
            d="M528 20 Q529.4 35 543 36.5 Q529.4 38 528 53 Q526.6 38 513 36.5 Q526.6 35 528 20Z"
            fill="#fff7d6"
          />
        </svg>
      </h1>
    </div>
  );
}

// A rendered button must not appear ready before its client handlers are attached.
// Readiness is independent of the network and the trusted server clock.
const subscribe = () => () => {};

export function Portada({
  enter,
  leaving = false,
  tester = false,
}: {
  enter: () => void;
  leaving?: boolean;
  tester?: boolean;
}) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const {value: units, started, unavailable} = useReloj();
  const [scene,setScene]=useState<{mode:"test"|"live";early:boolean;id:number}|null>(null);
  const seq=useRef(0),exhibited=useRef(false),anticipated=useRef(false);
  useEffect(()=>{
   if(started&&!exhibited.current){
    exhibited.current=true;
    setScene(p=>p??{mode:"live",early:false,id:++seq.current});
   }else if(!started&&!anticipated.current&&units&&units[0]===0&&units[1]===0&&units[2]===0&&units[3]<=3){
    anticipated.current=true;
    setScene(p=>p??{mode:"live",early:true,id:++seq.current});
   }
  },[started,units]);
  if(scene&&!leaving)return <Cierre key={scene.id} mode={scene.mode} early={scene.early} started={started} enter={enter}
   back={()=>setScene(null)} replay={()=>setScene(p=>p?{...p,early:false,id:++seq.current}:p)}/>;
  const labels = ["Días", "Horas", "Min", "Seg"];

  return (
    <section
      className={"opening" + (leaving ? " leaving" : "")}
      aria-label="Año Nuevo en Buenos Aires"
    >
      <div className="cover-brand"><span className="telus-dot" aria-hidden="true"/>Buenos Aires <i>·</i> TELUS Digital</div>
      <Year />
      <div className="reloj-shell" role="timer" aria-live="off" aria-label="Cuenta regresiva al Año Nuevo de Buenos Aires">
       <div className="reloj">
        {labels.map((label,i)=><div className="reloj-unit" key={label}><strong>{units?String(units[i]).padStart(2,"0"):"––"}</strong><small>{label}</small></div>)}
       </div>
       {unavailable && <p className="ciudad" role="status">Reconectando con el reloj…</p>}
      </div>
      <button className="enter" onClick={enter} disabled={!ready || leaving}>
        <span className="enter-label">{ready ? "Entrar" : "Cargando…"}</span>
        <span className="enter-icon" aria-hidden="true">
          <ArrowRight />
        </span>
      </button>
      {tester&&<button type="button" className="cierre-tester" disabled={!ready} onClick={()=>setScene({mode:"test",early:false,id:++seq.current})}>Probar medianoche</button>}
    </section>
  );
}

export function Estela({ step }: { step: number }) {
  return (
    <svg
      viewBox="0 0 260 136"
      className="estela"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g className="trail" opacity=".76">
        <path d="M17 94Q88 86 111 42M155 83Q192 53 241 51" strokeDasharray="1 5" />
        <path d="M34 45L68 62 87 24M168 110L204 88 224 106" stroke="#fbc896" strokeOpacity=".44" />
        {[
          [34, 45],
          [68, 62],
          [87, 24],
          [168, 110],
          [204, 88],
          [224, 106],
          [213, 28],
          [56, 115],
          [22, 74],
          [124, 116],
          [166, 19],
        ].map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={i % 3 === 1 ? 2 : 1} fill="#fff3ce" />
        ))}
      </g>
      <g className="starlight">
        {[
          [48, 90, 7],
          [191, 45, 6],
          [154, 28, 4],
          [80, 104, 4],
        ].map(([x, y, r]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${r / 12})`}
            d="M0 -14Q1 -1 12 0Q1 1 0 14Q-1 1 -12 0Q-1 -1 0 -14"
            fill="#fffadb"
          />
        ))}
        {step === 0 ? (
          <g transform="rotate(-8 130 68)">
            <path d="M96 43H136M96 43V95H162V65M107 57H125M107 68H118M107 82H115M141 84H151" />
            <path d="M121 81L125 68 157 36Q162 31 168 37Q173 43 168 48L136 79Z M125 68L136 79M153 41L164 52M123 75L128 80" />
          </g>
        ) : step === 1 ? (
          <g>
            <ellipse cx="130" cy="70" rx="46" ry="20" transform="rotate(-30 130 70)" />
            <ellipse cx="130" cy="70" rx="46" ry="20" transform="rotate(30 130 70)" />
            <circle cx="102" cy="88" r="4" fill="#fff6cb" />
            <circle cx="165" cy="88" r="4" fill="#fff6cb" />
            <path
              d="M130 49Q131 69 145 70Q131 71 130 91Q129 71 115 70Q129 69 130 49"
              fill="#fff6cb"
            />
          </g>
        ) : step === 2 ? (
          <g>
            <rect x="106" y="59" width="48" height="40" rx="7" />
            <path d="M114 58V49A16 16 0 0 1 146 49V58M130 78V86" />
            <circle cx="130" cy="75" r="3" fill="currentColor" />
          </g>
        ) : step === 3 ? (
          <path d="M103 72L121 88 157 50" strokeWidth="3" />
        ) : (
          <g>
            <path
              d="M130 26C132 58 137 66 164 68C137 70 132 78 130 110C128 78 123 70 96 68C123 66 128 58 130 26"
              fill="#ffe0a3"
            />
            <path d="M109 47L116 54M151 47L144 54M109 89L116 82M151 89L144 82" />
          </g>
        )}
      </g>
    </svg>
  );
}

const scenes = [
  {
    overline: "Paso 1 de 3 · Cómo escribir",
    title: "Escribí tu deseo para 2027",
    detail: "Contalo con tus palabras en el campo de abajo. Solo vos podés verlo.",
  },
  {
    overline: "Paso 2 de 3 · Si ya existe un círculo",
    title: "Te lo recomendamos y vos elegís",
    detail: "Si hay un círculo parecido, te explicamos en una frase por qué y decidís si sumarte.",
  },
  {
    overline: "Paso 3 de 3 · Si no existe todavía",
    title: "Queda en privado (o lo creás)",
    detail: "No inventamos coincidencias: queda guardado solo para vos, y si querés podés crear un círculo.",
  },
] as const;

function GuideMock({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="guide-mock anim-step" aria-label="Ejemplo ficticio de cómo escribir un deseo">
        <div className="guide-mock-top">
          <span className="fiction-tag">Ejemplo ficticio</span>
          <span className="guide-chip subtle">
            <LockKeyhole aria-hidden /> Privado
          </span>
        </div>
        <div className="mock-input" aria-hidden="true">
          <Stars />
          <span className="mock-typing">“Quiero soltarme hablando inglés”</span>
          <span className="mock-send mock-send-pulse">
            <ArrowUp />
          </span>
        </div>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="guide-mock anim-step" aria-label="Ejemplo ficticio cuando hay un círculo afín">
        <div className="guide-mock-top">
          <span className="fiction-tag">Ejemplo ficticio</span>
          <span className="guide-chip match">
            <Sparkles aria-hidden /> Círculo afín
          </span>
        </div>
        <p className="mock-title">Café en inglés</p>
        <p className="mock-reason">
          Coincide porque acá también quieren practicar cómo hablar en inglés con más confianza.
        </p>
        <div className="mock-actions" aria-hidden="true">
          <span className="mock-btn-gold">Sumarme</span>
          <span className="mock-btn-ghost">Seguir por mi cuenta</span>
        </div>
      </div>
    );
  }
  return (
    <div className="guide-mock anim-step" aria-label="Ejemplo ficticio cuando no hay coincidencia">
      <div className="guide-mock-top">
        <span className="fiction-tag">Ejemplo ficticio</span>
        <span className="guide-chip subtle">
          <Check aria-hidden /> Guardado en privado
        </span>
      </div>
      <p className="mock-quote">“Quiero volar un barrilete en la costanera”</p>
      <p className="mock-reason">
        Por ahora no hay un círculo afín. Quedó guardado en privado, y si querés podés crear uno nuevo.
      </p>
    </div>
  );
}

export function Guia({ finish }: { finish: () => void }) {
  const [index, select] = useState(0);
  const current = scenes[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowRight") select((i) => Math.min(scenes.length - 1, i + 1));
      else if (e.key === "ArrowLeft") select((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  return (
    <section className="guide" aria-label="Cómo funciona Brindis">
      <button className="skip-story" onClick={finish}>
        Saltar <X aria-hidden />
      </button>
      <div className="scene" key={index} aria-live="polite">
        <p className="overline">{current.overline}</p>
        <h1>{current.title}</h1>
        <GuideMock index={index} />
        <p className="fine">{current.detail}</p>
      </div>
      <div className="progress-dots" role="tablist" aria-label="Pasos de la guía">
        {scenes.map((s, i) => (
          <button
            type="button"
            key={i}
            aria-label={`Paso ${i + 1} de ${scenes.length}: ${s.title}`}
            aria-current={index === i ? "step" : undefined}
            onClick={() => select(i)}
          >
            <i />
          </button>
        ))}
      </div>
      <div className="guide-nav">
        {index > 0 && (
          <button type="button" className="free" onClick={() => select(index - 1)}>
            <ArrowLeft aria-hidden /> Anterior
          </button>
        )}
        <button
          className="gold"
          onClick={() => (index === scenes.length - 1 ? finish() : select(index + 1))}
        >
          {index === scenes.length - 1 ? "Escribir mi deseo" : "Siguiente"}
          <ArrowRight aria-hidden />
        </button>
      </div>
    </section>
  );
}
