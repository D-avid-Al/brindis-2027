import { partition } from "./partition.ts";
import { labelFor, shareableTopic, visibleTotals, type TopicTotal } from "./temas.ts";
import { privateOnly } from "./afinidad.ts";
import type { State } from "./service";

type Example = { id: string; body: string; preference: string | null; sharedTopic: string | null };
const key = "brindis:showcase:v1";
let volatile: Example[] = [];
function read(): Example[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    if (Array.isArray(value)) return value.filter((x):x is Example => x && typeof x.id === "string" && typeof x.body === "string" && x.body.length <= 240 && (x.preference === null || typeof x.preference === "string") && (x.sharedTopic === null || typeof x.sharedTopic === "string"));
  } catch {}
  return volatile;
}
function write(wishes: Example[]) {
  volatile=wishes;
  try { sessionStorage.setItem(key, JSON.stringify(wishes)); } catch {}
}
export function showcaseRequest(action?: Record<string, unknown>, mockTotals:TopicTotal[]=[]): Response {
  const wishes=read();
  const own=wishes.find(w=>w.id===action?.id);
  const body=typeof action?.body==="string"?action.body.trim().replace(/\s+/g," "):"";
  if((action?.op==="add"||action?.op==="edit")&&wishes.some(w=>w.id!==own?.id&&w.body.toLocaleLowerCase("es")===body.toLocaleLowerCase("es")))return Response.json({error:"Ya tenés ese deseo guardado."},{status:409});
  if(action?.op==="add" && body.length>=3 && body.length<=240){
    const wish:Example={id:crypto.randomUUID(),body,preference:null,sharedTopic:null};
    if(action.share===true)wish.sharedTopic=shareableTopic(wish);
    wishes.unshift(wish);
  } else if(action?.op==="edit" && own && body.length>=3 && body.length<=240){
    if(own.body!==body)Object.assign(own,{body,preference:null,sharedTopic:null});
  } else if(action?.op==="delete" && own){
    wishes.splice(wishes.indexOf(own),1);
  } else if(action?.op==="setTopic" && own && typeof action.topic==="string" && (action.topic==="none"||action.topic==="auto"||(!privateOnly(own.body)&&labelFor(action.topic)))){
    const preference=action.topic==="auto"?null:action.topic;
    if(preference!==own.preference)Object.assign(own,{preference,sharedTopic:null});
  } else if(action?.op==="contribute" && own && action.accept===true && action.topic===shareableTopic(own)){
    own.sharedTopic=shareableTopic(own);
  } else if(action?.op==="retract"){
    for(const w of wishes)if(w.sharedTopic===action.topic)w.sharedTopic=null;
  } else if(action){
    return Response.json({error:"Esta acción no está disponible en la demo."},{status:400});
  }
  if(action)write(wishes);
  const extra=mockTotals.filter(t=>t.id.startsWith("ai-demo-")).map(t=>({id:t.id,name:t.name,why:"Meta agrupada en la simulación del equipo de IA"}));
  const grouped=partition(wishes,[],()=>false,extra);
  const ownTotals=visibleTotals([...new Set(wishes.map(w=>w.sharedTopic).filter((t):t is string=>!!t))].map(topic=>({topic,participants:1})),()=>false);
  const counts=new Map(mockTotals.map(t=>[t.id,{...t}]));
  for(const t of ownTotals){const before=counts.get(t.id);counts.set(t.id,before?{...before,count:before.count+t.count}:t)}
  const totals=[...counts.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"es"));
  const state:State={facilitator:false,wishes:grouped.wishes.map((w,i)=>({...w,sharedTopic:wishes[i].sharedTopic,aiPending:false})),circles:[],topics:grouped.topics,totals};
  return Response.json({state,room:null});
}
