import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function fixture({loading=false,standalone=false,origins=['https://www.getfirstpage.com']}={}){
 let now=0,id=0;const timers=new Map(),listeners=new Map(),sent=[],logs=[];
 const context={VOX_CONFIG:{parentOrigins:origins},URL,console:{info:(...a)=>logs.push(a),warn:(...a)=>logs.push(a)},document:{readyState:loading?'interactive':'complete',referrer:'https://www.getfirstpage.com/vox-assistant'},crypto:{randomUUID:()=>`request-${++id}`},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail}},setTimeout:(fn,ms)=>{const key=++id;timers.set(key,{fn,at:now+ms});return key},clearTimeout:key=>timers.delete(key)};
 const on=(type,fn,opt)=>{if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push({fn,once:opt?.once})};
 const emit=(type,data)=>{for(const item of [...(listeners.get(type)||[])]){item.fn(data);if(item.once)listeners.set(type,listeners.get(type).filter(x=>x!==item))}};
 context.window=context;context.parent=standalone?context:{postMessage:(message,origin)=>sent.push({message,origin})};context.addEventListener=on;context.dispatchEvent=e=>emit(e.type,e);
 vm.createContext(context);const source=readFileSync(new URL('../public/core/bridge.js',import.meta.url),'utf8').replace(/export /g,'');vm.runInContext(source+'\nthis.bridge={hello,hasBridge,request,bridgeStatus,apiURL};',context);
 return{...context.bridge,sent,logs,timers,load(){context.document.readyState='complete';emit('load',{})},message(data,{origin='https://www.getfirstpage.com',source=context.parent}={}){emit('message',{data,origin,source})},advance(ms){const end=now+ms;for(;;){const next=[...timers].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;now=next[1].at;timers.delete(next[0]);next[1].fn()}now=end},parent:context.parent};
}
const ready={channel:'gfp-vox-v1',type:'ready'};

test('waits for iframe load, retries lost hello, stops when trusted Wix acknowledges',()=>{
 const f=fixture({loading:true});f.hello();f.hello();assert.equal(f.sent.length,0);assert.equal(f.bridgeStatus().stage,'waiting-for-load');
 f.load();assert.equal(f.sent.length,1);f.advance(2000);assert.equal(f.sent.length,3);
 f.message(ready);assert.equal(f.hasBridge(),true);f.advance(5000);assert.equal(f.sent.length,3);assert.equal(f.timers.size,0);
});
test('late Wix initialization receives retry; waiting action is sent once and its result correlates',async()=>{
 const f=fixture();const action=f.request('generate',{prompt:'red car'});f.advance(3000);
 assert.equal(f.sent.filter(x=>x.message.type==='request').length,0);f.message(ready);await Promise.resolve();
 const requests=f.sent.filter(x=>x.message.type==='request');assert.equal(requests.length,1);assert.equal(requests[0].origin,'https://www.getfirstpage.com');
 f.message({channel:'gfp-vox-v1',type:'result',id:'wrong',ok:true,data:{bad:true}});
 f.message({channel:'gfp-vox-v1',type:'result',id:requests[0].message.id,ok:true,data:{jobId:'job-1'}});
 assert.equal((await action).jobId,'job-1');f.advance(5000);assert.equal(f.sent.filter(x=>x.message.type==='request').length,1);
});
test('rejects wrong channel, wrong origin and sibling windows without relaxing parent validation',()=>{
 const f=fixture();f.hello();f.message(ready,{origin:'https://evil.example'});f.message(ready,{source:{}});f.message({...ready,channel:'other'});assert.equal(f.hasBridge(),false);
 f.message(ready);assert.equal(f.hasBridge(),true);
});
test('missing reply produces connection-specific error and bounded retries; later attempts can recover',async()=>{
 const f=fixture();const action=f.request('generate');const rejected=assert.rejects(action,/before sign-in, secrets or OpenAI/);f.advance(12000);await rejected;
 f.advance(20000);assert.equal(f.sent.length,30);assert.equal(f.timers.size,0);assert.equal(f.bridgeStatus().stage,'no-wix-reply');
 f.hello();assert.equal(f.sent.length,31);f.message(ready);assert.equal(f.hasBridge(),true);
});
test('standalone and missing origins make no requests; no credentials appear in diagnostics',async()=>{
 for(const options of [{standalone:true},{origins:[]}]){const f=fixture(options);await assert.rejects(f.request('publish'),/Railway|permitted Wix origins/);assert.equal(f.sent.length,0)}
 const f=fixture();assert(!JSON.stringify(f.bridgeStatus()).includes('secret'));assert.equal(f.bridgeStatus().referrerOrigin,'https://www.getfirstpage.com');
});
test('backend errors and request timeouts preserve the original error without resending actions',async()=>{
 const f=fixture();f.message(ready);const action=f.request('generate');await Promise.resolve();let m=f.sent.at(-1).message;
 f.message({channel:'gfp-vox-v1',type:'result',id:m.id,ok:false,error:'Please sign in.'});await assert.rejects(action,/Please sign in/);
 const slow=f.request('publish');await Promise.resolve();const failure=assert.rejects(slow,/timed out/);f.advance(110000);await failure;assert.equal(f.sent.filter(x=>x.message.type==='request').length,2);
});
test('temporary Wix test proves the full round trip without accessing backend methods',()=>{
 let handler;const replies=[],context={$w:Object.assign(()=>({onMessage:fn=>handler=fn,postMessage:m=>replies.push(m)}),{onReady:fn=>fn()}),console:{info(){},error(){}}};
 vm.createContext(context);vm.runInContext(readFileSync(new URL('../wix/diagnostics/vox-page-handshake-only.js',import.meta.url),'utf8'),context);
 handler({data:{channel:'gfp-vox-v1',type:'hello'}});assert.equal(replies.at(-1).diagnosticOnly,true);
 handler({data:{channel:'gfp-vox-v1',type:'request',id:'test-1',action:'generate'}});assert.equal(replies.at(-1).id,'test-1');assert.match(replies.at(-1).error,/Connection test passed/);
});
