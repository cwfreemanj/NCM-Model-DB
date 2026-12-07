const cfg=globalThis.VOX_CONFIG||{};
const pending=new Map();let connected=false;
const allowed=new Set(cfg.parentOrigins||[]);
// Configure every permitted Wix parent origin explicitly in config.js.
// The iframe only accepts the actual parent. No keys or member identities are exposed here.
addEventListener('message',e=>{if(e.source!==parent||e.source===window||!allowed.has(e.origin))return;const m=e.data;if(!m||m.channel!=='gfp-vox-v1')return;if(m.type==='ready'){connected=true;window.dispatchEvent(new CustomEvent('vox-connection',{detail:m}));return}if(m.type==='result'&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);m.ok?p.resolve(m.data):p.reject(Error(m.error||'The request failed.'))}});
export function hasBridge(){return connected}
export function request(action,payload={}){if(parent===window||!connected)return Promise.reject(Error('Open this widget on the connected Wix page and sign in to use Vox or publish. Local editing and downloads work here.'));const id=crypto.randomUUID();return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(Error('This request timed out. Your current model has been kept.'))},110000);pending.set(id,{resolve,reject,timer});for(const origin of allowed)parent.postMessage({channel:'gfp-vox-v1',type:'request',id,action,payload},origin)})}
export function hello(){if(parent!==window)for(const origin of allowed)parent.postMessage({channel:'gfp-vox-v1',type:'hello'},origin)}
export function apiURL(path){return (cfg.apiBase||'').replace(/\/$/,'')+'/'+path.replace(/^\//,'')}
