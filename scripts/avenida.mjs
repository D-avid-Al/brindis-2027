// Ilustración original de Buenos Aires. Se regenera con node scripts/avenida.mjs.
// Las fachadas, cúpulas, árboles y luces se proyectan por capas, con una semilla fija.
import sharp from "sharp";
let seed=20270101;
const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const choose=a=>a[Math.floor(rnd()*a.length)];
let parts=[];
const add=s=>parts.push(s), rect=(x,y,w,h,c,a=1)=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'"/>'),
 circle=(x,y,r,c,a=1)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+a+'"/>'),
 path=(d,c,a=1,s='none',w=1)=>add('<path d="'+d+'" fill="'+c+'" opacity="'+a+'" stroke="'+s+'" stroke-width="'+w+'"/>'),
 line=(d,c,w=1,a=1)=>path(d,'none',a,c,w),
 lamp=(x,y,k=1,rose=false)=>{circle(x,y,17*k,rose?'url(#red)':'url(#gold)');circle(x,y,k*1.9,rose?'#ff6968':'#fff2b8',.94);circle(x,y,k*.98,'#fffce9')};
const grad=(name,colors)=>'<linearGradient id="'+name+'" x2="0%" y2="100%">'+colors.map(([p,c,o=1])=>'<stop offset="'+p+'%" stop-color="'+c+'" stop-opacity="'+o+'"/>').join('')+'</linearGradient>';
const glow=(name,c,a)=>'<radialGradient id="'+name+'"><stop stop-color="'+c+'" stop-opacity="'+a+'"/><stop offset=".33" stop-color="'+c+'" stop-opacity="'+a*.44+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';
add('<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1440" viewBox="0 0 1920 1080"><defs>'+
 grad("night",[[0,"#050618"],[22,"#121038"],[42,"#2d1d57"],[54,"#52326e"],[63,"#9a4f6d"],[71,"#f89778"],[99,"#241730"]])+
 grad("dusk",[[0,"#c75c7b",0],[43,"#e18791",.17],[100,"#ac4d77",.45]])+
 grad("glass",[[0,"#332341"],[60,"#201e36"],[100,"#14172a"]])+
 grad("telusFacade",[[0,"#36215c"],[38,"#271946"],[100,"#16122c"]])+
 grad("telusGlass",[[0,"#5b3896",.35],[50,"#342059",.18],[100,"#130f26",.45]])+
 grad("light",[[0,"#d38f60"],[36,"#fff3c0"],[78,"#fff2d3"],[100,"#ffc876"]])+
 grad("edge",[[0,"#f6daac"],[40,"#da9470"],[100,"#9d5260"]])+
 grad("asphalt",[[0,"#854362"],[58,"#402842"],[100,"#151426"]])+
 grad("shadow",[[0,"#0e0b21",0],[46,"#120f23",.06],[100,"#050817",.82]])+
 grad("front",[[0,"#62404e"],[40,"#39253a"],[100,"#130f22"]])+
 grad("roof",[[0,"#35263c"],[100,"#100e22"]])+
 glow("gold","#ffaf44",.65)+glow("red","#fe4461",.68)+glow("purple","#7a44d6",.28)+glow("telusGreen","#78e028",.48)+glow("telusViolet","#9457eb",.42)+glow("mist","#f39076",.55)+glow("beam","#ffe19b",.4)+
 '<linearGradient id="dome"><stop stop-color="#191424"/><stop offset=".62" stop-color="#47314b"/><stop offset="1" stop-color="#8c5055"/></linearGradient></defs>');
rect(0,0,1920,1080,"url(#night)");
add('<ellipse cx="1450" cy="385" rx="720" ry="510" fill="url(#purple)"/><ellipse cx="1490" cy="700" rx="1060" ry="142" fill="url(#mist)"/>');
for(let i=0;i<910;i++){
 const x=rnd()*1920,y=rnd()*685,k=.14+rnd()**4*1.25;
 circle(x,y,k,choose(["#f7e3fa","#e2e7ff","#e4deff","#ffcb96"]),(.2+rnd()*.68)*(1-y/875));
 if(k>1.29)circle(x,y,k*6,"url(#beam)",.45)
}
for(let i=0;i<46;i++){const h=rnd()*152+480;add('<ellipse cx="'+rnd()*1920+'" cy="'+h+'" rx="'+(rnd()*225+20)+'" ry="'+(rnd()*8+2)+'" opacity=".055" fill="url(#mist)"/>')}
const warm=['#ffd993','#ffbd7c','#ed8767','#e49a74','#ffd8ac','#d89c6c','#ffbaa0','#bfa7d6'];
function buildings(base,w0,hi,palette,density){
 for(let x=-35;x<1920;){
  const w=Math.round((.45+rnd())*w0);
  const k=Math.min(1,Math.abs(x-1510)/330),h=Math.floor(hi*(.28+rnd()*.65)*(.42+k*.58)),y=base-h;
  const c=choose(palette),side=w*(.15+.22*rnd());
  rect(x,y,w,h,c);rect(x,y,side,h,"#0b0b25",.38);
  rect(x,y,w,1,"#f09e8a",.45);
  const floor=Math.max(5,Math.round(w0*.17)),ww=Math.max(2,Math.round(w0*.085)),per=Math.floor((w-side-3)/(ww+3));
  if(rnd()<.7)rect(x+w*.45,y-floor*.62,w*.4,floor*.76,c);
  if(rnd()>.75){
    let p=x+w*.37,top=y-18-rnd()*46;
    line('M'+p+' '+y+' V'+top,c,1.4);circle(p,top,1.2,'#ff846f');if(rnd()>.65)lamp(p,top,.56,true);
  }
  if(rnd()<.16)rect(x+w*.17,y+3,w*.71,2.5,choose(["#ed5077","#bd9de1","#26a5b5","#fba557"]),.8);
  for(let j=0;j<h/floor-.4;j++){
   const yy=y+5+floor*j;if(rnd()>.46)rect(x+side,yy-1,w-side,1,"#b87782",.23);
   for(let k=0;k<per;k++){
    const xx=x+side+3+k*(ww+3);
    rect(xx,yy,ww,floor*.43,rnd()<density?choose(warm):"#0c0d20",.24+rnd()*.73);
   }
  }
  x+=w-1
 }
}
buildings(748,32,144,["#684163","#744465","#514065","#614462"],.34);
rect(0,550,1920,210,"url(#dusk)");
buildings(806,49,164,["#3b2b4a","#473354","#352b49","#4b364b","#533853"],.32);
// Oficina de TELUS en el horizonte de Buenos Aires, detrás de los edificios del plano medio
(function telusTower(){
 const tx=1052,ty=556,tw=112,th=274;
 // Halo arquitectónico sutil en paleta TELUS detrás de la torre
 circle(tx+tw*.5,ty+36,125,"url(#telusViolet)",.34);
 circle(tx+tw*.62,ty+16,58,"url(#telusGreen)",.22);
 // Corona escalonada y cuerpo de vidrio moderno
 rect(tx+14,ty-18,tw-28,20,"#2a1b4b");
 rect(tx+14,ty-18,16,20,"#120e24",.45);
 rect(tx,ty,tw,th,"url(#telusFacade)");
 rect(tx,ty,22,th,"#0b0a1f",.44);
 rect(tx+22,ty,tw-22,th,"url(#telusGlass)");
 // Borde superior luminoso con acento verde y violeta TELUS
 rect(tx,ty,tw,2.4,"#a474f0",.9);
 rect(tx+14,ty-18,tw-28,2.2,"#8ce63b",.92);
 // Filas de ventanas de oficinas iluminadas
 const floors=18,fh=12;
 for(let f=0;f<floors;f++){
  const wy=ty+28+f*fh;
  rect(tx+22,wy-2,tw-24,1,"#7852b8",.24);
  for(let col=0;col<7;col++){
   const wx=tx+27+col*11.5;
   const lit=rnd();
   const wc=lit<.42?choose(["#ffe3a8","#ffd28a","#fff4d8"]):lit<.58?choose(["#cbb2ff","#a785f0","#c2f58c"]):"#131028";
   rect(wx,wy,8,5.5,wc,lit<.58?.72+rnd()*.24:.55);
  }
 }
 // Cartel luminoso TELUS en lo alto de la torre (visible detrás de edificios)
 rect(tx+18,ty+4,tw-36,17,"#1b1133",.88);
 rect(tx+18,ty+20,tw-36,1.6,"#7de02b",.9);
 add('<text x="'+(tx+tw*.5+2)+'" y="'+(ty+16.5)+'" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="800" letter-spacing="2.4" fill="#f7f4ff">TELUS</text>');
 // Pequeña hoja/destello verde TELUS junto al cartel
 circle(tx+tw-23,ty+11.5,2.6,"#8ce63b",.98);
 circle(tx+tw-23,ty+11.5,9,"url(#telusGreen)",.62);
 // Antena con luz superior
 line("M"+(tx+tw*.5)+" "+(ty-18)+" V"+(ty-48),"#4f3478",1.8);
 circle(tx+tw*.5,ty-49,2,"#9be647",.95);
 circle(tx+tw*.5,ty-49,12,"url(#telusGreen)",.45);
})();
for(let i=0;i<1600;i++)circle(1920*rnd(),727+rnd()*85,.45+rnd()*1.15,choose(warm),.2+rnd()*.8);
buildings(875,76,185,["#211d36","#29203d","#362443","#291d35","#422b3f"],.32);
rect(0,854,1920,226,"#171423");
function block(x,y,w,h,n=6){
 const dark=choose(["#261a2c","#2d2036","#261a2f","#3c2933"]);
 const unit=(w-12)/n,dh=unit*1.32;
 add('<g transform="translate('+x+' '+y+')">');
 rect(0,0,w,h,'url(#front)');
 path('M0 0l16 -34h'+(w-32)+'l16 34Z','url(#roof)');
 for(let j=0;j<n;j++){
  let xx=6+unit*j;
  rect(xx+unit*.29,-19,unit*.42,16,"#241a2f");rect(xx+unit*.38,-15,unit*.26,10,rnd()<.3?"#f7b772":"#473248");
  line('M'+(xx+unit*.19)+' -18l'+unit*.32+' -6l'+unit*.32+' 6','#9e635c',2);
 }
 rect(0,-2,w,6,"#8c534e");rect(0,5,w,4,"#191226");rect(0,10,w,2,"#f1a565",.67);
 for(let j=0;j<n;j++){
  const a=6+unit*j;
  rect(a,12,unit*.13,h,"#b6765f",.26);rect(a+unit*.14,12,unit*.12,h,dark,.75);
  for(let i=0;i<(h-20)/dh;i++){
   const b=18+i*dh,rx=unit*.205;
   path('M'+(a+unit*.32)+' '+(b+dh*.69)+'v-'+dh*.47+'a'+rx+' '+rx+' 0 0 1 '+rx*2+' 0v'+dh*.47+'Z',rnd()<.31?choose(warm):"#120f25",.79,'#875454',1.4);
   rect(a+unit*.502,b+3,1,dh*.63,dark);
   rect(a+unit*.26,b+dh*.72,unit*.56,2.5,"#100e25");
   rect(a,b+dh*.84,unit,1.6,"#bc7259",.63);
   if(rnd()>.74)lamp(a+unit*.21,b+dh*.67,.75)
  }
 }
 add('</g>');
}
for(let x=-25;x<1920;){const w=78+rnd()*100,y=775+rnd()*59;block(x,y,w,260,Math.floor(w/19));x+=w-1}
function dome(x,y,s){
 add('<g transform="translate('+x+' '+y+') scale('+s+')">');
 path("M-48 9L-45 -32C-49 -75 -30 -102 -9 -114L-6 -142H6L9 -114C35 -94 44 -74 45 -32L48 9Z","url(#dome)");
 line("M0 -145V-195M-10 -116H10M-11 -135H11","#21192c",3);
 line("M-43 -41C-40 -76 -27 -106 -6 -114M-20 -32Q-20 -99 -3 -114M20 -32Q21 -104 3 -114M44 -40Q44 -91 6 -114","#9f6759",1.9);
 for(let i=-1;i<=1;i++){let x=i*28;rect(x-8,-47,16,30,"#25172e");rect(x-5,-42,10,21,i===0?"#ffc47c":"#a2695e");line('M'+(x-11)+' -45l11 -11 11 11','#ce805a',3)}
 rect(-48,-13,96,6,"#ab6156");rect(-49,-7,98,4,"#241729");rect(-55,0,110,12,"#503047");
 lamp(0,-190,.72,true);lamp(6,-120,.82);lamp(-28,-22,1.1);
 add("</g>")
}
block(-30,822,245,300,8);block(188,771,276,336,9);dome(328,765,.99);block(470,850,250,280,8);dome(566,848,.64);
block(1770,802,198,280,6);dome(1859,797,.78);
path('M275 1080L1288 821L1601 738L1624 741L1460 829L1520 1080Z','url(#asphalt)');
function road(x,c,w,opacity){
 const z=x/1920;
 const d='M'+x+' 1100C'+(757+z*775)+' 921 '+(1202+z*324)+' 850 '+(1328+z*153)+' 818Q'+(1492+z*56)+' 769 '+(1611+z*16)+' 741';
 line(d,c,w,opacity);
}
for(let i=0;i<56;i++){
 const left=i<29;const x=(left?328:936)+(left?486:495)*rnd(),c=left?choose(["#ffc78d","#fff7ce","#ffdcac"]):choose(["#ff5c31","#ff5270","#ff9c5f"]);
 road(x,c,6+rnd()*13,.045);road(x,c,.65+rnd()*1.95,.12+rnd()*.72)
}
for(let i=0;i<8;i++)road(295+160*i,"#ffbd76",.9,.45);
function tree(x,y,k){
 circle(x,y,16*k,"#110f22");for(let j=0;j<17;j++){const d=(rnd()-.5)*38*k,f=(rnd()-.5)*26*k;circle(x+d,y+f,(4+8*rnd())*k,choose(['#111022','#19162c','#21192e','#0f1123','#1b1724']))}
}
for(let j=0;j<3;j++){
 for(let i=0;i<100;i++){
  const t=i/100,k=.08+t*t,y=745+k*331,x=1640-369*Math.pow(k,.64)-k*[1030,490,-223][j]+(rnd()-.5)*42*k;
  if(i%2===0)tree(x,y-17*k,1.4*k);if(i%4===0){line('M'+x+' '+y+'v-'+(46*k),'#140f23',1.6);lamp(x,y-46*k,2.45*k+.32)}
 }
}
add('<ellipse cx="1380" cy="820" rx="119" ry="19" fill="#7e4752"/><ellipse cx="1380" cy="818" rx="105" ry="14" fill="#38273b"/>');
for(let i=0;i<36;i++){const w=2*Math.PI*i/36;lamp(1380+Math.cos(w)*104,818+Math.sin(w)*14,.73)}
circle(1380,780,132,'url(#gold)',.26);
path('M1355 813L1367 551L1381 516L1396 550L1406 813Z','url(#light)');
path('M1381 516L1396 550L1406 813H1391L1387 552Z','url(#edge)');
path('M1367 551L1381 516L1387 552Z','#ffdfa5');
line('M1368 551L1387 552L1396 551','#fcb874',1);rect(1376,555,4.2,8.5,'#674048');rect(1390,555,2.6,8.5,'#704649');
for(let x=1357;x<1404;x+=7)lamp(x,813,1.56);
for(let i=0;i<300;i++){
 const t=rnd(),x=1595-320*t-947*(t*t)*rnd(),y=744+330*t*t;
 circle(x,y,.5+rnd()*1.7*t,choose(['#ff9766','#ffc069','#ffecac','#ffe8e4']),.8)
}
for(let i=0;i<165;i++){
 const t=rnd(),x=1672-215*t+398*rnd(),y=783+t*317;
 if(t>.32)tree(x,y,1.4*t);if(rnd()>.76)lamp(x,y,1.4*t)
}
block(-90,991,305,170,8);block(1675,977,320,125,11);dome(1754,976,.63);
rect(0,675,1920,405,"url(#shadow)");
add("</svg>");
const input=Buffer.from(parts.join(""));
const {data,info}=await sharp(input,{limitInputPixels:40000000}).removeAlpha().raw().toBuffer({resolveWithObject:true});
for(let i=0;i<data.length;i+=3){
 const grain=(rnd()+rnd()-1)*5.3;
 for(let j=i;j<i+3;j++)data[j]=Math.max(0,Math.min(255,data[j]+grain));
}
const result=await sharp(data,{raw:info}).webp({quality:91,effort:5}).toFile("public/avenida.webp");
console.log(result);
