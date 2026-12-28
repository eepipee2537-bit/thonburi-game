"use strict";
const $=id=>document.getElementById(id),cv=$("cv"),g=cv.getContext("2d"),W=1600,H=900,FEET=.93*H,TALL=.39*H,KEY="thonburi_s"+String(SCENE.n).padStart(3,"0");
const read=(k,s="localStorage")=>{try{return window[s].getItem(k)}catch(e){return null}},json=k=>{try{return JSON.parse(read(k))}catch(e){return null}};
const NAME=(read("thonburi_player_name")||read("thonburi_player_name","sessionStorage")||"").trim();
if(!NAME)location.replace("./index.html");
/* save: ค่ารวม = ฐานจากฉากก่อน (อ่านอย่างเดียว) + ผลของตัวเลือกฉากนี้ จึงไม่บวกซ้ำ */
const S5=json("thonburi_s005")||{},PREV=json("thonburi_s"+String(SCENE.n-1).padStart(3,"0"))||{},RUN=S5.run||PREV.run||null,ROLE=["volunteer","search","supply"].includes(S5.role)?S5.role:"volunteer";
const fresh=()=>({run:RUN,role:ROLE,i:0,x:.08,ch:{},sc:{},done:false});
let P=json(KEY);if(!P||P.run!==RUN)P=fresh();P=Object.assign(fresh(),P);P.role=ROLE;P.i=Math.max(0,Math.min(SCENE.steps.length,Number(P.i)||0));
function derive(){
  for(const k of["trust","compassion","curiosity","familyClue","friendship","water","rice","encourage","knife","honesty","promise","civicAid","fleetTrust","familyTruth"])P[k]=Number(PREV[k]??S5[k]??0)||0;
  for(const st of SCENE.steps)if(st.c&&P.ch[st.c]!==undefined){const o=st.o[P.ch[st.c]];if(o)for(const k of o[1].split(" ").filter(Boolean)){const m=k[0]==="-"?-1:1;P[k.replace("-","")]+=m}}
  P.archery=P.sc.archery??PREV.archery??0;P.sword=P.sc.sword??PREV.sword??0;P.supply=P.sc.supply??PREV.supply??0;P.readiness=P.sc.readiness??PREV.readiness??0;P.historyChoices={...(PREV.historyChoices||{}),...(PREV.ch||{}),...P.ch};P.forge=P.sc.forge??PREV.forge??0;P.cargo=P.sc.cargo??PREV.cargo??0;P.signal=P.sc.signal??PREV.signal??0;P.priorAid=S5.priorAid??null;
  for(const k of ["march","resolve","restore","crisis"])P[k]=P.sc[k]??PREV[k]??0;
  if(SCENE.n===14&&P.ch.fate!==undefined){
    const preparation=P.archery+P.sword+P.supply+P.readiness+P.forge+P.cargo+P.signal+P.march+P.resolve+P.restore;
    const capable=P.crisis>=3&&preparation>=19;
    P.ending=P.ch.fate===0?"C":P.ch.fate===1?"B":P.ch.fate===3?"D":capable?"A":P.crisis>=2?"B":"D";
    P.endingReady=!!P.done;
  }
}
const save=()=>{derive();try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};save();
if(location.hash.startsWith("#from-"))history.replaceState(null,"",location.pathname);
/* เสียงเดิม */
let vol={music:70,amb:60,sfx:80,mute:false};Object.assign(vol,json("thonburi_audio")||{});
const snd=(f,v,loop)=>{const a=new Audio(f);a.loop=loop;a.volume=Math.max(0,Math.min(1,v));return a};
const loops=[snd(SCENE.n===11||SCENE.n===14?"s1114-march.mp3":"music-warm.mp3",.3*vol.music/100,true),snd(SCENE.night?"s05-dusk.mp3":"ambience-evening.mp3",.22*vol.amb/100,true),snd("s34-village.mp3",.22*vol.amb/100,true)];
const click=snd("sfx-click.mp3",.5*vol.sfx/100,false);
const AC=window.AudioContext||window.webkitAudioContext,ac=AC?new AC():null;let stepBuf=null,stepN=0,gain=null;
if(ac){gain=ac.createGain();gain.gain.value=.18*vol.sfx/100;const soft=ac.createBiquadFilter();soft.type="lowpass";soft.frequency.value=900;gain.connect(soft);soft.connect(ac.destination);
  fetch("s00-footsteps.wav").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>new Promise((ok,no)=>ac.decodeAudioData(d,ok,no))).then(b=>{if(b.duration>=3.19)stepBuf=b}).catch(()=>{})}
function sound(){ac&&ac.resume().catch(()=>{});for(const a of loops)if(a.paused&&!a.error)a.play().then(()=>$("audio").hidden=true).catch(e=>{if(e.name==="NotAllowedError")$("audio").hidden=false})}
function muted(){for(const a of[...loops,click])a.muted=vol.mute;$("mute").textContent=vol.mute?"🔇 เปิดเสียง":"🔊 ปิดเสียง"}
function step(){if(!stepBuf||vol.mute||ac.state!=="running")return;const s=ac.createBufferSource();s.buffer=stepBuf;s.playbackRate.value=.85;s.connect(gain);s.start(0,(stepN++%8)*.4,.3)}
$("mute").onclick=()=>{vol.mute=!vol.mute;muted();try{localStorage.setItem("thonburi_audio",JSON.stringify(vol))}catch(e){}};
$("audio").onclick=sound;for(const ev of["pointerdown","keydown"])addEventListener(ev,sound,true);
addEventListener("click",e=>{const b=e.target.closest("button");if(b&&!b.classList.contains("pad")&&!vol.mute){click.currentTime=0;click.play().catch(()=>{})}},true);
document.addEventListener("visibilitychange",()=>{if(document.hidden){for(const a of loops)a.pause();ac&&ac.suspend()}else sound()});muted();

/* ภาพ: ของจริงเท่านั้น ภาพที่ยังไม่มีใช้ภาพเดิมแทน */
const ready=i=>i&&i.complete&&i.naturalWidth>0&&i.naturalHeight>0;
const img=src=>{const i=new Image();i.src=src;return i};
const cinemaImg=img("s1114-cinema.webp");
let bgFallback=false;const bg=img(SCENE.bg);bg.onerror=()=>{bgFallback=true;bg.onerror=null;bg.src=SCENE.alt};
const cloth=img("s03-hero.webp"),npcs3=img("s03-npcs.webp"),npcs4=img("s04-npcs.webp"),boat=img("s02-boatman-poses.webp");
const HERO=[[74,80,191,634,105],[381,81,248,628,128],[739,81,199,633,110],[1050,81,247,629,129]],KLA=[181,402,108,337,50];
/* ครอป alpha ของแผ่นภาพ; อ่านพิกเซลไม่ได้ก็ใช้ทั้งช่อง */
function cells(im,cols,rows){
  const cw=Math.floor(im.naturalWidth/cols),ch=Math.floor(im.naturalHeight/rows);
  return Array.from({length:rows},(_,row)=>Array.from({length:cols},(_,col)=>{
    let l=0,t=0,w=cw,h=ch,a=cw/2;
    try{const c=document.createElement("canvas");c.width=cw;c.height=ch;const x=c.getContext("2d");x.drawImage(im,col*cw,row*ch,cw,ch,0,0,cw,ch);const d=x.getImageData(0,0,cw,ch).data;
      let L=cw,R=-1,Tp=ch,B=-1;for(let j=0;j<ch;j++)for(let i=0;i<cw;i++)if(d[(j*cw+i)*4+3]>128){L=Math.min(L,i);R=Math.max(R,i);Tp=Math.min(Tp,j);B=Math.max(B,j)}
      if(R>=0){let s=0,n=0;for(let j=Tp;j<Tp+(B-Tp)*.16;j++)for(let i=L;i<=R;i++)if(d[(j*cw+i)*4+3]>128){s+=i;n++}l=L;t=Tp;w=R-L+1;h=B-Tp+1;a=n?s/n-L:w/2}}catch(e){}
    return[col*cw+l,row*ch+t,w,h,a];
  }));
}
const atlas=(src,cols,rows,done)=>{const i=new Image();i.onload=()=>done(cells(i,cols,rows));i.src=src;return i};
let klaCells=null,vilCells=null,newCells=null,refCells=null;
const walkImg=atlas("s04-kla-walk.webp",4,1,c=>klaCells=c[0]),vil=atlas("s03-villagers.webp",4,2,c=>vilCells=c),newImg=atlas("s06-npcs.webp",3,1,c=>newCells=c[0]),refImg=atlas("s04-refugees.webp",3,1,c=>refCells=c[0]);
let localCells=null;const localImg=atlas("s09-npcs.webp",2,1,c=>localCells=c[0]);
let royalCells=null;const royalImg=atlas("s1114-royal.webp",3,1,c=>{royalCells=c[0];royalCells[2][4]=225});
const WHO={H:NAME,K:"กล้า",M:"นายหมู่มั่น",T:SCENE.n>=13?"สมเด็จพระเจ้ากรุงธนบุรี":"พระยาตาก",C:"ชื่น",V:"แม่ค้าบัว",R:"ลุงคง",B:"ลุงเพิ่ม",A:"แม่แป้น",N:"บรรยาย"};

/* สถานะ */
const S={x:Math.max(.05,Math.min(.95,+P.x||.08)),dir:1,mode:"busy",target:null,moving:false,dist:0,frame:-1,speaker:""},held={left:false,right:false};
const kla={x:Math.min(.9,S.x+.1),dir:-1,moving:false,dist:0};
let last=0,T=0,game=null,arrive=null;
const visibleActor=w=>!SCENE.appear||P.i>=(SCENE.appear[w]??0);
const stop=()=>{S.moving=false;S.target=null;arrive=null;held.left=held.right=false;kla.moving=false};
const D=ThonburiDialogue({ac,vol:()=>vol,toScreen:(x,y)=>{const r=cv.getBoundingClientRect();return[r.left+x/W*r.width,r.top+y/H*r.height]}});
const xOf=w=>w==="H"?S.x:w==="K"?kla.x:SCENE.cast[w];
const anchorOf=w=>xOf(w)===undefined?null:()=>[xOf(w)*W,FEET-TALL-8];
async function say(w,text){stop();S.mode="talk";S.speaker=w;if(w!=="H"&&w!=="N"&&SCENE.cast[w]!==undefined){S.dir=SCENE.cast[w]>S.x?1:-1}ui();
  await D.say(WHO[w],text.split("{name}").join(NAME),anchorOf(w))}
async function lines(list){
  for(const l of list){
    if(typeof l==="string"){await say(l[0],l.slice(2));continue}
    const [kind,key]=l.by.split(".");
    const v=kind==="role"?ROLE:kind==="ch"?P.historyChoices?.[key]??P.ch[key]??PREV.ch?.[key]??0:(kind==="prev"?Number(PREV[key]??0):Number(P.sc[key]??P[key]??0))>=(l.threshold??3)?"hi":"lo";
    await lines(l[v]||[]);
  }
}
async function run(){
  while(P.i<SCENE.steps.length){
    const st=SCENE.steps[P.i];
    if(st.cinema){await cinematic(st)}
    else if(st.walk!==undefined){await walkStep(st)}
    else if(st.say)await lines(st.say);
    else if(st.c){
      if(P.ch[st.c]===undefined){stop();S.mode="talk";S.speaker="";ui();P.ch[st.c]=st.timed?await timedChoice(st):await D.choose(NAME,st.o.map(o=>o[0]),anchorOf("H"));save()}
      await say("H",st.o[P.ch[st.c]][0]);await lines(st.o[P.ch[st.c]][2]);
    }else if(st.game){if(P.sc[st.key]===undefined){P.sc[st.key]=await play(st);save()}await say("N",st.label+" สำเร็จ "+P.sc[st.key]+" จาก "+st.rounds+" รอบ")}
    P.i++;P.x=S.x;save();
  }
  P.done=true;save();ending(true);
}
let cine=null,timeChoice=null;
function cinematic(st){
  stop();D.hide();S.mode="cinema";ui();
  $("cinema").hidden=false;$("ctitle").textContent=st.cinema;$("csub").textContent=st.subtitle;
  return new Promise(done=>{cine={t:0,seconds:st.seconds,done:()=>{$("cinema").hidden=true;cine=null;S.mode="busy";done()}}});
}
function timedChoice(st){
  stop();D.hide();S.mode="timed";ui();$("timer").hidden=false;
  if(!P.deadline)P.deadline=Date.now()+st.timed*1000;save();
  $("timeopts").textContent="";
  return new Promise(done=>{
    const finish=i=>{if(!timeChoice)return;timeChoice=null;P.ch[st.c]=i;delete P.deadline;save();$("timer").hidden=true;done(i)};
    timeChoice={finish,st};
    st.o.slice(0,-1).forEach((o,i)=>{const b=document.createElement("button");b.textContent=(i+1)+". "+o[0];b.onclick=()=>finish(Date.now()>=P.deadline?st.o.length-1:i);$("timeopts").append(b)});
    clock();
  });
}
function clock(){
  if(!timeChoice)return;
  const t=Math.max(0,(P.deadline-Date.now())/1000);
  $("timeleft").textContent=Math.ceil(t)+" วินาที";$("timebar").max=timeChoice.st.timed;$("timebar").value=t;
  if(t<=0)timeChoice.finish(timeChoice.st.o.length-1);
}
function walkStep(st){
  D.hide();S.mode="explore";S.goal=st;P.x=S.x;save();ui();
  return new Promise(ok=>{S.finish=()=>{stop();S.goal=null;S.mode="busy";ui();ok()}});
}
const near=()=>S.goal&&Math.abs(S.x-S.goal.walk)<.09;
const interact=()=>{if(S.mode==="explore"&&near())S.finish()};
function walkTo(x,then){if(S.mode!=="explore")return;S.target=Math.max(.05,Math.min(.95,x));arrive=then||null}

/* มินิเกมนามธรรม: พลาดได้ ไม่มีเกมโอเวอร์ เวลาเดินเฉพาะตอนหน้าเว็บแสดงอยู่ */
const SYM=["▲","●","■","◆"];
function play(st){
  stop();D.hide();S.mode="game";ui();const box=$("game");box.hidden=false;
  return new Promise(done=>{
    game={st,n:0,score:0,t:0,wait:0,seq:[],at:0,preview:0};
    box.dataset.kind=st.key; $("gicon").textContent=({march:"♫",resolve:"◇",restore:"◆",crisis:"✦"})[st.key]||"◎"; $("ghit").textContent=({march:"จับจังหวะกลอง • Space",resolve:"ตั้งสติ • Space",crisis:"จับจังหวะ • Space"})[st.key]||"กด • Space";
    $("gtitle").textContent=st.label;$("gtip").textContent=st.tip;
    $("ring").hidden=st.game!=="ring";$("seq").hidden=st.game!=="seq";$("ghit").hidden=st.game!=="ring";$("gpad").hidden=st.game!=="seq";
    const next=ok=>{if(ok)game.score++;game.n++;$("gmsg").textContent=ok?"ตรงจังหวะ":"พลาดไป ไม่เป็นไร ลองรอบต่อไป";game.wait=.7;game.last=true;box.dataset.feedback=ok?"good":"miss";$("gprogress").value=game.n; $("gscore").textContent=game.score+" / "+st.rounds; if(!vol.mute&&ok){click.currentTime=0;click.play().catch(()=>{})}};
    const deal=()=>{game.last=false;if(game.n>=st.rounds){const sc=game.score;game=null;box.hidden=true;S.mode="busy";done(sc);return}
      game.t=0;box.dataset.feedback="";$("gprogress").max=st.rounds;$("gprogress").value=game.n;$("gscore").textContent=game.score+" / "+st.rounds;$("gcount").textContent="รอบ "+(game.n+1)+" / "+st.rounds+" • ได้ "+game.score;$("gmsg").textContent="";
      if(st.game==="seq"){game.seq=[0,1,2].map(()=>Math.floor(Math.random()*4));game.at=0;game.preview=1.25+Math.min(5,P.sword)*.12;$("seq").textContent=game.seq.map(i=>SYM[i]).join("  ");$("gmsg").textContent="จำลำดับ";$("gpad").querySelectorAll("button").forEach(b=>b.disabled=true)}};
    game.deal=deal;
    game.hit=()=>{if(game&&!game.last&&st.game==="ring"&&game.t>.25)next(Math.abs(ringScale()-1)<(st.key==="cargo"?.16+Math.min(5,P.supply)*.025+Math.min(6,P.readiness)*.009:.16+Math.min(5,P.archery)*.025))};
    game.press=i=>{if(!game||game.last||game.preview>0||st.game!=="seq")return;if(i!==game.seq[game.at])return next(false);game.at++;$("seq").textContent=game.seq.map((s,k)=>k<game.at?"✓":"?").join("  ");if(game.at===3)next(true)};
    game.miss=()=>next(false);deal();
  });
}
const ringScale=()=>2.3-game.t*(game.st.key==="cargo"?1.08+game.n*.08:1.05+game.n*.06);
function gameTick(dt){
  if(!game)return;if(game.wait>0){game.wait-=dt;if(game.wait<=0)game.deal();return}
  if(game.st.game==="seq"&&!game.last){if(game.preview>0){game.preview-=dt;if(game.preview<=0){$("seq").textContent="?  ?  ?";$("gmsg").textContent="ทำตามที่จำได้";$("gpad").querySelectorAll("button").forEach(b=>b.disabled=false)}}else{game.t+=dt;if(game.t>5.0+Math.min(5,P.sword)*.2)game.miss()}}
  if(game.st.game==="ring"&&!game.last){game.t+=dt;$("rshrink").style.transform="scale("+ringScale()+")";if(ringScale()<.55)game.miss()}
}
$("ghit").onpointerdown=e=>{e.preventDefault();game&&game.hit()};
SYM.forEach((s,i)=>{const b=document.createElement("button");b.type="button";b.textContent=(i+1)+"  "+s;b.onclick=()=>game&&game.press(i);$("gpad").append(b)});

/* ควบคุม */
cv.addEventListener("pointerdown",e=>{
  if(D.active)return D.advance();if(S.mode!=="explore")return;
  const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  if(Math.abs(x-S.goal.walk)<.12&&y>.45)walkTo(S.goal.walk,S.finish);else if(y>.55)walkTo(x);
});
$("act").onclick=interact;
for(const k of["left","right"]){const b=$(k);b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}if(S.mode==="explore"){held[k]=true;S.target=null;arrive=null}});for(const ev of["pointerup","pointercancel","lostpointercapture"])b.addEventListener(ev,()=>held[k]=false);b.addEventListener("contextmenu",e=>e.preventDefault())}
const KEYS={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"};
addEventListener("keydown",e=>{
  if(S.mode==="timed"&&timeChoice){const i=["1","2","3"].indexOf(e.key);if(i>=0&&!e.repeat){e.preventDefault();timeChoice.finish(Date.now()>=P.deadline?3:i)}return}
  if(S.mode==="game"&&game){
    if(e.code==="Space"||e.code==="KeyE"||e.key==="Enter"){e.preventDefault();if(!e.repeat)game.hit()}
    const i=["1","2","3","4"].indexOf(e.key);if(i>=0&&!e.repeat)game.press(i);return}
  if(S.mode==="explore"&&KEYS[e.code]){held[KEYS[e.code]]=true;S.target=null;arrive=null;e.preventDefault()}
  if(!e.repeat&&e.code==="KeyE")interact();
});
addEventListener("keyup",e=>{if(KEYS[e.code])held[KEYS[e.code]]=false});addEventListener("blur",()=>held.left=held.right=false);

/* วาด */
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
function ui(){
  const ex=S.mode==="explore";
  $("left").hidden=$("right").hidden=!ex;$("act").hidden=!(ex&&near());if(ex&&S.goal)$("act").textContent=S.goal.act+" (E)";
  $("hint").hidden=!ex;$("top").hidden=S.mode==="end";D.place();
  const t=ex&&S.goal?S.goal.hint+(S.goal.walk>S.x+.09?" →":S.goal.walk<S.x-.09?" ←":""):"";if($("hint").textContent!==t)$("hint").textContent=t;
}
function shadow(x,y,rx){g.fillStyle="#1e0c0450";g.beginPath();g.ellipse(x,y-3,rx,11,0,0,7);g.fill()}
function cut(im,r,x,y,h,flip){const k=h/r[3];g.save();g.translate(x,y);if(SCENE.night){const warm=Math.max(0,1-Math.abs(x/W-.5)*2.4);g.filter="brightness("+(0.70+warm*.22)+") saturate(.86)";}if(flip)g.scale(-1,1);g.drawImage(im,r[0],r[1],r[2],r[3],-r[4]*k,-h,r[2]*k,h);g.restore()}
const breath=(p,f)=>still?1:1+.004*Math.sin(T*6.283/p+f);
const ORDER={M:0,T:1,C:2};
function actor(w){
  const x=SCENE.cast[w]*W,talking=S.mode==="talk"&&S.speaker===w,h=TALL*({T:1.05,C:.98,V:.97,R:.99}[w]||1.02)*breath(talking?2.5:4.3,w.charCodeAt(0));
  const draw=(im,r)=>{shadow(x,FEET,56);cut(im,r,x,FEET,h,false)};
  if(w==="T"&&royalCells)return draw(royalImg,royalCells[SCENE.n>=13?1:0]);
  if(w in ORDER&&newCells)return draw(newImg,newCells[ORDER[w]]);
  if((w==="B"||w==="A")&&localCells)return draw(localImg,localCells[w==="B"?0:1]);
  if(w==="B"&&refCells)return draw(refImg,refCells[2]);
  if(w==="A"&&refCells)return draw(refImg,refCells[0]);
  if(w==="M"&&ready(npcs4))draw(npcs4,[180,43,105,317,52]);
  else if(w==="T"&&ready(boat))draw(boat,[126,76,213,643,106]);
  else if(w==="V"&&ready(npcs3))draw(npcs3,[179,42,107,319,53]);
  else if(w==="R"&&refCells)draw(refImg,refCells[2]);
  else if(w==="C"&&vilCells)draw(vil,vilCells[0][0]);
}
const folk=[{row:0,x:.3,a:.12,b:.45,d:1,v:.03},{row:1,x:.75,a:.55,b:.92,d:-1,v:.026}].map(o=>({...o,wait:0,dist:0}));
function villagers(dt){
  if(!vilCells)return;
  for(const f of folk){let moving=false;
    if(f.wait>0)f.wait-=dt;else if(S.mode!=="end"&&!still){f.x+=f.d*f.v*dt;f.dist+=f.v*dt*W;moving=true;if(f.x>f.b||f.x<f.a){f.x=Math.max(f.a,Math.min(f.b,f.x));f.d*=-1;f.wait=1.5}}
    const set=vilCells[f.row],c=set[moving?[1,2,3,2][Math.floor(f.dist/34)%4]:0];
    g.globalAlpha=.92;shadow(f.x*W,.83*H,32);cut(vil,c,f.x*W,.83*H,TALL*.66*c[3]/set[0][3],f.d<0);g.globalAlpha=1}
}
function army(){
  if(!royalCells||SCENE.n===13)return;
  for(let i=0;i<4;i++){
    const movement=SCENE.n===11&&cine&&!still?((cine.t*.13+i*.13)%1)*.18:0;
    const x=(.16+i*.18+movement)*W,y=(.755+.015*(i%2))*H;
    g.globalAlpha=.92;cut(royalImg,royalCells[2],x,y,TALL*.63*breath(2.2,i),false);g.globalAlpha=1;
  }
}
function drawKla(dt){
  kla.moving=false;
  if(S.mode==="explore"&&S.goal){const goal=Math.max(.05,S.goal.walk-.1),gap=kla.x-S.x;
    if(Math.abs(goal-kla.x)>.008&&!(gap>.24&&goal>kla.x)){const m=Math.max(-.19*dt,Math.min(.19*dt,goal-kla.x));kla.x+=m;kla.dir=m>0?1:-1;kla.moving=true;kla.dist+=Math.abs(m)*W}
    else kla.dir=S.x<kla.x?-1:1}
  else if(S.mode==="talk"){const target=S.speaker==="K"?S.x:xOf(S.speaker);if(target!==undefined)kla.dir=target<kla.x?-1:1;}
  const x=kla.x*W,y=.918*H,h=TALL*1.01;shadow(x,y,54);
  if(kla.moving&&klaCells){const c=klaCells[Math.floor(kla.dist/58)%4];cut(walkImg,c,x,y,h*c[3]/klaCells[0][3],kla.dir<0)}
  else if(ready(npcs3))cut(npcs3,KLA,x,y,h*breath(4.1,2),kla.dir<0);
}
function hero(){
  const x=S.x*W,h=TALL*(S.moving?1:breath(3.6,0));shadow(x,FEET,S.moving?78:56);
  if(ready(cloth))cut(cloth,HERO[S.moving?Math.max(0,S.frame):0],x,FEET,h,S.dir<0);
}
function air(){
  if(still)return;g.fillStyle=SCENE.night?"rgba(255,206,110,.8)":"rgba(130,132,52,.75)";
  for(let i=0;i<9;i++){const p=(T*(SCENE.night?.04:.07)+i/9)%1,x=120+i*170+Math.sin(T*1.3+i)*30,y=SCENE.night?720-p*260:130+p*520;g.save();g.translate(x,y);g.rotate(T*1.4+i);g.globalAlpha=Math.sin(p*3.14);g.beginPath();g.ellipse(0,0,SCENE.night?3:6,SCENE.night?3:2.5,0,0,7);g.fill();g.restore()}
}
function tick(t){
  requestAnimationFrame(tick);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(document.hidden)return;T+=dt;
  let v=0;
  if(S.mode==="explore"){v=(held.right?1:0)-(held.left?1:0);
    if(!v&&S.target!==null){const d=S.target-S.x;if(Math.abs(d)<.005){S.target=null;const f=arrive;arrive=null;f&&f()}else v=Math.sign(d)}}
  S.moving=false;
  if(S.mode==="explore"&&v){const old=S.x;S.x=Math.max(.05,Math.min(.95,S.x+v*.17*dt));S.dir=v;S.moving=S.x!==old;S.dist+=Math.abs(S.x-old)*W;
    const f=Math.floor(S.dist/62)%4;if(S.moving&&f!==S.frame){S.frame=f;if(f===1||f===3)step()}}
  if(!S.moving){S.dist=0;S.frame=-1}
  gameTick(dt);clock();if(cine){cine.t+=dt;if(cine.t>=cine.seconds)cine.done()}

  g.clearRect(0,0,W,H);
  if(cine&&ready(cinemaImg)){
    const cw=cinemaImg.naturalWidth/2,ch=cinemaImg.naturalHeight/2,z=still?1:1+.075*cine.t/cine.seconds;
    const bx=(SCENE.tile%2)*cw,by=Math.floor(SCENE.tile/2)*ch;
    g.drawImage(cinemaImg,bx+cw*(1-1/z)/2,by+ch*(1-1/z)/2,cw/z,ch/z,0,0,W,H);
    ui();return;
  }
  if(ready(bg)){
    if(bgFallback)g.drawImage(bg,0,0,W,H);
    else {const cw=bg.naturalWidth/2,ch=bg.naturalHeight/2,zoom=cine&&!still?1+.045*cine.t/cine.seconds:1;
      const bx=(SCENE.tile%2)*cw,by=Math.floor(SCENE.tile/2)*ch;
      g.drawImage(bg,bx+cw*(1-1/zoom)/2,by+ch*(1-1/zoom)/2,cw/zoom,ch/zoom,0,0,W,H)}
  }
  if(!still&&(SCENE.n===12||SCENE.n===14)){for(let i=0;i<7;i++){const p=(T*.045+i/7)%1;const x=(.12+i*.12)*W+Math.sin(T*.25+i)*32,y=(.56-p*.32)*H;const gr=g.createRadialGradient(x,y,0,x,y,70+40*p);gr.addColorStop(0,"rgba(111,99,87,"+(.08*Math.sin(p*Math.PI))+")");gr.addColorStop(1,"rgba(111,99,87,0)");g.fillStyle=gr;g.fillRect(x-110,y-110,220,220)}}
  if(SCENE.night&&bgFallback){g.fillStyle="rgba(14,22,58,.55)";g.fillRect(0,0,W,H)}
  if(SCENE.night&&!still){const x=W*.50,y=H*.70,r=H*.18,light=g.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,"rgba(255,157,58,"+(.08+.025*Math.sin(T*7)+.01*Math.sin(T*19))+")");light.addColorStop(1,"rgba(255,157,58,0)");g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2)}
  if(!still&&SCENE.n===11){const x=W*.42,y=H*.65,r=H*.11,glow=g.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,"rgba(255,158,47,"+(.10+.04*Math.sin(T*8))+")");glow.addColorStop(1,"rgba(255,158,47,0)");g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2)}
  army();if(SCENE.n===13)villagers(dt);for(const w of Object.keys(SCENE.cast))if(visibleActor(w))actor(w);drawKla(dt);hero();air();ui();
}
let autoNext=0;
function goNext(){clearTimeout(autoNext);location.href=SCENE.next}
function ending(live){
  stop();D.hide();S.mode="end";$("end").hidden=false;$("next").hidden=true;ui();
  if(SCENE.next)autoNext=setTimeout(()=>{$("end").hidden=true;$("fade").style.opacity=1;autoNext=setTimeout(goNext,500)},1500);
}
$("next").onclick=goNext;
requestAnimationFrame(tick);
if(NAME){sound();setTimeout(()=>$("fade").style.opacity=0,100);P.done?ending(false):run()}