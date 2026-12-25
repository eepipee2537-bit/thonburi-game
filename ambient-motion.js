/* THONBURI: ambient motion only. Existing art is sampled locally; no new images.
   All positions in 1600x900 world coordinates. Effects remain behind sprites. */
(function(){
"use strict";
const W=1600,H=900;
const mq=window.matchMedia?.("(prefers-reduced-motion: reduce)");
let t=0;
const cache=new WeakMap();
const FULL=Math.PI*2;
const clock=dt=>{if(document.hidden||mq?.matches)return false;t+=Math.min(.05,Math.max(0,Number(dt)||0));return true};
const mod=(v,n)=>((v%n)+n)%n;
let warned=false;
function scoped(g,fn){g.save();try{g.globalAlpha=1;g.globalCompositeOperation="source-over";fn()}catch(e){if(!warned){warned=true;console.warn("Ambient motion skipped",e)}}finally{g.restore()}}
function oval(g,x,y,rx,ry,color,alpha){g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,"rgba("+color+","+alpha+")");q.addColorStop(1,"rgba("+color+",0)");g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,FULL);g.fill();g.restore()}
function patch(source,x,y,w,h,worldWidth=W,worldHeight=H){
  let m=cache.get(source);if(!m){m=new Map();cache.set(source,m)}
  const key=[x,y,w,h,worldWidth,worldHeight].join(",");if(m.has(key))return m.get(key);
  const iw=source.naturalWidth||source.width,ih=source.naturalHeight||source.height;
  if(!iw||!ih||x<0||y<0||x+w>worldWidth||y+h>worldHeight)return null;
  const c=document.createElement("canvas");c.width=w;c.height=h;const a=c.getContext("2d");
  if(!a)return null;
  try{
    a.drawImage(source,x*iw/worldWidth,y*ih/worldHeight,w*iw/worldWidth,h*ih/worldHeight,0,0,w,h);
    a.save();a.globalCompositeOperation="destination-in";a.translate(w/2,h/2);a.scale(w/2,h/2);
    const v=a.createRadialGradient(0,0,.28,0,0,1);v.addColorStop(0,"#fff");v.addColorStop(.7,"rgba(255,255,255,.75)");v.addColorStop(1,"rgba(255,255,255,0)");a.fillStyle=v;a.beginPath();a.ellipse(0,0,1,1,0,0,FULL);a.fill();a.restore();
    m.set(key,c);return c;
  }catch(e){return null}
}
/* feathered local movement; original background never disappears */
function sway(g,src,x,y,w,h,phase,amp,cam=0,worldWidth=W){
  if(x-cam>W+8||x+w-cam<-8)return;
  const c=patch(src,x,y,w,h,worldWidth,H);if(!c)return;
  const f=Math.sin(t*.85+phase)+.33*Math.sin(t*1.7+phase*1.8);
  g.drawImage(c,Math.round(x-cam+f*amp),Math.round(y+.65*Math.sin(t*.72+phase)));
}
function bird(g,x,y,scale,phase,color){
  const f=Math.sin(t*8+phase)*3;g.strokeStyle=color;g.lineWidth=Math.max(.8,scale);g.lineCap="round";g.beginPath();
  g.moveTo(x-8*scale,y-f*scale);g.quadraticCurveTo(x-4*scale,y-3*scale,x,y);g.quadraticCurveTo(x+4*scale,y-3*scale,x+8*scale,y-f*scale);g.stroke()
}
function ripples(g,x,y,w,h,count,strength=1){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.lineCap="round";
  for(let i=0;i<count;i++){const xx=x+mod(i*67.7+t*(3+i%6),w),yy=y+mod(i*31.7,h);const a=(.03+.17*Math.max(0,Math.sin(t*1.6+i*2.31)))*strength;
    g.strokeStyle="rgba(255,224,176,"+a+")";g.lineWidth=1+(i%3)*.45;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+5+(i%6)*3,yy);g.stroke()}
  g.restore()
}
function leaves(g,x,y,w,h,phase,dark=false){
  for(let i=0;i<5;i++){
    const p=mod(t*.055+i*.19+phase,1);const alpha=Math.sin(p*Math.PI)*.42;
    const xx=x+p*w+7*Math.sin(t*.7+i*2),yy=y+p*h+5*Math.sin(t*.9+i);
    g.save();g.translate(xx,yy);g.rotate(t*.8+i);g.fillStyle=dark?"rgba(103,89,46,"+alpha+")":"rgba(161,122,53,"+alpha+")";g.beginPath();g.ellipse(0,0,3.2,1.5,0,0,FULL);g.fill();g.restore();
  }
}
function steam(g,x,y,scale){
  for(let i=0;i<4;i++){
    const p=mod(t*.23+i*.25,1),a=Math.sin(p*Math.PI)*.17;
    const xx=x+(i-1.5)*7*scale+Math.sin(p*5+i+t*.4)*6*scale, yy=y-p*39*scale;
    oval(g,xx,yy,4.5*scale+p*3*scale,10*scale,"249,239,215",a)
  }
}
function street(g,src,cam,dt){
  if(!clock(dt))return;scoped(g,()=>{
    const ww=src.width;
    // A: dense tree crown, and the Thai flag; C: large crowns above riverside gardens.
    for(const a of [[24,130,140,91,1,2.8],[98,199,115,85,2,2],[240,320,61,74,3,1.7],
      [2960+458,216,128,100,.7,2.8],[2960+565,240,100,85,2.1,2.2],[2960+1010,292,119,89,1.4,2.1]]){
      if(a[0]+a[2]<=ww)sway(g,src,...a,cam,ww)
    }
    for(let i=0;i<6;i++){const wx=mod(t*27+370+i*63,ww+240)-120;bird(g,wx-cam,75+(i%3)*20+4*Math.sin(t*.65+i),.68,i*1.4,"rgba(76,59,53,.43)")}
    if(cam<500)leaves(g,85-cam,260,240,340,.1);
    if(cam>2100){leaves(g,2960+470-cam,290,270,350,.5);ripples(g,2960+790-cam,492,221,51,24,.9)}
  })
}
function dining(g,src,dt){
  if(!clock(dt))return;scoped(g,()=>{
    // Warm air over pot and rice cooker, tiny drifting particles in the sunbeam.
    steam(g,1037,488,.84);steam(g,558,419,.47);
    g.save();g.beginPath();g.moveTo(1340,355);g.lineTo(1520,333);g.lineTo(1588,760);g.lineTo(1130,790);g.closePath();g.clip();
    for(let i=0;i<22;i++){const x=1160+mod(i*71.21+t*(4+i%4),430),y=340+mod(i*37.91-t*(2+i%5),450),a=.06+.19*Math.max(0,Math.sin(t*.9+i*1.7));g.fillStyle="rgba(255,226,161,"+a+")";g.beginPath();g.arc(x,y,.7+i%3*.42,0,FULL);g.fill()}
    g.restore();
    ripples(g,1390,441,55,16,9,.75);ripples(g,1451,441,78,18,11,.75);
  })
}
function balcony(g,src,dt,dusk){
  if(!clock(dt))return;scoped(g,()=>{
    // Only visible river through the open sliding window; keep temple, woodwork and shrine static.
    ripples(g,465,650,530,15,30,1.1);
    if(dusk<.2){g.save();g.beginPath();g.rect(465,92,674,130);g.clip();
      for(let i=0;i<4;i++){const xx=465+mod(t*14+i*49+110,674);bird(g,xx,130+i*14,.63,i*1.4,"rgba(83,59,60,.39)")}g.restore()}
  })
}
function candle(g,x,y,phase,dusk){
  const flicker=.5+.5*Math.sin(t*8.4+phase)*Math.cos(t*3.6+phase);
  const a=.13+.11*flicker+.12*dusk;
  oval(g,x,y+4,15+flicker*5,22+flicker*6,"255,174,55",a);
  g.fillStyle="rgba(255,227,142,"+(.35+.35*flicker)+")";g.beginPath();
  g.moveTo(x-1.5,y+4);g.quadraticCurveTo(x-3,y-1,x+Math.sin(t*7+phase)*1.7,y-8-flicker*3);g.quadraticCurveTo(x+4,y-1,x+1.5,y+4);g.closePath();g.fill();
}
function shrine(g,dusk){if(document.hidden||mq?.matches)return;scoped(g,()=>{candle(g,1102,498,0,dusk);candle(g,1343,498,2.4,dusk)})}
function river(g,src,dt){
  if(!clock(dt))return;scoped(g,()=>{
    // Patches from the original image: move foliage only, with soft edge masks.
    for(const a of [[44,100,142,106,.4,2.5],[352,110,143,135,1.8,2.4],[1120,158,148,117,3.1,2.9],[1468,174,110,105,1.1,2.2],[20,218,122,96,2.4,2.3]])sway(g,src,...a);
    leaves(g,45,270,270,310,.3,true);leaves(g,1295,248,255,340,.7,true);
    // Near-shore glints, restricted to open water and kept behind all characters.
    ripples(g,753,525,110,60,15,.7)
  })
}
window.ThonburiMotion=Object.freeze({street,dining,balcony,shrine,river});
})();
