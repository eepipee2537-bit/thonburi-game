/* THONBURI: กล่องคำพูดเหนือหัวผู้พูด + พิมพ์ทีละอักษรไทย + เสียงพิมพ์เบา ๆ
   ใช้: const D=ThonburiDialogue({ac, vol:()=>({sfx,mute}), toScreen:(wx,wy)=>[px,py]})
   D.say(who,text,anchor) / D.choose(who,list,anchor) ; anchor = ()=>[worldX,headY] หรือ null (กล่องกลางบน) */
window.ThonburiDialogue=function(o){
  const css=document.createElement("style");
  css.textContent=`.tdb{position:fixed;z-index:4;left:0;top:0;width:max-content;max-width:min(430px,78vw);max-height:calc(100dvh - 16px);overflow:auto;background:#0d0906ee;color:#f6eedd;border:1px solid #c9a45a;border-radius:12px;padding:8px 14px;font-size:clamp(13px,1.45vw,19px);line-height:1.55;pointer-events:auto;cursor:pointer}
.tdb b{display:block;color:#f0c96a}.tdb i{font-style:normal;visibility:hidden}.tdb .c{display:flex;flex-direction:column;gap:5px;margin-top:5px}.tdb .c button{text-align:left;min-height:38px;font:inherit}`;
  document.head.append(css);
  const box=document.createElement("div"),name=document.createElement("b"),shown=document.createElement("span"),rest=document.createElement("i"),list=document.createElement("div");
  box.className="tdb";box.hidden=true;box.setAttribute("role","dialog");box.setAttribute("aria-live","polite");list.className="c";box.append(name,shown,rest,list);document.body.append(box);
  const seg=window.Intl&&Intl.Segmenter?new Intl.Segmenter("th",{granularity:"grapheme"}):null;
  const clusters=t=>seg?[...seg.segment(t)].map(s=>s.segment):t.match(/[\s\S][\u0E31\u0E33-\u0E3A\u0E47-\u0E4E\u0300-\u036f]*/g)||[];
  let parts=[],n=0,timer=0,done=null,pick=null,anchor=null,at=0,lastClick=0,noise=null;
  function tick(){ /* คลิกสั้นสังเคราะห์เอง รวบทุก 3 อักษร */
    const v=o.vol(),ac=o.ac,now=performance.now();
    if(!ac||ac.state!=="running"||v.mute||!v.sfx||now-lastClick<75)return;lastClick=now;
    if(!noise){noise=ac.createBuffer(1,Math.round(ac.sampleRate*.012),ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)}
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type="bandpass";f.frequency.value=2100;g.gain.value=.09*v.sfx/100;s.connect(f);f.connect(g);g.connect(ac.destination);s.start();
  }
  function paint(){shown.textContent=parts.slice(0,n).join("");rest.textContent=parts.slice(n).join("")}
  function place(){
    if(box.hidden)return;
    const w=box.offsetWidth,h=box.offsetHeight,vw=innerWidth,vh=innerHeight;let x=(vw-w)/2,y=Math.max(8,vh*.07);
    if(anchor){const[wx,wy]=anchor(),[px,py]=o.toScreen(wx,wy);x=px-w/2;y=py-h-10}
    box.style.left=Math.max(8,Math.min(vw-w-8,x))+"px";box.style.top=Math.max(8,Math.min(vh-h-8,y))+"px";
  }
  function complete(){
    clearInterval(timer);timer=0;n=parts.length;paint();
    if(pick&&!list.children.length){pick.items.forEach((t,i)=>{const b=document.createElement("button");b.type="button";b.textContent=t;
        b.onclick=e=>{e.stopPropagation();if(performance.now()-at<300)return;const p=pick;pick=null;api.hide();p.ok(i)};list.append(b)});
      at=performance.now();place();list.firstChild.focus({preventScroll:true})}
  }
  function open(who,text,a){
    clearInterval(timer);list.textContent="";anchor=a;name.textContent=who;parts=clusters(text);n=0;paint();box.hidden=false;box.scrollTop=0;at=performance.now();place();
    timer=setInterval(()=>{n++;if(n%3===1)tick();paint();if(n>=parts.length)complete()},30);
  }
  const api={
    get active(){return !box.hidden},
    say(who,text,a){return new Promise(ok=>{done=ok;pick=null;open(who,text,a)})},
    choose(who,items,a){return new Promise(ok=>{done=null;pick={items,ok};open(who,"จะพูดอย่างไรดี",a)})},
    advance(){ /* ครั้งแรกเผยข้อความทั้งหมด ครั้งต่อไปจึงข้าม */
      if(box.hidden||performance.now()-at<150)return;
      if(timer){complete();at=performance.now();return}
      if(done){const ok=done;done=null;api.hide();ok()}
    },
    hide(){clearInterval(timer);timer=0;box.hidden=true},
    place
  };
  box.addEventListener("click",()=>api.advance());
  addEventListener("keydown",e=>{
    if(box.hidden||!(e.key==="Enter"||e.code==="Space"))return;
    if(!timer&&e.target.closest&&e.target.closest(".c button"))return;
    e.preventDefault();e.stopPropagation();if(!e.repeat)api.advance();
  },true);
  addEventListener("resize",place);
  return api;
};
 