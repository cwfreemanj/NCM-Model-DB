// Wix page code. Add an HTML component with ID #voxHtml and set its URL to the Railway service.
import {createVoxModel,publishVoxModel,getMyVoxModels,withdrawVoxModel,reviewVoxModel,getVoxGeneration,getVoxReviewQueue,getPrivateVoxModel} from 'backend/vox.web';
import {authentication} from 'wix-members-frontend';
const CHANNEL='gfp-vox-v1';
const BRIDGE_VERSION='1.0.1-bridge';
const actions={reviewQueue:getVoxReviewQueue,privateAsset:getPrivateVoxModel,generate:createVoxModel,generationStatus:getVoxGeneration,publish:publishVoxModel,mine:getMyVoxModels,withdraw:withdrawVoxModel,review:reviewVoxModel};
$w.onReady(()=>{
 console.info('[Vox page] Page ready.',{version:BRIDGE_VERSION});
 const component=$w('#voxHtml');
 if(!component||typeof component.onMessage!=='function'||typeof component.postMessage!=='function'){
  console.error('[Vox page] #voxHtml is not an HTML component with messaging support.');return;
 }
 const send=data=>{try{Promise.resolve(component.postMessage({channel:CHANNEL,...data})).catch(error=>console.error('[Vox page] Could not send reply.',error.message))}catch(error){console.error('[Vox page] Could not send reply.',error.message)}};
 let helloSeen=false;
 component.onMessage(async event=>{
  const m=event.data;if(!m||m.channel!==CHANNEL)return;
  if(m.type==='hello'){if(!helloSeen){helloSeen=true;console.info('[Vox page] Widget hello received; sending ready.',{widgetVersion:m.version||'1.0.0'})}send({type:'ready',version:BRIDGE_VERSION});return}
  if(m.type!=='request'||typeof m.id!=='string'||m.id.length>100||!Object.prototype.hasOwnProperty.call(actions,m.action))return;
  console.info('[Vox page] Received action.',{action:m.action});
  try{if(!authentication.loggedIn())throw Error('Please sign in on this Wix page to create with Vox or publish a model.');const result=await actions[m.action](m.payload||{});if(!result.ok)throw Error(result.error||'The request failed.');send({type:'result',id:m.id,ok:true,data:result.data})}
  catch(error){console.error('Vox request:',m.action,error.message);send({type:'result',id:m.id,ok:false,error:error.message||'The request could not be completed. Sign in and try again.'})}
 });
 console.info('[Vox page] Listening to #voxHtml.');
 // Initial ready is a convenience; the widget repeats hello after its load event.
 send({type:'ready',version:BRIDGE_VERSION});
});
