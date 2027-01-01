import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';
import {spawnSync} from 'node:child_process';
const ffmpeg=process.env.RECAP_FFMPEG||process.argv[2]||'ffmpeg';
const outdir=path.resolve(process.env.RECAP_OUT||'public/medianoche/tech-2027');
const boards=[path.join(outdir,'arte.jpg'),path.join(outdir,'arte-extra.jpg')],cols=[2,3],rows=[3,4];
const groups=[
 {title:'620.000+',sub:'Pruebas de seguridad · 34 modelos',frames:[[0,0],[1,0],[1,1],[1,2]],date:'MAYO'},
 {title:'Fuel iX Fortify',sub:'AI Safety Innovation Award',frames:[[0,3],[1,7],[1,8]],date:'JUNIO'},
 {title:'Cresta + TELUS',sub:'Agentes de IA y asistencia humana',frames:[[0,1],[1,3],[1,4]],date:'JUNIO'},
 {title:'Parloa + TELUS',sub:'Automatización con IA agéntica',frames:[[0,4],[1,9],[1,5]],date:'OCTUBRE'},
 {title:'Expansión global',sub:'Argentina y Asia-Pacífico',frames:[[0,2],[1,6],[0,5]],date:'MAYO'},
 {title:'Trust & Safety',sub:'Líder en Everest Group 2026',frames:[[1,10],[1,11]],date:'OCTUBRE'}
];
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'telus-2027-news-'));
const meta=await Promise.all(boards.map(b=>sharp(b).metadata()));
function run(args,cwd){const r=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-y',...args],{cwd,stdio:'inherit'});if(r.status!==0)throw Error('ffmpeg failed '+r.status);}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
for(const [format,w,h] of [['wide',1280,720],['vertical',720,1280]]){
 const portrait=format==='vertical',files=[];
 let i=0;
 for(const g of groups){
  for(const [board,index] of g.frames){
   const cw=Math.floor(meta[board].width/cols[board]),ch=Math.floor(meta[board].height/rows[board]),trim=5;
   const tile=await sharp(boards[board]).extract({left:index%cols[board]*cw+trim,top:Math.floor(index/cols[board])*ch+trim,width:cw-trim*2,height:ch-trim*2}).toBuffer();
   const bg=await sharp(tile).resize(w,h,{fit:'cover',position:'centre'}).modulate({brightness:.78,saturation:.95}).toBuffer();
   const x=portrait?46:70,y=portrait?h-252:h-150,size=portrait?(g.title.length>14?65:78):105;
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="veil" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#10091f" stop-opacity=".75"/><stop offset=".24" stop-color="#10091f" stop-opacity=".05"/><stop offset=".50" stop-color="#10091f" stop-opacity="0"/><stop offset="1" stop-color="#10091f" stop-opacity=".99"/></linearGradient><linearGradient id="side" x1="0" x2="1"><stop stop-color="#10091f" stop-opacity=".38"/><stop offset="1" stop-color="#10091f" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#veil)"/><rect width="100%" height="100%" fill="url(#side)"/><circle cx="${x+5}" cy="51" r="6" fill="#cdffa2"/><text x="${x+24}" y="60" font-family="Arial" font-size="25" font-weight="700" fill="#fff">TELUS Digital</text><text x="${w-x}" y="60" text-anchor="end" font-family="Arial" font-size="22" font-weight="700" fill="#e9e0f7">2026</text><rect x="${x}" y="${y-size-49}" width="48" height="5" fill="#cdffa2"/><text x="${x+62}" y="${y-size-43}" font-family="Arial" font-size="17" font-weight="700" letter-spacing="2" fill="#eafadf">${g.date}</text><text x="${x}" y="${y}" font-family="Arial" font-size="${size}" font-weight="700" letter-spacing="-2" fill="#fff">${esc(g.title)}</text><text x="${x}" y="${y+52}" font-family="Arial" font-size="${portrait?28:30}" font-weight="500" fill="#d5fca7">${esc(g.sub)}</text></svg>`;
   const file=path.join(temp,`${format}-${String(i++).padStart(2,'0')}.jpg`);
   await sharp(bg).composite([{input:Buffer.from(svg),top:0,left:0}]).jpeg({quality:95}).toFile(file);files.push(file);
  }
 }
 const manifest=path.join(temp,format+'.txt');
 // 18 shots in 4.8 seconds. Keep titles fixed as images cut; no white-frame or flash effects.
 await fs.writeFile(manifest,files.map((f,j)=>"file '"+path.basename(f)+"'\nduration "+(j===files.length-1?0.55:0.25)+'\n').join('')+"file '"+path.basename(files.at(-1))+"'\n");
 const out=path.join(outdir,'montaje-'+format+'.mp4');
 run(['-f','concat','-safe','0','-i',path.basename(manifest),'-vf','fps=30,setsar=1,format=yuv420p','-t','4.8','-c:v','libx264','-preset','fast','-crf','20','-movflags','+faststart','-an',out],temp);
 run(['-i',out,'-frames:v','1','-q:v','2',path.join(outdir,'poster-'+format+'.jpg')]);
 console.log(format,(await fs.stat(out)).size);
}
console.log('FRAMES',temp);
