"use client";
import {useState} from "react";
import {Plus,LockKeyhole,Trash2,Pencil,UsersRound,Tag,SlidersHorizontal,RefreshCw,Pause,Play} from "lucide-react";
import {Count,useBrindis,type Wish} from "./shared";
import { labelFor } from "../lib/temas";
import {SharedControl} from "./Temas";
import type {CircleView} from "../lib/service";
function WishItem({ w }: { w: Wish }) {
  const { show, busy } = useBrindis();
  return (
    <li className="entry">
      <p>{w.body}</p>
      {w.safe ? (
        <button className="link entry-tag" disabled={busy} onClick={() => show({ kind: "tag", wish: w })}>
          <Tag aria-hidden />{w.topic ? "Cambiar tema" : w.manual ? "Sin tema · Revisar" : "Elegir tema"}
        </button>
      ) : (
        <span className="entry-tag"><LockKeyhole aria-hidden /> Sin sugerencias por privacidad</span>
      )}
      {w.aiPending&&<span className="entry-tag" role="status">Tema por asignar</span>}
      <div className="entry-tools">
        <button
          className="icon"
          title="Editar deseo"
          disabled={busy}
          aria-label={"Editar deseo " + w.body}
          onClick={() => show({ kind: "edit", wish: w })}
        >
          <Pencil aria-hidden />
        </button>
        <button
          className="icon"
          title="Eliminar deseo"
          disabled={busy}
          aria-label={"Eliminar deseo " + w.body}
          onClick={() => show({ kind: "remove", wish: w })}
        >
          <Trash2 aria-hidden />
        </button>
      </div>
    </li>
  );
}

import { ConnectionCard } from "./Connections";

export function WishList() {
  const { data, show, go, busy } = useBrindis();
  const { wishes, topics, totals } = data;
  const grouped = new Map<string, Wish[]>();
  for (const wish of wishes) {
    const key = wish.topic || wish.id;
    grouped.set(key, [...(grouped.get(key) || []), wish]);
  }
  return (
    <section id="lista" className="list-section notebook">
      <header className="book-heading">
        <h1>Mis deseos {wishes.length > 0 && <span>{wishes.length}</span>}</h1>
        <span><LockKeyhole aria-hidden /> Solo vos</span>
      </header>
      {wishes.length === 0 ? (
        <div className="book-empty">
          <h2>Tu lista está vacía</h2>
          <p>Guardá tu primer deseo para encontrar temas que tenés en común con otras personas.</p>
          <button className="primary" disabled={busy} onClick={() => go("home")}>
            <Plus aria-hidden /> Escribir un deseo
          </button>
        </div>
      ) : (
        <p className="book-note">Si sumás un tema al mural, tu nombre y tu frase siguen privados.</p>
      )}
      <div className="wish-list-grid">
        <div className="book-wishes">
      {[...grouped.entries()].sort((a,b) => b[1].length - a[1].length).map(([key, items]) => {
        const topic = topics.find((t) => t.id === key);
        const privateGroup = topic?.id.startsWith("private-");
        const shared = totals.find(t=>t.id===topic?.id)?.count??0;
        return (
          <article className="book-topic" key={key}>
            <header>
              <h2>{topic ? labelFor(topic.id) || topic.name : "Sin tema"}</h2>
              {items.length > 1 && <small><Count n={items.length} word="deseo" /></small>}
              <SharedControl w={items.find(w => w.sharedTopic) ?? items[0]} compact />
            </header>
            <ul>{items.map((w) => <WishItem w={w} key={w.id} />)}</ul>
            {topic ? (
              <footer><p>{privateGroup?"Estos deseos se parecen. Solo vos ves este tema.":shared>0?<><UsersRound aria-hidden/> <Count n={shared} word="persona eligió" plural="personas eligieron"/> este tema en el mural.</>:"Este tema todavía no tiene aportes en el mural."}</p></footer>
            ) : !items[0].safe && (
              <p className="book-note">Si incluís datos sensibles, te recomendamos editarlos o borrar el deseo.</p>
            )}
          </article>
        );
      })}
        </div>
        {data.connections?.length>0 && <aside className="my-connections" aria-label="Mis conexiones" id="conexiones"><h2>Mis conexiones</h2>{data.connections.map(group=><ConnectionCard key={group.topic} topic={group.topic} name={group.name} existing={group} compact/>)}</aside>}
      </div>
    </section>
  );
}

function Moderate({c}:{c:CircleView}){
 const {act,busy}=useBrindis();const stats=c.stats!;const [tip,setTip]=useState(c.tip||"");
 const state=stats.late?"Hay pasos vencidos":stats.free?"Faltan voluntarios":!stats.total?"Sin primer paso":stats.total===stats.done?"Plan cumplido":"En marcha";
 const suggestion=stats.late?"¿Les sirve elegir una fecha más realista y dividir el paso en dos?":stats.free?"¿Quién tiene diez minutos esta semana para tomar un paso?":!stats.total?"Prueben con algo de 15 minutos y elijan una fecha entre todos.":"¿Qué aprendieron esta semana? Compartan un avance corto.";
 return <article className="mod panel"><div className="section-heading"><div><h3>{c.title} {c.demo&&<span className="sample">Ficticio</span>}</h3><span className="muted tiny">{stats.done} de {stats.total} pasos · {state}</span></div>
 <button className="outline" disabled={busy} onClick={()=>act({op:"moderate",kind:"circle",id:c.id,paused:!c.paused},"Visibilidad actualizada.")}>{c.paused?<Play/>:<Pause/>}{c.paused?"Reactivar":"Pausar"}</button></div>
 <form onSubmit={e=>{e.preventDefault();void act({op:"moderate",kind:"circle",id:c.id,tip},tip?"Sugerencia visible para el círculo.":"Sugerencia retirada.")}}>
 <label>Sugerencia para sus integrantes<input maxLength={160} value={tip} placeholder="Un mensaje breve para destrabar el plan" onChange={e=>setTip(e.target.value)}/></label>
 <div className="actions"><button type="button" className="link" onClick={()=>setTip(suggestion)}>Usar una idea</button>
 {c.tip&&<button type="button" className="link" onClick={()=>{setTip("");void act({op:"moderate",kind:"circle",id:c.id,tip:""},"Sugerencia retirada.")}}>Retirar</button>}
 <button disabled={busy||!tip.trim()||tip===c.tip} className="soft">Mostrar en el plan</button></div></form>
 </article>
}
export function Facilitation(){
 const {data,refresh,act,busy}=useBrindis();const [section,change]=useState("Círculos");
 const groups=data.circles;const stalled=groups.filter(c=>c.stats&&(!c.stats.total||c.stats.late||c.stats.free));
 if(!data.facilitator)return null;
 return <section className="view"><div className="view-heading"><div><div className="kicker"><SlidersHorizontal/> Solo facilitación</div><h1>Facilitación</h1><p className="sub">Ves el estado de los planes y los temas disponibles. Las listas privadas y conversaciones quedan fuera de este panel.</p></div><button className="outline" onClick={refresh} disabled={busy}><RefreshCw/>Actualizar</button></div>
 <div className="filters">{["Círculos","Para acompañar","Temas"].map(m=><button key={m} aria-pressed={section===m} onClick={()=>change(m)}>{m}{m==="Para acompañar"?" · "+stalled.length:""}</button>)}</div>
 <p className="notice"><Pause/>Pausar oculta las sugerencias y frena nuevos ingresos. Quienes ya participan pueden seguir con su plan.</p>
 {section==="Temas"?<div className="themes panel">{data.topics.filter(t=>!t.id.startsWith("private-")).map(t=><div className="section-heading" key={t.id}><div><strong>{t.name}</strong><span className="muted tiny"><Count n={groups.filter(c=>c.topic===t.id).length} word="círculo"/></span></div>
 <button disabled={busy} className="outline" onClick={()=>act({op:"moderate",kind:"topic",id:t.id,paused:!t.paused},"Tema actualizado.")}>{t.paused?"Reactivar":"Pausar"}</button></div>)}</div>:
 <div className="mod-grid">{(section==="Círculos"?groups:stalled).map(c=><Moderate c={c} key={c.id+(c.tip||"")}/>)}{section!=="Círculos"&&!stalled.length&&<p>No hay planes pendientes de ayuda.</p>}</div>}
 </section>
}
