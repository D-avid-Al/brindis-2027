import CloudLayout,{type PlacedSprite} from "d3-cloud";
import type {TopicTotal} from "./temas.ts";

export type CloudData={width:number;height:number;words:{id:string;name:string;count:number;x:number;y:number;size:number;angle:number}[]};
export function cloudFont(count:number,peak:number,width:number){
 const max=Math.min(49,Math.max(29,width*.067)),min=width<400?14:16;
 return Math.round(min+(max-min)*Math.pow(Math.max(0,count)/Math.max(1,peak),2.1));
}
function stableRandom(){let s=2027;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}}
// d3-cloud performs pixel-mask collision detection, rather than packing rectangular labels.
export function createWordCloud(topics:TopicTotal[],width:number,font:string):CloudData|null{
 if(!topics.length||width<180)return null;
 const ordered=topics.slice().sort((a,b)=>b.count-a.count||a.id.localeCompare(b.id));
 const peak=ordered[0].count;
 const canvas=document.createElement("canvas").getContext("2d");if(!canvas)return null;
 const sizes=ordered.map((t,i)=>{
  let size=cloudFont(t.count,peak,width);
  canvas.font=`650 ${size}px ${font}`;
  while(size>11&&canvas.measureText(t.name).width>width-30){size--;canvas.font=`650 ${size}px ${font}`;}
  const angle=i>1&&ordered.length>=6&&(i%3===2||i%5===4)&&canvas.measureText(t.name).width<width*.46?(i%2?90:-90):0;
  return {topic:t,size,angle};
 });
 let height=Math.max(130,Math.round(width*.40),ordered.length*16);
 for(let attempt=0;attempt<4;attempt++,height=Math.ceil(height*1.28)){
  const layout=new CloudLayout().size([width-16,height]).overflow(false).random(stableRandom());
  const placed:PlacedSprite<TopicTotal,never>[]=[];
  for(const [i,s] of sizes.entries()){
   const angles=s.angle?[s.angle,0]:[0];let word:PlacedSprite<TopicTotal,never>|null=null;
   for(const angle of angles){const sprite=layout.getSprite(s.topic.name,{size:s.size,font,weight:650,padding:3,rotate:angle,datum:s.topic});if(sprite){word=layout.place(sprite,i===0?{x:0,y:0}:undefined);if(word)break;}}
   if(!word)break;placed.push(word);
  }
  const bounds=layout.bounds();
  if(bounds&&placed.length===ordered.length){
   const [min,max]=bounds;
   const xShift=(width-(max.x-min.x))/2-min.x,yShift=10-min.y;
   return {width,height:max.y-min.y+20,words:placed.map(w=>({...w.datum,x:w.x+xShift,y:w.y+yShift,size:w.size,angle:w.rotate}))};
  }
 }
 return null;
}
