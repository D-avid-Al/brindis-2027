import type {TopicTotal} from "./temas.ts";

export type CloudWord=TopicTotal&{font:number;left:number;top:number;width:number;height:number;horizontalWidth:number;horizontalHeight:number;vertical:boolean;wrapped:boolean};
export type CloudLayout={width:number;height:number;words:CloudWord[]};
type Measure=(text:string,size:number)=>number;
const approximate:Measure=(text,size)=>Array.from(text).reduce((sum,ch)=>sum+(/\s/.test(ch)?.31:/[ilIíí.,!]/.test(ch)?.32:/[MWmw]/.test(ch)?.88:/[A-ZÁÉÍÓÚÑ]/.test(ch)?.68:.57),0)*size;

/** Deterministic, collision-free center-out packing. The word's rectangle includes its hit area. */
export function packMural(topics:TopicTotal[],availableWidth:number,measure:Measure=approximate):CloudLayout{
  const width=Math.max(210,Math.floor(availableWidth));
  if(!topics.length)return {width,height:0,words:[]};
  const ordered=topics.slice().sort((a,b)=>b.count-a.count||a.id.localeCompare(b.id));
  const peak=Math.max(1,...ordered.map(t=>t.count));
  const maxFont=Math.min(53,Math.max(30,width*.079));
  const minFont=width<360?13:15;
  const gap=width<360?5:6;
  const pad=8;
  const specs=ordered.map((topic,index)=>{
    let font=Math.round(minFont+(maxFont-minFont)*Math.pow(topic.count/peak,1.65));
    const maxText=width-pad*2-gap*2;
    while(font>minFont&&measure(topic.name,font)>maxText)font--;
    const wrapped=measure(topic.name,font)>maxText;
    const horizontalWidth=Math.min(width-pad*2,Math.ceil(measure(topic.name,font))+gap*2);
    const horizontalHeight=Math.max(30,Math.ceil(font*1.13*(wrapped?1+Math.ceil(measure(topic.name,font)/maxText):1))+gap*2);
    const rotate=!wrapped&&index>1&&ordered.length>=6&&index%4===3&&horizontalWidth<Math.min(width*.43,194);
    return {...topic,font,horizontalWidth,horizontalHeight,rotate,wrapped};
  });
  const area=specs.reduce((n,s)=>n+s.horizontalWidth*s.horizontalHeight,0);
  let height=Math.max(ordered.length===1?108:155,Math.ceil(area/(width*.80))+24);
  const step=width<360?5:6;
  for(let attempt=0;attempt<7;attempt++,height=Math.ceil(height*1.24)+18){
    const centers:{x:number;y:number;score:number}[]=[];
    const cx=width/2,cy=height/2;
    for(let y=pad;y<=height-pad;y+=step)for(let x=pad;x<=width-pad;x+=step){
      centers.push({x,y,score:(x-cx)**2+1.25*(y-cy)**2});
    }
    centers.sort((a,b)=>a.score-b.score||a.y-b.y||a.x-b.x);
    const words:CloudWord[]=[];
    for(const s of specs){
      let placed:CloudWord|undefined;
      const rotations=s.rotate?[true,false]:[false];
      for(const vertical of rotations){
        const w=vertical?s.horizontalHeight:s.horizontalWidth;
        const h=vertical?s.horizontalWidth:s.horizontalHeight;
        for(const c of centers){
          const left=Math.round(c.x-w/2),top=Math.round(c.y-h/2);
          if(left<pad||top<pad||left+w>width-pad||top+h>height-pad)continue;
          if(words.some(p=>left<p.left+p.width&&left+w>p.left&&top<p.top+p.height&&top+h>p.top))continue;
          placed={id:s.id,name:s.name,count:s.count,font:s.font,left,top,width:w,height:h,horizontalWidth:s.horizontalWidth,horizontalHeight:s.horizontalHeight,vertical,wrapped:s.wrapped};
          break;
        }
        if(placed)break;
      }
      if(!placed)break;
      words.push(placed);
    }
    if(words.length===specs.length){
      const minTop=Math.min(...words.map(w=>w.top));
      const maxBottom=Math.max(...words.map(w=>w.top+w.height));
      const minLeft=Math.min(...words.map(w=>w.left));
      const maxRight=Math.max(...words.map(w=>w.left+w.width));
      const shift=Math.round((width-(maxRight-minLeft))/2)-minLeft;
      return {width,height:maxBottom-minTop+2*pad,words:words.map(w=>({...w,left:w.left+shift,top:w.top-minTop+pad}))};
    }
  }
  // Long or numerous labels still remain accessible, even if the compact pack cannot fit.
  let y=pad;
  const words:CloudWord[]=specs.map(s=>{const r={id:s.id,name:s.name,count:s.count,font:s.font,left:Math.round((width-s.horizontalWidth)/2),top:y,width:s.horizontalWidth,height:s.horizontalHeight,horizontalWidth:s.horizontalWidth,horizontalHeight:s.horizontalHeight,vertical:false,wrapped:s.wrapped};y+=s.horizontalHeight;return r});
  return {width,height:y+pad,words};
}
