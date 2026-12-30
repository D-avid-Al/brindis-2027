import { partition } from "./partition.ts";
import { labelFor, shareableTopic, visibleTotals, type TopicTotal } from "./temas.ts";
import { privateOnly } from "./afinidad.ts";
import {chatSpaceUrl,type ConnectionView} from "./connections.ts";
import type { State } from "./service";

type Example = { id: string; body: string; preference: string | null; sharedTopic: string | null };
const key = "brindis:showcase:v1";
let volatile: Example[] = [];
let demoConnections:string[]=[];
const demoLinks=new Map<string,string>();
const chatLinkKey="brindis:showcase:chatlinks";
function readLink(topic:string){try{return chatSpaceUrl(JSON.parse(sessionStorage.getItem(chatLinkKey)??"{}")[topic])}catch{return demoLinks.get(topic)??null}}
function writeLink(topic:string,url:string|null){if(url)demoLinks.set(topic,url);else demoLinks.delete(topic);try{const value=JSON.parse(sessionStorage.getItem(chatLinkKey)??"{}");if(url)value[topic]=url;else delete value[topic];sessionStorage.setItem(chatLinkKey,JSON.stringify(value))}catch{}}
const connectionKey="brindis:showcase:connections";
function readConnections(){try{const value=JSON.parse(sessionStorage.getItem(connectionKey)??"[]");return Array.isArray(value)?value.filter((x):x is string=>typeof x==="string"):[]}catch{return demoConnections}}
function saveConnections(value:string[]){demoConnections=value;try{sessionStorage.setItem(connectionKey,JSON.stringify(value))}catch{}}
const interestKey="brindis:showcase:interests";let demoInterests:string[]=[];
function readInterests(){try{return JSON.parse(sessionStorage.getItem(interestKey)??"[]") as string[]}catch{return demoInterests}}
function saveInterests(value:string[]){demoInterests=value;try{sessionStorage.setItem(interestKey,JSON.stringify(value))}catch{}}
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
  const joined=readConnections();
  const extra=mockTotals.filter(t=>t.id.startsWith("ai-demo-")).map(t=>({id:t.id,name:t.name,why:"Meta agrupada en la simulación del equipo de IA"}));
  const topicOf=(w:Example)=>privateOnly(w.body)?null:w.preference??w.sharedTopic??shareableTopic(w);
  if(action?.op==="connect"&&action.accept===true&&(action.scope==="all-topic"||action.scope==="personal-organizer"||action.scope==="personal-organizer-and-mural")&&typeof action.topic==="string"&&(mockTotals.some(t=>t.id===action.topic)||wishes.some(w=>w.sharedTopic===action.topic)||joined.includes(action.topic))){const topic=action.topic;const name=labelFor(topic,extra);if(!name)return Response.json({error:"Tema no disponible."},{status:400});if(!wishes.some(w=>topicOf(w)===topic))wishes.unshift({id:crypto.randomUUID(),body:name,preference:topic,sharedTopic:null});if(!joined.includes(topic))joined.push(topic);saveConnections(joined);if(action.scope==="personal-organizer-and-mural"&&!readInterests().includes(topic))saveInterests([...readInterests(),topic])}
  else if(action?.op==="disconnect"){saveConnections(joined.filter(t=>t!==action.topic));saveInterests(readInterests().filter(t=>t!==action.topic));if(typeof action.topic==="string")writeLink(action.topic,null);}
  else if(action?.op==="linkChat"&&typeof action.topic==="string"&&joined.includes(action.topic)){const url=chatSpaceUrl(action.url);if(!url)return Response.json({error:"Pegá el enlace de un espacio de Google Chat."},{status:400});writeLink(action.topic,url); }
  else if(action?.op==="add" && body.length>=3 && body.length<=240){
    const wish:Example={id:crypto.randomUUID(),body,preference:null,sharedTopic:null};
    if(action.share===true)wish.sharedTopic=shareableTopic(wish);
    wishes.unshift(wish);
    if(wish.sharedTopic&&action.joinGroup==="personal-organizer-and-mural"){
      if(!joined.includes(wish.sharedTopic))saveConnections([...joined,wish.sharedTopic]);
      if(!readInterests().includes(wish.sharedTopic))saveInterests([...readInterests(),wish.sharedTopic]);
    }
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
    for(const w of wishes)if(w.sharedTopic===action.topic){w.preference??=w.sharedTopic;w.sharedTopic=null;}saveInterests(readInterests().filter(t=>t!==action.topic));
  } else if(action){
    return Response.json({error:"Esta acción no está disponible en la demo."},{status:400});
  }
  const validConnections=readConnections().filter(topic=>wishes.some(w=>topicOf(w)===topic));
  for(const topic of readConnections())if(!validConnections.includes(topic))writeLink(topic,null);
  saveConnections(validConnections);saveInterests(readInterests().filter(topic=>validConnections.includes(topic)));
  if(action)write(wishes);

  const grouped=partition(wishes,[],()=>false,extra);
  const ownTotals=visibleTotals([...new Set([...wishes.map(w=>w.sharedTopic).filter((t):t is string=>!!t),...readInterests()])].map(topic=>({topic,participants:1})),()=>false,extra);
  const counts=new Map(mockTotals.map(t=>[t.id,{...t}]));
  for(const t of ownTotals){const before=counts.get(t.id);counts.set(t.id,before?{...before,count:before.count+t.count}:t)}
  const totals=[...counts.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"es"));
  const connections:ConnectionView[]=readConnections().map(topic=>({topic,name:totals.find(t=>t.id===topic)?.name??"Tema del mural",cohort:1,count:1+Math.floor((mockTotals.find(t=>t.id===topic)?.count??0)/2),emails:[],active:true,simulation:true,chatUrl:readLink(topic),canEditLink:true,personalOrganizerAccepted:true,muralInterestAccepted:readInterests().includes(topic)}));
  const state:State={facilitator:false,canAutoCreateChat:false,wishes:grouped.wishes.map((w,i)=>({...w,sharedTopic:wishes[i].sharedTopic,aiPending:false})),circles:[],topics:grouped.topics,totals,connections};
  return Response.json({state,room:null});
}
