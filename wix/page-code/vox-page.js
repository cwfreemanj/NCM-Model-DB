// Wix page code. Add an HTML component with ID #voxHtml and set its URL to the Railway service.
import {createVoxModel,publishVoxModel,getMyVoxModels,withdrawVoxModel,reviewVoxModel,getVoxGeneration,getVoxReviewQueue,getPrivateVoxModel} from 'backend/vox.web';
import {authentication} from 'wix-members-frontend';
const CHANNEL='gfp-vox-v1';
const actions={reviewQueue:getVoxReviewQueue,privateAsset:getPrivateVoxModel,generate:createVoxModel,generationStatus:getVoxGeneration,publish:publishVoxModel,mine:getMyVoxModels,withdraw:withdrawVoxModel,review:reviewVoxModel};
$w.onReady(()=>{
 const component=$w('#voxHtml');
 const send=data=>component.postMessage({channel:CHANNEL,...data});
 component.onMessage(async event=>{
  const m=event.data;if(!m||m.channel!==CHANNEL)return;
  if(m.type==='hello'){send({type:'ready'});return}
  if(m.type!=='request'||typeof m.id!=='string'||m.id.length>100||!actions[m.action])return;
  try{if(!authentication.loggedIn())throw Error('Please sign in on this Wix page to create with Vox or publish a model.');const result=await actions[m.action](m.payload||{});if(!result.ok)throw Error(result.error||'The request failed.');send({type:'result',id:m.id,ok:true,data:result.data})}
  catch(error){console.error('Vox request:',m.action,error.message);send({type:'result',id:m.id,ok:false,error:error.message||'The request could not be completed. Sign in and try again.'})}
 });
 send({type:'ready'});
});
