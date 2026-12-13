/* ============================================================
   effects/fx-engine.js — FX engine: synthesized gem/stone/metal sounds, gold particles, press/drag/scroll feedback, cursor halo, seal easter-egg, sound toggle, eased anchor scrolling. Exposes the global FX object. One file on purpose: its parts share private state.
   Depends on: none (must load before weather.js and anything that calls FX)
   ============================================================ */
/* ===== LUXURY LAYER: gem / stone / metal sounds · gold particles · extras ===== */
const FX=(()=>{
'use strict';
const AC=window.AudioContext||window.webkitAudioContext;
const fine=matchMedia('(pointer:fine)').matches,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,small=Math.min(innerWidth,innerHeight)<700;
const rnd=(a,b)=>a+Math.random()*(b-a);
let ac=null,bus=null,noise=null,born=0,on=true,live=0,revealAt=0,lastHover=0,docH=document.documentElement.scrollHeight;
try{on=localStorage.getItem('diyar_fx')!=='0'}catch(_){}

/* ---------- sound engine (all synthesized, no files) ---------- */
// Hijaz-flavoured scale on D: D Eb F# G A Bb C — every sound lands on a note of it
const SEMI=[0,1,4,5,7,8,10],ROOT=293.66;
const hz=i=>{const o=Math.floor(i/7),d=((i%7)+7)%7;return ROOT*Math.pow(2,(SEMI[d]+12*o)/12)};
function impulse(sec,decay){const sr=ac.sampleRate,len=sr*sec|0,b=ac.createBuffer(2,len,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay)}return b}
function init(){
 if(ac||!AC)return;
 try{ac=new AC({latencyHint:'interactive'})}catch(_){ac=null;return}
 born=performance.now();
 const master=ac.createGain();master.gain.value=.7;
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=22;comp.ratio.value=5;comp.attack.value=.002;comp.release.value=.18;
 bus=ac.createGain();
 const dry=ac.createGain();dry.gain.value=.85;
 const send=ac.createGain();send.gain.value=.38;
 const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;
 const verb=ac.createConvolver();verb.buffer=impulse(2.1,2.8);
 bus.connect(dry);dry.connect(master);bus.connect(send);send.connect(lp);lp.connect(verb);verb.connect(master);
 master.connect(comp);comp.connect(ac.destination);
 const len=ac.sampleRate;noise=ac.createBuffer(1,len,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
}
const UNLOCK=['pointerdown','pointerup','touchend','click','keydown'];
let unlockBound=false;
function bindUnlock(){if(unlockBound||!AC)return;unlockBound=true;UNLOCK.forEach(e=>addEventListener(e,unlock,{capture:true,passive:true}));}
function unbindUnlock(){if(!unlockBound)return;unlockBound=false;UNLOCK.forEach(e=>removeEventListener(e,unlock,true));}
function unlock(){if(!AC||!on)return;try{init();if(ac&&ac.state!=='running'&&ac.state!=='closed'&&ac.resume){const p=ac.resume();p&&p.then&&p.then(()=>{if(ac.state==='running')unbindUnlock()}).catch(()=>bindUnlock())}}catch(_){bindUnlock()}}
bindUnlock();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ac&&ac.state!=='running'&&ac.state!=='closed'&&ac.resume){ac.resume().then(()=>{if(ac.state==='running')unbindUnlock()}).catch(()=>bindUnlock())}});
// Pages restored from the back/forward cache may have a suspended AudioContext.
// Re-arm the gesture unlocker so the next real user interaction can resume it.
addEventListener('pageshow',()=>{if(!ac||ac.state!=='running')bindUnlock();if(!document.hidden&&ac&&ac.state==='suspended')ac.resume().catch(()=>bindUnlock())});
addEventListener('pagehide',()=>{if(ac&&ac.state!=='running')bindUnlock()});
// right after creation the context may still be "suspended" for a few ms: allow queuing then
const can=(pri=1)=>on&&ac&&ac.state!=='closed'&&(ac.state==='running'||performance.now()-born<700)&&live<(pri?48:20);
function out(node,pan){if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));node.connect(p);p.connect(bus)}else node.connect(bus)}
function tick(T,v,f,q,d){const s=ac.createBufferSource();s.buffer=noise;const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=Math.min(f,12000);b.Q.value=q||2.5;const e=ac.createGain();d=d||.018;e.gain.setValueAtTime(v,T);e.gain.exponentialRampToValueAtTime(.0001,T+d);s.connect(b);b.connect(e);out(e);s.start(T,Math.random()*.8,d+.02)}
// crystal / gemstone ping: inharmonic partials, slight beating, glassy transient
function gem(f,{v=.2,d=1,t=0,pan=0,pri=1}={}){
 if(!can(pri))return;const T=ac.currentTime+t+.004;f*=1+rnd(-.004,.004);
 const g=ac.createGain();out(g,pan);let end=T;
 [[1,1,1],[2.32,.42,.55],[4.25,.2,.32],[6.63,.09,.2]].forEach(([r,a,df],k)=>{const fr=f*r;if(fr>12500)return;
  const dd=d*df,L=v*a,o=ac.createOscillator(),e=ac.createGain();o.type='sine';o.frequency.value=fr;
  e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(L,T+.003);e.gain.exponentialRampToValueAtTime(.0001,T+dd);o.connect(e);e.connect(g);o.start(T);o.stop(T+dd+.03);end=Math.max(end,T+dd);
  if(k===0){const o2=ac.createOscillator(),e2=ac.createGain();o2.type='sine';o2.frequency.value=fr*1.0035;e2.gain.setValueAtTime(0,T);e2.gain.linearRampToValueAtTime(L*.5,T+.003);e2.gain.exponentialRampToValueAtTime(.0001,T+dd*1.15);o2.connect(e2);e2.connect(g);o2.start(T);o2.stop(T+dd*1.15+.03)}});
 tick(T,v*.5,f*3,2.5,.016);live++;setTimeout(()=>live--,(end-T+.2)*1000)}
// stone: a dry knock (filtered noise) on top of a short pitch-dropping thump
function stone(v=.3,f=1100,d=.07,t=0){
 if(!can())return;const T=ac.currentTime+t+.004;tick(T,v*1.6,f,3.2,d);
 const o=ac.createOscillator(),e=ac.createGain();o.type='sine';o.frequency.setValueAtTime(rnd(170,210),T);o.frequency.exponentialRampToValueAtTime(58,T+.1);
 e.gain.setValueAtTime(v,T);e.gain.exponentialRampToValueAtTime(.0001,T+.16);o.connect(e);out(e);o.start(T);o.stop(T+.2);live++;setTimeout(()=>live--,350)}
// metal: free-bar partials (1, 2.756, 5.404, 8.933) = a small struck bell / coin
function metal(f,{v=.08,d=.35,t=0}={}){
 if(!can())return;const T=ac.currentTime+t+.004,g=ac.createGain();out(g);
 [[1,1],[2.756,.6],[5.404,.34],[8.933,.18]].forEach(([r,a],k)=>{const fr=f*r;if(fr>13000)return;const dd=d/(1+k*.9),o=ac.createOscillator(),e=ac.createGain();o.type=k?'sine':'triangle';o.frequency.value=fr;
  e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(v*a,T+.0015);e.gain.exponentialRampToValueAtTime(.0001,T+dd);o.connect(e);e.connect(g);o.start(T);o.stop(T+dd+.02)});
 tick(T,v*.7,f*2.4,4,.012);live++;setTimeout(()=>live--,(d+.2)*1000)}
// shimmer: a quick upward sparkle of filtered air
function shimmer(v=.05,d=.5,t=0){
 if(!can())return;const T=ac.currentTime+t+.004,s=ac.createBufferSource();s.buffer=noise;s.loop=true;
 const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=6;f.frequency.setValueAtTime(3000,T);f.frequency.exponentialRampToValueAtTime(9000,T+d);
 const e=ac.createGain();e.gain.setValueAtTime(.0001,T);e.gain.linearRampToValueAtTime(v,T+d*.3);e.gain.exponentialRampToValueAtTime(.0001,T+d);s.connect(f);f.connect(e);out(e);s.start(T);s.stop(T+d+.05)}
const idx=el=>{const p=el&&el.parentElement;return p?Array.prototype.indexOf.call(p.children,el):0};
const buzz=p=>{if(on&&!fine&&navigator.vibrate)try{navigator.vibrate(p)}catch(_){}};
const S={
 btn(el){stone(.16,2600,.03);metal(rnd(1500,1700),{v:.07,d:.28});gem(hz(14+(idx(el)%5)*2),{v:.13,d:.9,t:.01})},
 card(el){stone(.26,820,.08);gem(hz(7+idx(el)*2),{v:.17,d:1.2,t:.015});metal(1200,{v:.04,d:.3,t:.01})},
 tap(){gem(hz(14+Math.floor(Math.random()*7)),{v:.05,d:.5,pri:0})},
 hover(el){const n=performance.now();if(n-lastHover<80)return;lastHover=n;gem(hz(14+(idx(el)%7)),{v:.04,d:.35,pri:0})},
 open(){stone(.24,700,.1);[7,9,11,14].forEach((n,k)=>gem(hz(n),{v:.17-k*.02,d:1.5,t:.04+k*.065}));shimmer(.035,.6,.05)},
 close(){stone(.2,900,.06);gem(hz(14),{v:.12,d:.8});gem(hz(10),{v:.1,d:1,t:.07})},
 pick(){stone(.36,650,.09);metal(980,{v:.06,d:.4});gem(hz(8),{v:.12,d:.9,t:.02})},
 swap(i){stone(.14,2000,.035);gem(hz(14+(i%7)),{v:.09,d:.55})},
 drop(){stone(.42,560,.12);gem(hz(7),{v:.16,d:1.4,t:.03});gem(hz(11),{v:.12,d:1.4,t:.06})},
 undo(){[14,11,9,7].forEach((n,k)=>gem(hz(n),{v:.1,d:.7,t:k*.055}))},
 toast(){gem(hz(18),{v:.08,d:.8});gem(hz(21),{v:.06,d:.9,t:.07})},
 section(k){gem(hz(7+k*2),{v:.1,d:1.1});gem(hz(11+k*2),{v:.07,d:1.1,t:.08})},
 reveal(el,delay){if(!can(0))return;const t=ac.currentTime+delay;if(t<revealAt)return;revealAt=t+.09;gem(hz(14+idx(el)%7),{v:.035,d:.6,t:delay,pri:0})},
 scroll(y,v){const p=Math.min(1,y/Math.max(1,docH-innerHeight));gem(hz(14+Math.round(p*10)+(Math.random()<.35?2:0)),{v:Math.min(.07,.025+v/2600),d:.55,pri:0,pan:rnd(-.4,.4)})},
 trail(y){gem(hz(21-Math.round(y/Math.max(1,innerHeight)*8)),{v:.035,d:.4,pri:0})},
 chord(){[0,2,4,7,9,11,14,16].forEach((n,k)=>gem(hz(7+n),{v:.15-k*.008,d:1.8,t:k*.07}));stone(.3,600,.1);shimmer(.05,1.2,.2)},
 on(){gem(hz(14),{v:.14,d:.8});gem(hz(18),{v:.12,d:1,t:.08});gem(hz(21),{v:.1,d:1.2,t:.16})}
};

/* ---------- gold particles ---------- */
const cv=document.getElementById('fx')||(()=>{const el=document.createElement('canvas');el.id='fx';el.setAttribute('aria-hidden','true');document.body.prepend(el);return el})();let c2=null;try{c2=cv.getContext('2d')}catch(_){}
let W=innerWidth,H=innerHeight,dpr=1;
function size(){dpr=Math.min(devicePixelRatio||1,small?1.5:2);W=innerWidth;H=innerHeight;if(c2){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}}
size();addEventListener('resize',size);
const sprite=(w,draw)=>{const c=document.createElement('canvas');c.width=c.height=w;draw(c.getContext('2d'),w);return c};
const mkGlow=stops=>sprite(64,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);stops.forEach(s=>r.addColorStop(s[0],s[1]));g.fillStyle=r;g.fillRect(0,0,w,w)});
const glowA=mkGlow([[0,'rgba(255,244,205,1)'],[.2,'rgba(246,214,128,.85)'],[.5,'rgba(216,182,106,.22)'],[1,'rgba(216,182,106,0)']]);
const glowB=mkGlow([[0,'rgba(255,255,244,1)'],[.18,'rgba(255,233,172,.8)'],[.5,'rgba(236,204,130,.2)'],[1,'rgba(236,204,130,0)']]);
const starSp=sprite(96,(g,w)=>{const h=w/2,gr=g.createRadialGradient(h,h,0,h,h,h);gr.addColorStop(0,'#fffbe8');gr.addColorStop(.5,'#f2dfaa');gr.addColorStop(1,'#c99a43');
 g.fillStyle=gr;g.beginPath();g.moveTo(h,2);g.quadraticCurveTo(h,h,w-2,h);g.quadraticCurveTo(h,h,h,w-2);g.quadraticCurveTo(h,h,2,h);g.quadraticCurveTo(h,h,h,2);g.fill();
 const r=g.createRadialGradient(h,h,0,h,h,h*.38);r.addColorStop(0,'rgba(255,250,225,1)');r.addColorStop(1,'rgba(255,230,160,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
const gemSp=sprite(64,(g,w)=>{const h=w/2,gr=g.createLinearGradient(0,0,w,w);gr.addColorStop(0,'#fff6d6');gr.addColorStop(.5,'#d8b66a');gr.addColorStop(1,'#8a6a2c');
 g.fillStyle=gr;g.beginPath();g.moveTo(h,2);g.lineTo(w-14,h);g.lineTo(h,w-2);g.lineTo(14,h);g.closePath();g.fill();g.strokeStyle='rgba(255,246,215,.9)';g.lineWidth=2;g.stroke()});
const MAX=RM?60:small?170:300,parts=[];let running=false,lastT=0;
const mk=(x,y,o)=>Object.assign({x,y,vx:0,vy:0,g:0,dr:.96,age:0,life:.8,s:8,k:0,rot:0,vr:0,tw:rnd(10,22),ph:rnd(0,6.28),img:glowA},o);
function spawn(p){if(!c2)return;if(parts.length>=MAX)parts.shift();parts.push(p);if(!running){running=true;lastT=performance.now();requestAnimationFrame(frame)}}
function frame(now){
 const dt=Math.max(0,Math.min((now-lastT)/1000,.04));lastT=now;
 c2.setTransform(1,0,0,1,0,0);c2.clearRect(0,0,cv.width,cv.height);c2.globalCompositeOperation='lighter';
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.age+=dt;if(p.age>=p.life){parts.splice(i,1);continue}
  const u=p.age/p.life;
  if(p.k===2){const r=Math.max(.1,p.r0+(p.r1-p.r0)*(1-Math.pow(1-u,3)));c2.setTransform(dpr,0,0,dpr,0,0);c2.globalAlpha=(1-u)*(1-u)*.55;c2.lineWidth=1.4*(1-u)+.4;c2.strokeStyle='#f2dfaa';c2.beginPath();c2.arc(p.x,p.y,r,0,6.2832);c2.stroke();continue}
  const f=Math.pow(p.dr,dt*60);p.vx*=f;p.vy=p.vy*f+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
  const a=Math.pow(1-u,1.4)*(.72+.28*Math.sin(p.age*p.tw+p.ph)),s=p.s*(1-u*(p.k===0?.5:.35)),co=Math.cos(p.rot)*s*dpr,si=Math.sin(p.rot)*s*dpr;
  c2.setTransform(co,si,-si,co,p.x*dpr,p.y*dpr);c2.globalAlpha=a>0?a:0;c2.drawImage(p.img,-.5,-.5,1,1)}
 c2.globalAlpha=1;c2.globalCompositeOperation='source-over';
 if(parts.length)requestAnimationFrame(frame);else{running=false;c2.setTransform(1,0,0,1,0,0);c2.clearRect(0,0,cv.width,cv.height)}}
function burst(x,y,n,pw){n=n||14;pw=pw||1;if(RM)n=Math.min(n,5);
 for(let i=0;i<n;i++){const a=rnd(0,6.2832),sp=rnd(60,240)*pw,r=Math.random();let k=0,img=Math.random()<.5?glowA:glowB,s=rnd(5,12);if(r>.62){k=1;img=starSp;s=rnd(10,22)}if(r>.88){k=3;img=gemSp;s=rnd(7,12)}
  spawn(mk(x,y,{vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40*pw,g:230,dr:.965,life:rnd(.6,1.3),s,k,img,rot:rnd(0,6.28),vr:rnd(-5,5)}))}}
function trail(x,y,vx,vy){const r=Math.random();spawn(mk(x+rnd(-4,4),y+rnd(-4,4),{vx:rnd(-22,22)-(vx||0)*.1,vy:rnd(-22,22)-(vy||0)*.1-10,g:35,dr:.95,life:rnd(.5,.95),s:r>.78?rnd(9,15):rnd(4,10),k:r>.78?1:0,img:r>.78?starSp:(r>.4?glowA:glowB),rot:rnd(0,6.28),vr:rnd(-3,3)}))}
function ring(x,y,r1){if(RM)return;spawn({k:2,x,y,r0:6,r1:r1||70,age:0,life:.7})}
function fountain(x,y,ms){if(RM){burst(x,y,6);return}const n=Math.round((ms||800)/28);let i=0;
 (function tk(){if(i++>=n)return;const a=-Math.PI/2+rnd(-.5,.5),sp=rnd(220,460),r=Math.random();spawn(mk(x+rnd(-8,8),y,{vx:Math.cos(a)*sp*.55,vy:Math.sin(a)*sp,g:520,dr:.985,life:rnd(.9,1.6),s:r>.7?rnd(10,18):rnd(5,12),k:r>.7?1:0,img:r>.7?starSp:glowA,rot:rnd(0,6.28),vr:rnd(-4,4)}));setTimeout(tk,28)})()}

/* ---------- input: press, drag, slide, scroll ---------- */
const IX='.btn,.audio-control,.menu,.fx-control,.close,.toast button,.nav a,.brand';
const kind=t=>!t||!t.closest?'bg':t.closest('.seal')?'seal':t.closest('.service')?'card':t.closest(IX)?'btn':'bg';
const pos={x:W/2,y:H/2,seen:0,down:false,lx:0,ly:0,sd:0};
let moveHalo=()=>{},hotHalo=()=>{};
addEventListener('pointerdown',e=>{
 if(e.button>0)return;const x=e.clientX,y=e.clientY;pos.x=x;pos.y=y;pos.seen=performance.now();pos.down=true;pos.lx=x;pos.ly=y;pos.sd=0;
 const k=kind(e.target),touch=e.pointerType==='touch';
 burst(x,y,k==='bg'?(touch?6:9):16,k==='bg'?.7:1);ring(x,y,k==='bg'?44:72);
 if(k==='btn'){S.btn(e.target.closest(IX));buzz(8)}else if(k==='card'){S.card(e.target.closest('.service'));buzz(8)}else if(k==='bg'&&!touch)S.tap();
 hotHalo(2)},{capture:true,passive:true});
function slide(x,y){if(RM)return;const dx=x-pos.lx,dy=y-pos.ly,d=Math.hypot(dx,dy);if(d<13)return;const n=Math.min(3,Math.floor(d/13));
 for(let i=1;i<=n;i++){const f=i/n;trail(pos.lx+dx*f,pos.ly+dy*f,dx*30,dy*30)}pos.lx=x;pos.ly=y;pos.sd+=d;if(pos.sd>120){pos.sd=0;S.trail(y)}}
addEventListener('pointermove',e=>{pos.x=e.clientX;pos.y=e.clientY;pos.seen=performance.now();moveHalo(e);
 if(e.pointerType==='mouse'&&!e.buttons)pos.down=false;if(pos.down)slide(e.clientX,e.clientY)},{passive:true});
addEventListener('touchmove',e=>{const t=e.touches[0];if(!t)return;pos.x=t.clientX;pos.y=t.clientY;pos.seen=performance.now();slide(t.clientX,t.clientY)},{passive:true});
const up=()=>{pos.down=false;hotHalo(0)};addEventListener('pointerup',up,{passive:true});addEventListener('pointercancel',up,{passive:true});
if(fine){addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const t=e.target.closest&&e.target.closest(IX+',.service');if(!t||t.contains(e.relatedTarget))return;
 S.hover(t);if(!RM){const r=t.getBoundingClientRect();for(let i=0;i<3;i++)trail(rnd(r.left,r.right),i%2?r.top:r.bottom,0,0)}},{passive:true})}
/* scroll: gold dust follows the movement, a soft note climbs with depth, thin progress line */
const prog=document.querySelector('.progress i');let ly=scrollY,acc=0,tk=false,lastSp=0;
const updDocH=()=>{docH=document.documentElement.scrollHeight};addEventListener('load',updDocH);addEventListener('resize',updDocH);if(window.ResizeObserver)new ResizeObserver(updDocH).observe(document.body);
addEventListener('scroll',()=>{if(tk)return;tk=true;requestAnimationFrame(()=>{tk=false;const y=scrollY,dy=y-ly;ly=y;
 if(prog)prog.style.transform='scaleX('+Math.min(1,Math.max(0,y/Math.max(1,docH-innerHeight)))+')';
 const v=Math.abs(dy);if(v<2)return;const now=performance.now();
 if(!RM&&v<48&&now-lastSp>85){lastSp=now;const near=now-pos.seen<2500,n=Math.min(2,1+(v/36|0)),cx=near?pos.x:rnd(W*.2,W*.8),cy=near?pos.y:rnd(H*.3,H*.7);
  for(let i=0;i<n;i++)spawn(mk(cx+rnd(-120,120),cy+rnd(-90,90),{vx:rnd(-12,12),vy:-Math.sign(dy)*rnd(40,110)-dy*3,g:0,dr:.97,life:rnd(.6,1.1),s:rnd(4,9),k:Math.random()>.8?1:0,img:Math.random()>.8?starSp:glowA,rot:rnd(0,6.28),vr:rnd(-2,2)}))}
 acc+=v;if(acc>170){acc=0;S.scroll(y,v)}})},{passive:true});

/* ---------- extras ---------- */
// 1) cursor halo (mouse only)
if(fine&&!RM){const h=document.createElement('div');h.className='halo';h.innerHTML='<i></i><b></b>';document.body.appendChild(h);
 let hx=pos.x,hy=pos.y,tx=hx,ty=hy,run=false,hot=0;
 const step=()=>{hx+=(tx-hx)*.16;hy+=(ty-hy)*.16;h.style.transform='translate3d('+hx+'px,'+hy+'px,0)';if(Math.abs(tx-hx)+Math.abs(ty-hy)>.3)requestAnimationFrame(step);else run=false};
 moveHalo=e=>{tx=e.clientX;ty=e.clientY;h.classList.add('on');const t=e.target.closest&&e.target.closest(IX+',.service,.seal');if(!!t!==!!hot){hot=t?1:0;h.classList.toggle('hot',!!t)}if(!run){run=true;requestAnimationFrame(step)}};
 hotHalo=s=>h.classList.toggle('down',s===2);document.documentElement.addEventListener('mouseleave',()=>h.classList.remove('on'))}
// 2) seal easter egg: orbiting light, click = chord + gold fountain
const seal=document.querySelector('.seal');
if(seal){const r=document.createElement('i');r.className='seal-ring';seal.appendChild(r);
 seal.addEventListener('click',()=>{const b=seal.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;S.chord();fountain(x,y+b.height*.18,900);ring(x,y,b.width*.62);setTimeout(()=>ring(x,y,b.width*.8),160);buzz([12,40,12])})}
// 3) sound on/off
const tg=document.getElementById('fxToggle');
const paint=()=>{if(!tg)return;tg.classList.toggle('off',!on);tg.setAttribute('aria-pressed',String(on))};
if(tg)tg.addEventListener('click',()=>{on=!on;try{localStorage.setItem('diyar_fx',on?'1':'0')}catch(_){}paint();if(on){unlock();setTimeout(S.on,40)}});paint();
// 4) eased anchor scrolling (stops the moment you touch the page)
const root=document.documentElement,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;let anim=0;
function goTo(y){cancelAnimationFrame(anim);const y0=scrollY,dy=y-y0;if(RM||Math.abs(dy)<2){scrollTo(0,y);return}
 const dur=Math.min(900,Math.max(420,Math.abs(dy)*.32)),t0=performance.now(),evs=['wheel','touchstart','keydown'];root.style.scrollBehavior='auto';
 const stop=()=>{cancelAnimationFrame(anim);root.style.scrollBehavior='';evs.forEach(e=>removeEventListener(e,stop))};
 evs.forEach(e=>addEventListener(e,stop,{passive:true}));
 const step=n=>{const p=Math.min(1,(n-t0)/dur);scrollTo(0,y0+dy*ease(p));if(p<1)anim=requestAnimationFrame(step);else stop()};anim=requestAnimationFrame(step)}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;const h=a.getAttribute('href');if(h.length<2)return;const el=document.querySelector(h);if(!el)return;
 e.preventDefault();const pad=parseFloat(getComputedStyle(root).scrollPaddingTop)||0;goTo(h==='#home'?0:Math.max(0,el.getBoundingClientRect().top+scrollY-pad));try{history.replaceState(null,'',h)}catch(_){}});

/* ---------- hooks used by the page script ---------- */
const center=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r]};
return{
 glow:glowA,
 open(src){S.open();buzz(10);if(src&&src.getBoundingClientRect){const[x,y,r]=center(src);ring(x,y,Math.max(r.width,r.height)*.6)}else burst(pos.x,pos.y,10,.8)},
 close(){S.close()},
 pick(el){S.pick();buzz(14);const[x,y]=center(el);burst(x,y,10,.8);ring(x,y,90)},
 swap(i){S.swap(i)},
 drop(el){S.drop();buzz(10);const[x,y,r]=center(el);burst(x,y,18,1);ring(x,y,Math.max(r.width,r.height)*.55)},
 undo(){S.undo()},toast(){S.toast()},
 section(k){S.section(k)},
 reveal(el,delay){S.reveal(el,delay||0);if(RM)return;setTimeout(()=>{const r=el.getBoundingClientRect();if(r.bottom<0||r.top>H)return;const n=el.classList.contains('service')?5:2;for(let i=0;i<n;i++)trail(rnd(r.left,r.right),rnd(r.top,r.top+Math.min(r.height,60)),0,0)},(delay||0)*1000+250)}
}})();
