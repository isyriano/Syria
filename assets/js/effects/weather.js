/* ============================================================
   effects/weather.js — Rain + floating gold dust on the background canvas.
   Depends on: effects/fx-engine.js (uses FX.glow)
   ============================================================ */
const canvas=document.getElementById('weather'),ctx=canvas.getContext('2d');let drops=[],dust=[],W,H;
const RM0=matchMedia('(prefers-reduced-motion:reduce)').matches,BA=[.1,.19,.28];
function resize(){W=canvas.width=innerWidth;H=canvas.height=innerHeight;drops=Array.from({length:Math.min(150,Math.floor(W/7))},()=>{const o=.08+Math.random()*.22;return{x:Math.random()*W,y:Math.random()*H,l:8+Math.random()*18,s:3+Math.random()*5,o,b:o<.17?0:o<.26?1:2}});
dust=RM0?[]:Array.from({length:Math.min(34,Math.floor(W/30))},()=>({x:Math.random()*W,y:Math.random()*H,r:.5+Math.random()*1.6,vy:.08+Math.random()*.28,ph:Math.random()*6.28,sp:.6+Math.random()*1.2,a:.3+Math.random()*.5}))}
let rainOn=true,rainLast=performance.now(),rainFrame=0;
function rain(t){if(document.hidden){rainOn=false;return}t=t||performance.now();if(t-rainFrame<33){requestAnimationFrame(rain);return}rainFrame=t;const k=Math.max(0,Math.min((t-rainLast)/16.667,3));rainLast=t;
ctx.clearRect(0,0,W,H);ctx.strokeStyle='rgba(190,205,202,.45)';ctx.lineWidth=.7;
for(let b=0;b<3;b++){ctx.globalAlpha=BA[b];ctx.beginPath();for(const d of drops){if(d.b!==b)continue;ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-2,d.y+d.l)}ctx.stroke()}
for(const d of drops){d.y+=d.s*k;d.x-=.8*k;if(d.y>H){d.y=-d.l;d.x=Math.random()*W}}
ctx.globalCompositeOperation='lighter';
for(const m of dust){m.y-=m.vy*k;m.x+=Math.sin(t/1400*m.sp+m.ph)*.18*k;if(m.y<-10){m.y=H+10;m.x=Math.random()*W}ctx.globalAlpha=m.a*(.55+.45*Math.sin(t/700*m.sp+m.ph));const z=m.r*7;ctx.drawImage(FX.glow,m.x-z,m.y-z,z*2,z*2)}
ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;requestAnimationFrame(rain)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!rainOn){rainOn=true;rainLast=performance.now();requestAnimationFrame(rain)}});
addEventListener('resize',resize);resize();rain();
