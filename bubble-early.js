/* Dialogue presentation shared by scenes 0–2. Game state stays in each scene. */
(() => {
 const box=document.getElementById('box'), out=document.getElementById('text'), cv=document.getElementById('cv');
 if(!box||!out||!cv)return;
 const sheet=document.createElement('style');
 sheet.textContent=`
 #again,#home,#re{display:none!important}
 #box:not(.cine){position:fixed!important;left:0;top:0;right:auto!important;bottom:auto!important;transform:none!important;width:min(390px,88vw);max-height:min(60dvh,420px)!important;box-sizing:border-box;z-index:8;background:#171916f5!important;border:1px solid #c9a45a!important;border-radius:13px;padding:12px 15px!important;color:#fff8e7;font-size:clamp(15px,2.1vw,19px);line-height:1.5;box-shadow:0 6px 20px #0006;overflow:auto!important}
 #box:not(.cine) #who{font-weight:700;color:#efc882;margin-bottom:3px}
 #box:not(.cine) #text{min-height:1.5em}
 #box.typing #choices{display:none!important}
 #box.cine{position:fixed!important;z-index:8;box-sizing:border-box}
 `;
 document.head.append(sheet);document.body.append(box);
 let chars=[],i=0,timer=null,ac=null,busy=false,original='',lastSound=0;
 function unlock(){try{const C=window.AudioContext||window.webkitAudioContext;if(C){ac??=new C; if(ac.state==='suspended')ac.resume().catch(()=>{})}}catch{}}
 document.addEventListener('pointerdown',unlock,{passive:true});document.addEventListener('keydown',unlock,{passive:true});
 function sound(){try{let v={};try{v=JSON.parse(localStorage.getItem('thonburi_audio')||'{}')||{}}catch{} if(v.mute||!ac||ac.state!=='running'||performance.now()-lastSound<65)return;lastSound=performance.now();const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(410+Math.random()*150,t);o.frequency.exponentialRampToValueAtTime(280,t+.025);a.gain.setValueAtTime(.012*(typeof v.sfx==='number'?v.sfx/100:1),t);a.gain.exponentialRampToValueAtTime(.0001,t+.035);o.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+.04)}catch{}}
 function finish(){if(!busy)return false;clearInterval(timer);busy=false;out.textContent=original;box.classList.remove('typing');return true}
 function start(s){clearInterval(timer);original=String(s);chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('th',{granularity:'grapheme'}).segment(original)].map(x=>x.segment):Array.from(original);i=0;out.textContent='';busy=true;box.classList.add('typing');timer=setInterval(()=>{if(box.hidden){clearInterval(timer);busy=false;box.classList.remove('typing');return}if(i>=chars.length){finish();return}let ch=chars[i++];out.textContent+=ch;if(ch.trim())sound();if(i>=chars.length)finish()},30)}
 function pos(x,y){if(box.hidden||box.classList.contains('cine'))return;const r=cv.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;const px=r.left+x/cv.width*r.width,py=r.top+y/cv.height*r.height;box.style.left=Math.max(8,Math.min(innerWidth-w-8,px-w/2))+'px';const book=document.getElementById("book");const by=book&&!book.hidden?book.getBoundingClientRect().bottom+8:null;box.style.top=Math.max(8,Math.min(innerHeight-h-8,by??(py-h-12)))+'px'}
 function skip(e){if(!busy||box.hidden)return;const t=e.target;if(e.type==='keydown'&&!['Enter',' ','e','E'].includes(e.key))return;if(e.type==='click'&&!box.contains(t))return;if(e.type==='pointerdown'&&t!==cv)return;e.preventDefault();e.stopImmediatePropagation();finish()}
 document.addEventListener('click',skip,true);document.addEventListener('pointerdown',skip,true);document.addEventListener('keydown',skip,true);
 window.ThonburiBubble={start,pos,finish};
})();
