const cfg=globalThis.VOX_CONFIG||{};
const CHANNEL='gfp-vox-v1',VERSION='1.0.1-bridge',RETRY_MS=1000,MAX_ATTEMPTS=30;
const allowed=new Set(cfg.parentOrigins||[]),pending=new Map(),waiters=new Set(),reported=new Set();
let connected=false,connectedOrigin=null,retryTimer=null,loadPending=false,attempts=0,stage='idle';
const embedded=parent!==window;
function report(message,detail){console.info('[Vox widget] '+message,detail||'')}
function warnOnce(key,message,detail){if(reported.has(key))return;reported.add(key);console.warn('[Vox widget] '+message,detail||'')}
export function bridgeStatus(){
 let referrerOrigin=null;try{referrerOrigin=new URL(document.referrer).origin}catch{}
 return {version:VERSION,embedded,stage,connected,attempts,documentState:document.readyState,referrerOrigin,allowedOrigins:[...allowed],connectedOrigin};
}
function connectionError(){
 if(!embedded)return Error('Vox is open directly on Railway. Open the embedded widget on the connected Wix page to use Vox or publish. Local editing and downloads still work.');
 if(!allowed.size)return Error('Vox has no permitted Wix origins in public/config.js. Local editing and downloads still work.');
 return Error('The widget has not received the Wix page connection reply. This is a page-to-widget connection issue, before sign-in, secrets or OpenAI are checked. Open the browser Console and filter for “Vox” to see the connection stage. Your model is safe.');
}
function stopRetry(){if(retryTimer!==null){clearTimeout(retryTimer);retryTimer=null}}
function sendHello(){
 if(connected||!embedded)return;
 attempts++;stage='waiting-for-wix';
 if(attempts===1)report('Sending connection hello after iframe load.',bridgeStatus());
 for(const origin of allowed)parent.postMessage({channel:CHANNEL,type:'hello',version:VERSION},origin);
 if(attempts<MAX_ATTEMPTS)retryTimer=setTimeout(sendHello,RETRY_MS);
 else{retryTimer=null;stage='no-wix-reply';warnOnce('no-reply','No Wix connection reply after 30 attempts.',bridgeStatus())}
}
function startHandshake(){
 loadPending=false;
 if(connected||retryTimer!==null||!embedded)return;
 attempts=0;sendHello();
}
// Retain exact parent/origin checks. Only the selected Wix parent may supply replies.
addEventListener('message',e=>{
 const m=e.data;if(!m||typeof m!=='object'||m.channel!==CHANNEL)return;
 if(e.source!==parent||e.source===window){warnOnce('source','Ignored a Vox message from a window other than the widget parent.',{origin:e.origin});return}
 if(!allowed.has(e.origin)){warnOnce('origin:'+e.origin,'Ignored a Vox message from an origin outside public/config.js.',{origin:e.origin});return}
 if(m.type==='ready'){
  connected=true;connectedOrigin=e.origin;stage='connected';stopRetry();
  report('Wix connection ready.',{origin:e.origin,widgetVersion:VERSION,pageVersion:m.version||'1.0.0',diagnosticOnly:m.diagnosticOnly===true});
  for(const done of waiters)done();
  window.dispatchEvent(new CustomEvent('vox-connection',{detail:m}));return;
 }
 if(m.type==='result'&&pending.has(m.id)){
  const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);
  m.ok?p.resolve(m.data):p.reject(Error(m.error||'The request failed.'));
 }
});
report('Bridge loaded.',bridgeStatus());
export function hasBridge(){return connected}
export function hello(){
 if(!embedded){stage='standalone';return}
 if(!allowed.size){stage='missing-origins';warnOnce('config','No permitted Wix parent origins are configured.');return}
 if(connected||retryTimer!==null||loadPending)return;
 // Wix can discard replies until the HTML component's load event has fired.
 if(document.readyState!=='complete'){stage='waiting-for-load';loadPending=true;addEventListener('load',startHandshake,{once:true});return}
 startHandshake();
}
function waitForConnection(){
 if(connected)return Promise.resolve();hello();
 if(!embedded||!allowed.size)return Promise.reject(connectionError());
 return new Promise((resolve,reject)=>{
  let timer;const done=()=>{clearTimeout(timer);waiters.delete(done);resolve()};
  waiters.add(done);
  timer=setTimeout(()=>{waiters.delete(done);reject(connectionError())},12000);
 });
}
export async function request(action,payload={}){
 await waitForConnection();
 const id=crypto.randomUUID();
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{pending.delete(id);reject(Error('This request timed out. Your current model has been kept.'))},110000);
  pending.set(id,{resolve,reject,timer});
  try{parent.postMessage({channel:CHANNEL,type:'request',id,action,payload},connectedOrigin)}
  catch(error){pending.delete(id);clearTimeout(timer);reject(error)}
 });
}
export function apiURL(path){return (cfg.apiBase||'').replace(/\/$/,'')+'/'+path.replace(/^\//,'')}
