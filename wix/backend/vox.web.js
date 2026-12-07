// Velo web module: backend/vox.web.js
import {Permissions,webMethod} from 'wix-web-module';
import {currentMember} from 'wix-members-backend';
import {secrets} from 'wix-secrets-backend.v2';
import {elevate} from 'wix-auth';
import {fetch} from 'wix-fetch';
import {createHmac,randomBytes} from 'crypto';
const getSecret=elevate(secrets.getSecretValue);
async function secretValue(name){const result=await getSecret(name);const value=result&&result.value;if(typeof value!=='string'||!value.trim())throw Error('Missing Wix secret: '+name);return value.trim()}
async function call(path,payload={}){
 const member=await currentMember.getMember();if(!member?._id)throw Error('Please sign in to create with Vox or publish a model.');
 const [base,key]=await Promise.all([secretValue('VOX_RAILWAY_URL'),secretValue('VOX_SHARED_SECRET')]);if(!/^https:\/\/[^/?#]+(?:\/[^?#]*)?$/.test(base))throw Error('VOX_RAILWAY_URL must be the HTTPS Railway service URL.');if(key.length<32)throw Error('VOX_SHARED_SECRET must contain at least 32 characters.');
 const body=JSON.stringify({...payload,memberId:member._id,displayName:member.profile?.nickname||'Community creator'}),time=String(Date.now()),nonce=randomBytes(18).toString('hex'),signature=createHmac('sha256',key).update(time+'.'+nonce+'.'+body).digest('hex');
 const response=await fetch(base.replace(/\/+$/,'')+path,{method:'post',headers:{'Content-Type':'application/json','x-vox-time':time,'x-vox-nonce':nonce,'x-vox-signature':signature},body});const data=await response.json();if(!response.ok||data.error)throw Error(data.error||'Vox service could not complete the request.');return data;
}
// Return deliberate public errors instead of Wix's generic unhandled-exception response.
const memberMethod=fn=>webMethod(Permissions.SiteMember,async(payload={})=>{try{return{ok:true,data:await fn(payload)}}catch(e){return{ok:false,error:e.message||'Vox could not complete the request.'}}});
export const createVoxModel=memberMethod(async({prompt}={})=>{if(typeof prompt!=='string'||prompt.trim().length<3||prompt.length>2000)throw Error('Describe a creation in 3–2000 characters.');return call('/api/vox',{prompt:prompt.trim()})});
export const getVoxGeneration=memberMethod(async({jobId}={})=>{if(typeof jobId!=='string'||jobId.length>100)throw Error('Invalid generation job.');return call('/api/vox/status',{jobId})});
export const publishVoxModel=memberMethod(async({asset,requestId}={})=>{if(!asset||JSON.stringify(asset).length>8_000_000)throw Error('Model is missing or exceeds 8 MB.');return call('/api/assets',{asset,requestId})});
export const getMyVoxModels=memberMethod(async()=>call('/api/mine'));
export const withdrawVoxModel=memberMethod(async({id}={})=>call('/api/withdraw',{id}));
export const reviewVoxModel=memberMethod(async({id,status}={})=>call('/api/review',{id,status}));

export const getVoxReviewQueue=memberMethod(async()=>call('/api/review/list'));
export const getPrivateVoxModel=memberMethod(async({id}={})=>call('/api/private-asset',{id}));
