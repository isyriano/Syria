/* Updates the signed-in member's last activity through a restricted RPC. */
(()=>{"use strict";
const SUPABASE_URL="https://rhpgcwwinldxgqbwwvhd.supabase.co",KEY="sb_publishable_xY2bIW87F-nme9MJ7qR2fw_Q_chu122";
if(!window.supabase)return;
const db=window.supabase.createClient(SUPABASE_URL,KEY);let active=false,lastTouch=0;
async function touch(force=false){if(!active||document.visibilityState==="hidden")return;const now=Date.now();if(!force&&now-lastTouch<90000)return;lastTouch=now;try{await db.rpc("touch_last_seen");}catch(_){}}
db.auth.getSession().then(({data})=>{active=!!data?.session;if(active)touch(true);});
db.auth.onAuthStateChange((_event,session)=>{active=!!session;if(active)setTimeout(()=>touch(true),0);});
setInterval(()=>touch(),120000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")touch(true);});
window.addEventListener("focus",()=>touch(true));
})();
