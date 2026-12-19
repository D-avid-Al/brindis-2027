"use client";
import { useEffect,useRef } from "react";

// Una salva repetible. Los puntos de cada estela siguen la misma trayectoria
// balística que su chispa, con rozamiento y caída por gravedad.
const palette=[
 ["255,218,149","255,156,89","255,243,205"],
 ["255,170,191","238,119,161","255,215,166"],
 ["198,174,255","157,168,255","254,215,255"],
 ["249,202,131","255,177,86","255,241,199"],
];
function shower(index:number){
 let seed=(index+7)*24527;const next=()=>((seed=seed*16807%2147483647)/2147483647);
 return Array.from({length:134},(_,i)=>{
 const a=2*Math.PI*(i*.618034+next()*.05),core=i%5===0;
 const r=(core?.24+next()*.35:.6+next()*.52),v=.7+next()*.45;
 return {x:Math.cos(a)*r,y:Math.sin(a)*r,life:core?1.35+v*.4:1.55+next()*1.12,opacity:next()*.47+.53,color:i%9===0?2:i%3===0?1:0,tw:next()*6,thick:next()*.9+.55}
 })
}
const pattern=[
 [.153,.29,.166,0,.75],[.855,.255,.143,1,1.35],[.76,.085,.077,2,.08],[.24,.14,.097,3,2.26],
 [.09,.45,.088,2,3.19],[.926,.39,.116,0,4.14],[.332,.09,.082,1,4.87],[.797,.285,.134,0,5.64],
 [.175,.26,.148,1,6.43],[.905,.13,.082,2,7.03],[.126,.405,.107,0,7.81],[.683,.135,.088,3,8.4]
].map(([x,y,r,p,delay],i)=>({x,y,r,p,delay,particles:shower(i)}));
export default function Fireworks({active}:{active:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const el=canvas.current;if(!el||!active)return;
  const ctx=el.getContext("2d",{alpha:true});if(!ctx)return;
  const prefs=matchMedia("(prefers-reduced-motion: reduce)");
  let width=0,height=0,scale=1,narrow=false,frame=0,last=0,start=performance.now();
  const haze=(x:number,y:number,r:number,c:string,a:number)=>{
   const glow=ctx.createRadialGradient(x,y,0,x,y,r);
   glow.addColorStop(0,"rgba("+c+","+a+")");glow.addColorStop(.22,"rgba("+c+","+.48*a+")");glow.addColorStop(1,"rgba("+c+",0)");
   ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2)
  };
  function draw(t:number){
   if(!ctx||!width||!height)return;
   ctx.globalCompositeOperation="source-over";ctx.clearRect(0,0,width,height);ctx.lineCap="round";
   ctx.globalCompositeOperation="lighter";
   for(const [idx,s] of pattern.entries()){
    const age=((t+s.delay+9.2)%9.2);
    const x=width*s.x,y=height*(narrow?s.y*.72-.016:s.y),r=s.r*Math.min(width*(narrow?1.62:1),height*1.58);
    const cols=palette[s.p];
    if(age>8.42&&age<9.2){
     const z=(age-8.42)/.78,dh=(height*.68-y),dir=idx%2?1:-1;
     const point=(q:number)=>[x+dir*(1-q)*width*.039+Math.sin(q*11)*1.1,y+dh*(1-q)**1.43];
     for(let m=0;m<16;m++){
      const p=point(z-m*.012),q=point(z-(m+1)*.012);
      ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.strokeStyle="rgba("+cols[0]+","+((16-m)*.035)+")";ctx.lineWidth=1.2;ctx.stroke()
     }
     const p=point(z);haze(p[0],p[1],11,cols[0],.53);continue;
    }
    if(age>2.75)continue;
    const alpha=Math.min(1,age*5)*Math.max(0,1-age*.35);
    haze(x,y,r*.82,cols[1],.158*alpha);haze(x,y,r*.17,cols[0],.31*alpha);
    const drag=(v:number)=>1-Math.exp(-2.25*Math.max(v,0));
    for(let i=0;i<s.particles.length;i++){
     if(narrow&&i%3===1)continue;
     const p=s.particles[i];if(age>p.life)continue;
     const fraction=age/p.life;
     const a=p.opacity*Math.min(1,age*8)*Math.max(0,1-fraction**2.12);
     const distance=drag(age),fx=x+r*p.x*distance,fy=y+r*(p.y*distance+.157*age*age);
     const tint=cols[p.color];const phase=.78+.22*Math.cos(age*7+p.tw);
     for(let k=0;k<5;k++){
      const ta=Math.max(0,age-(.105+.024*age)*k),tb=Math.max(0,ta-.109-age*.024);
      if(!ta)break;
      const xa=x+r*p.x*drag(ta),ya=y+r*(p.y*drag(ta)+.157*ta*ta);
      const xb=x+r*p.x*drag(tb),yb=y+r*(p.y*drag(tb)+.157*tb*tb);
      ctx.lineWidth=p.thick*(1-k*.12)*(narrow?.87:1.12);ctx.strokeStyle="rgba("+tint+","+(a*(1-k*.195)*(.58+.19*phase))+")";
      ctx.beginPath();ctx.moveTo(xa,ya);ctx.lineTo(xb,yb);ctx.stroke();
      if((k+i)%5===0){
       ctx.fillStyle="rgba("+cols[2]+","+a*phase*.87+")";ctx.fillRect(xb+Math.sin(i+age)*2,yb+1.2,1.26,1.26)
      }
     }
     const d=p.thick*(narrow?1.2:1.61);
     ctx.fillStyle="rgba("+cols[2]+","+a*phase+")";ctx.beginPath();ctx.arc(fx,fy,d*.68,0,Math.PI*2);ctx.fill();
     if(i%6===0&&fraction<.7)haze(fx,fy,d*5,tint,.21*a);
    }
   }
  }
  function loop(now:number){
   if(document.hidden||prefs.matches)return;
   if(now-last>(narrow?41:33)){draw((now-start)/1000);last=now}
   frame=requestAnimationFrame(loop)
  }
  function restart(){
   cancelAnimationFrame(frame);
   if(!el||!ctx||document.hidden)return;
   const box=el.getBoundingClientRect();
   width=box.width;height=box.height;narrow=width<700;
   scale=Math.min(narrow?1.4:1.65,window.devicePixelRatio||1,2250/Math.max(1,width));
   el.width=Math.max(1,Math.round(width*scale));el.height=Math.max(1,Math.round(height*scale));
   ctx.setTransform(scale,0,0,scale,0,0);start=performance.now();draw(.05);
   if(!prefs.matches)frame=requestAnimationFrame(loop)
  }
  const obs=new ResizeObserver(restart);obs.observe(el);prefs.addEventListener("change",restart);document.addEventListener("visibilitychange",restart);
  restart();
  return()=>{cancelAnimationFrame(frame);prefs.removeEventListener("change",restart);document.removeEventListener("visibilitychange",restart);obs.disconnect()}
 },[active]);
 return active?<canvas className="pyro" ref={canvas} aria-hidden="true"/>:null
}
