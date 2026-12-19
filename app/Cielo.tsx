"use client";
import {useEffect,useState} from "react";
import {ArrowRight, X} from "lucide-react";
import {useReloj} from "./reloj";

// La fecha se dibuja con trazos propios para mantener su silueta en cada dispositivo.
function Year(){
 return <h1 className="year"><span className="sr-only">2027</span>
 <svg viewBox="0 0 839 314" role="presentation" aria-hidden="true">
  <defs>
   <linearGradient id="oro" x1="0" x2=".22" y1="0" y2="1">
    <stop stopColor="#fff1bd"/><stop offset=".38" stopColor="#fffbed"/>
    <stop offset=".75" stopColor="#ffe4b1"/><stop offset="1" stopColor="#f9c27f"/>
   </linearGradient>
   <path id="dos" d="M10 274Q41 240 93 181C132 135 142 111 142 72C142 37 125 15 92 15C60 15 36 33 29 57C70 54 72 106 37 106C18 106 10 93 12 75C16 29 57 5 100 5C155 5 191 30 191 77C191 127 141 160 102 194L37 251H143C178 251 185 246 192 213H200L189 286H10Z"/>
   <path id="destello" d="M0 -21Q1.5 -2 16 0Q1.5 1 0 21Q-1 -1 -16 0Q-1 -2 0 -21" fill="#fffbe8"/>
  </defs>
  <g fill="url(#oro)" stroke="#fff0c1" strokeWidth="1.25" transform="translate(0,10)">
   <use href="#dos"/>
   <path fillRule="evenodd" d="M321 4C383 4 425 67 425 147C425 228 383 292 321 292C259 292 217 228 217 147C217 67 259 4 321 4ZM321 14C279 14 269 71 269 147C269 223 279 282 321 282C363 282 373 223 373 147C373 71 363 14 321 14Z"/>
   <use href="#dos" x="433"/>
   <path d="M655 10H830V19L793 101C761 172 755 231 750 263C748 283 739 292 723 292C710 292 700 284 701 269C702 230 763 130 802 47H699C665 47 659 56 653 88H645Z"/>
  </g>
  <g className="gleam"><use href="#destello" transform="translate(182 56) scale(1.2)"/><use href="#destello" transform="translate(300 298) scale(.75)"/><use href="#destello" transform="translate(788 20)"/></g>
 </svg></h1>
}
export function Portada({enter,tester=false}:{enter:()=>void;tester?:boolean}){
 const {value,started,unavailable}=useReloj();
 const [preview, setPreview]=useState(0);
 useEffect(()=>{if(!preview)return;const timer=setTimeout(()=>setPreview(0),7500);return()=>clearTimeout(timer)},[preview]);
 const celebrating=started||(tester&&preview>0);
 return <section className={"opening"+(celebrating?" is-celebrating":"")} aria-label="Año Nuevo en Buenos Aires">
  <p className="cover-brand">Brindis <i aria-hidden="true"/> TELUS Digital</p>
  <div key={(celebrating?"festejo-":"cuenta-")+preview}><Year/></div>
  {celebrating?<p key={preview} className="feliz" role="status">¡Feliz Año Nuevo!</p>:
   <div className="reloj" role="timer" aria-live="off" aria-label="Cuenta regresiva al 1 de enero de 2027 a medianoche en Buenos Aires">
   {["días","horas","min","seg"].map((label,i)=><span key={label}><strong>{value?String(value[i]).padStart(2,"0"):"––"}</strong><small>{label}</small></span>)}
   </div>}
  <p className="cover-midnight">{unavailable&&!celebrating?"Reconectando con el reloj…":<>Buenos Aires <i aria-hidden="true"/> Medianoche</>}</p>
  <button className="enter" onClick={enter}>Entrar <ArrowRight aria-hidden/></button>
  {tester&&<button className="tester-launch" type="button" onClick={()=>setPreview(p=>p+1)}>Probar medianoche</button>}
 </section>
}
export function Estela({step}:{step:number}){
 return <svg viewBox="0 0 260 136" className="estela" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
   <g className="trail" opacity=".76"><path d="M17 94Q88 86 111 42M155 83Q192 53 241 51" strokeDasharray="1 5"/>
    <path d="M34 45L68 62 87 24M168 110L204 88 224 106" stroke="#fbc896" strokeOpacity=".44"/>
    {[[34,45],[68,62],[87,24],[168,110],[204,88],[224,106],[213,28],[56,115],[22,74],[124,116],[166,19]].map(([x,y],i)=><circle key={x} cx={x} cy={y} r={i%3===1?2:1} fill="#fff3ce"/>)}
   </g>
   <g className="starlight">
    {[[48,90,7],[191,45,6],[154,28,4],[80,104,4]].map(([x,y,r])=><path key={x} transform={"translate("+x+" "+y+") scale("+(r/12)+")"} d="M0 -14Q1 -1 12 0Q1 1 0 14Q-1 1 -12 0Q-1 -1 0 -14" fill="#fffadb"/>)}
   {step===0?<g transform="rotate(-8 130 68)">
    <path d="M96 43H136M96 43V95H162V65M107 57H125M107 68H118M107 82H115M141 84H151"/>
    <path d="M121 81L125 68 157 36Q162 31 168 37Q173 43 168 48L136 79Z M125 68L136 79M153 41L164 52M123 75L128 80"/>
   </g>:step===1?<g>
    <ellipse cx="130" cy="70" rx="46" ry="20" transform="rotate(-30 130 70)"/><ellipse cx="130" cy="70" rx="46" ry="20" transform="rotate(30 130 70)"/>
    <circle cx="102" cy="88" r="4" fill="#fff6cb"/><circle cx="165" cy="88" r="4" fill="#fff6cb"/>
    <path d="M130 49Q131 69 145 70Q131 71 130 91Q129 71 115 70Q129 69 130 49" fill="#fff6cb"/>
   </g>:step===2?<g>
    <rect x="106" y="59" width="48" height="40" rx="7"/><path d="M114 58V49A16 16 0 0 1 146 49V58M130 78V86"/><circle cx="130" cy="75" r="3" fill="currentColor"/>
   </g>:step===3?<path d="M103 72L121 88 157 50" strokeWidth="3"/>:<g>
    <path d="M130 26C132 58 137 66 164 68C137 70 132 78 130 110C128 78 123 70 96 68C123 66 128 58 130 26" fill="#ffe0a3"/>
    <path d="M109 47L116 54M151 47L144 54M109 89L116 82M151 89L144 82"/>
   </g>}
   </g></svg>
}
const scenes=[
 ["Escribí un deseo","“Quiero soltarme hablando inglés”.","Contalo con tus palabras. Solo vos lo ves."],
 ["Encontrá compañía","En Café en inglés también quieren conversar.","Si hay un círculo afín, te lo sugerimos. Vos elegís si sumarte."],
 ["También puede ser solo tuyo","“Quiero volar un barrilete”.","Si no hay coincidencia, tu deseo queda guardado y privado."]
];
export function Guia({finish}:{finish:()=>void}){
 const [index,select]=useState(0);
 const [title,example,detail]=scenes[index];
 return <section className="guide" aria-label="Cómo funciona Brindis">
  <button className="skip-story" onClick={finish}>Saltar <X aria-hidden/></button>
  <div className="scene" key={index} aria-live="polite">
   <p className="overline">{index===0?"Feliz Año Nuevo con TELUS Digital":index===1?"Ejemplo de coincidencia":"Sin coincidencia"}</p>
   <Estela step={index}/>
   <h1>{title}</h1>
   <p className="sample-phrase">{example}</p><p className="fine">{detail}</p>
  </div>
  <div className="progress-dots">{scenes.map(([s],i)=><button type="button" key={i} aria-label={"Paso "+(i+1)+" de 3. "+s} aria-current={index===i?"step":undefined} onClick={()=>select(i)}><i/></button>)}</div>
  <button className="gold" onClick={()=>index===2?finish():select(index+1)}>{index===2?"Escribir mi deseo":"Siguiente"}<ArrowRight aria-hidden/></button>
 </section>
}
