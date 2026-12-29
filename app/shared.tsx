"use client";
import {createContext,useContext} from 'react';
import type {FirebaseOptions} from "../lib/firebase-settings";
import type {State,Room,CircleView} from '../lib/service';
export type Wish=State['wishes'][number];
export type Screen="home"|"list"|"browse"|"room"|"admin";
export type Modal=
 |{kind:"help"|"logout"}
 |{kind:"join"|"leave"|"slack",c:CircleView}
 |{kind:"create",topic?:string}
 |{kind:"edit"|"remove"|"tag",wish:Wish}
 |{kind:"editStep",step:Room["steps"][number],circle:string}
 |{kind:"removeStep"|"deleteNote",id:string,circle:string};
export type Way={
 data:State,room:Room|null,busy:boolean,chatConfig?:FirebaseOptions,
 act:(b:Record<string,unknown>,toast?:string)=>Promise<boolean>,
 go:(area:Screen,circle?:string)=>void,show:(d:Modal|null)=>void,
 say:(msg:string)=>void,refresh:()=>void
};
export const Context=createContext<Way|null>(null);
export function useBrindis(){const api=useContext(Context);if(!api)throw new Error("Falta la sesión");return api}
export function initials(n:string){return n.trim().split(" ").slice(0,2).map(a=>a[0]||"").join("").toUpperCase()}
export function Count({n,word,plural=word+"s"}:{n:number,word:string,plural?:string}){return <>{n} {n===1?word:plural}</>}
export function TopicArt({topic}:{topic:string}){
 const fill=topic==="english"?"#ffe698":topic==="garden"?"#cdf2b2":topic==="run"?"#ffc6bc":"#ded0ff";
 return <svg viewBox="0 0 64 64" width="56" height="56" className="topic-art" aria-hidden="true">
  <rect width="64" height="64" rx="18" fill={fill}/>
  <g stroke="#341d50" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4">
  {topic==="english"?<>
    <path d="M19 25h26v10q0 13-13 13T19 35z" fill="#fff7e8"/><path d="M45 28C59 24 57 42 44 39" fill="none"/>
    <ellipse cx="32" cy="25" rx="13" ry="4.5" fill="#bb6e45"/><path d="M27 17q3-2 0-6m9 6q-3-3 1-7M15 48q15 6 35 0" fill="none"/>
    <path d="M28 35v1m8-1v1M30 40q2 2 4 0" fill="none"/>
   </>:topic==="garden"?<>
    <path d="M32 37Q33 27 23 20M32 30Q33 23 42 18" fill="none"/><path d="M29 27Q15 32 13 15Q29 14 29 27M35 24Q33 9 51 10Q49 25 35 24" fill="#60bd65"/>
    <path d="M18 34H46L42 52H22Z" fill="#ff926c"/><rect x="16" y="30" width="32" height="7" rx="3" fill="#ffc8a4"/>
    <path d="M27 42v1m10-1v1M30 46q2 2 4 0" fill="none"/>
   </>:topic==="run"?<>
    <path d="M18 22q1 8 9 1L34 15q4 1 3 10q10 10 15 11q4 1 2 9l-10 4-34-7Z" fill="#eef9d6"/>
    <path d="M10 38l34 7 11-4-1 6-10 4-36-7Z" fill="#fff"/><path d="M38 28l-5 5m9-2-5 5M10 25H5m3 7H3m19-17h-7" fill="none"/>
   </>:topic==="read"?<>
    <path d="M10 16q12-2 22 6q11-8 22-6v30q-11-2-22 5q-10-7-22-5z" fill="#fff8e7"/><path d="M32 22v27m-15-24l9 2m-9 5 9 2m11-7 10-2m-10 9 10-2" fill="none"/>
   </>:<>
    <path d="M32 8l7 15 17 3-12 12 3 17-15-9-15 9 3-17L8 26l17-3z" fill="#fff3a1"/><path d="M26 31v1m12-1v1M30 36q2 3 4 0" fill="none"/>
   </>}
  </g>
 </svg>
}
export function Brand(){return <span className="brand"><svg viewBox="0 0 42 44" width="40" height="42" aria-hidden="true"><path fill="#552887" d="M17 2Q18 19 35 20Q18 22 17 41Q15 22 0 20Q15 18 17 2"/><path fill="#92ca49" d="M32 0Q33 9 42 10Q33 11 32 20Q31 11 22 10Q31 9 32 0"/><circle cx="33" cy="34" r="4.5" fill="#fc8e8c"/></svg>Brindis</span>}
