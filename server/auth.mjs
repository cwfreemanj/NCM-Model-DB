import {createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
const seen=new Map();
export function signature(secret,time,nonce,body){return createHmac('sha256',secret).update(time+'.'+nonce+'.'+body).digest('hex')}
export function authorize(req,body,{secret=process.env.VOX_SHARED_SECRET,clock=Date.now,nonces=seen}={}){
 if(!secret||secret.length<32)throw Object.assign(Error('Wix authentication is not configured.'),{status:503});const ts=req.headers['x-vox-time'],nonce=req.headers['x-vox-nonce'],sig=req.headers['x-vox-signature'];if(typeof ts!=='string'||!/^\d+$/.test(ts)||Math.abs(clock()-Number(ts))>120000||typeof nonce!=='string'||nonce.length<12||nonce.length>80||typeof sig!=='string'||!/^[a-f0-9]{64}$/.test(sig))throw Object.assign(Error('Sign in through the Wix page to use this action.'),{status:401});
 const expected=signature(secret,ts,nonce,body);if(!timingSafeEqual(Buffer.from(expected,'hex'),Buffer.from(sig,'hex')))throw Object.assign(Error('Invalid request signature.'),{status:401});
 for(const[k,t]of nonces)if(clock()-t>120000)nonces.delete(k);if(nonces.has(nonce))throw Object.assign(Error('This request was already received.'),{status:409});nonces.set(nonce,clock());
 let data;try{data=JSON.parse(body)}catch{throw Object.assign(Error('Invalid JSON'),{status:400})}if(typeof data.memberId!=='string'||!data.memberId||data.memberId.length>100)throw Object.assign(Error('A verified member is required.'),{status:401});return data;
}
export function requestHeaders(secret,body,time=Date.now(),nonce=randomUUID()){return{'content-type':'application/json','x-vox-time':String(time),'x-vox-nonce':nonce,'x-vox-signature':signature(secret,String(time),nonce,body)}}
