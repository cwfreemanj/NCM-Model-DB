// TEMPORARY diagnostic: paste into Vox Assistant PAGE CODE, then publish.
// No backend imports, login calls, secrets, purchases, model saves or OpenAI calls.
// Restore wix/page-code/vox-page.js after the test.
const CHANNEL='gfp-vox-v1';
$w.onReady(()=>{
 console.info('[Vox test] Page ready. No backend imports are used.');
 const html=$w('#voxHtml');
 if(!html||typeof html.onMessage!=='function'||typeof html.postMessage!=='function'){
  console.error('[Vox test] #voxHtml does not expose HTML-component messaging.');return;
 }
 const send=message=>{try{Promise.resolve(html.postMessage({channel:CHANNEL,...message})).catch(e=>console.error('[Vox test] Reply failed.',e.message))}catch(e){console.error('[Vox test] Reply failed.',e.message)}};
 html.onMessage(event=>{
  const m=event.data;if(!m||m.channel!==CHANNEL)return;
  if(m.type==='hello'){
   console.info('[Vox test] Widget hello received. Sending test ready.');
   send({type:'ready',version:'1.0.1-handshake-test',diagnosticOnly:true});
  }
  if(m.type==='request'&&typeof m.id==='string'){
   console.info('[Vox test] Round trip reached Wix.',{action:m.action});
   send({type:'result',id:m.id,ok:false,error:'Connection test passed: the widget reached Wix and received this reply. Restore the normal Vox page code to enable creation and publishing.'});
  }
 });
 console.info('[Vox test] Listening to #voxHtml.');
 send({type:'ready',version:'1.0.1-handshake-test',diagnosticOnly:true});
});
