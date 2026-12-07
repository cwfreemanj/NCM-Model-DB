import http from 'node:http';
import {gzip} from 'node:zlib';
import {promisify} from 'node:util';
const zip=promisify(gzip),compressed=new Map();
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,extname,join} from 'node:path';
import {authorize} from './auth.mjs';
import {Store} from './store.mjs';
import {generateRecipe} from './vox.mjs';
import {validateSubmission,CATEGORIES} from '../public/core/schema.js';
const root=resolve(fileURLToPath(new URL('../public/',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
async function bodyOf(req){const chunks=[];let size=0;for await(const b of req){size+=b.length;if(size>9_000_000)throw Object.assign(Error('Upload exceeds 9 MB.'),{status:413});chunks.push(b)}return Buffer.concat(chunks).toString('utf8')}
export function makeServer({store=new Store(process.env.DATA_DIR?join(process.env.DATA_DIR,'vox.sqlite'):'./data/vox.sqlite'),secret=process.env.VOX_SHARED_SECRET,generate=generateRecipe,apiKey=process.env.OPENAI_API_KEY,admins=(process.env.VOX_ADMIN_MEMBERS||'').split(',').map(s=>s.trim()).filter(Boolean),staticRoot=root}={}){
 const inFlight=new Set(),rate=new Map();
 const reply=(res,status,data)=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(data))};
 return http.createServer(async(req,res)=>{try{
  const url=new URL(req.url,'http://localhost');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  if(req.method==='GET'&&url.pathname==='/health')return reply(res,200,{ok:true,service:'gfp-vox-atlas',version:'1.0.0'});
  if(req.method==='GET'&&url.pathname==='/api/config')return reply(res,200,{voxEnabled:!!apiKey,communityEnabled:true,requiresWixMember:true});
  if(req.method==='GET'&&url.pathname==='/api/library')return reply(res,200,store.list({category:CATEGORIES.includes(url.searchParams.get('category'))?url.searchParams.get('category'):'',search:(url.searchParams.get('q')||'').slice(0,120),offset:Number(url.searchParams.get('offset'))||0}));
  if(req.method==='GET'&&url.pathname.startsWith('/api/assets/')){const a=store.get(url.pathname.split('/').pop());return reply(res,a?200:404,a||{error:'Model not found.'})}
  if(req.method==='POST'&&['/api/vox','/api/vox/status','/api/review/list','/api/private-asset','/api/assets','/api/mine','/api/review','/api/withdraw'].includes(url.pathname)){
   const raw=await bodyOf(req),data=authorize(req,raw,{secret});
   const now=Date.now(),r=rate.get(data.memberId)||{n:0,t:now};if(now-r.t>60000){r.n=0;r.t=now}if(++r.n>40)throw Object.assign(Error('Please slow down and try again in a minute.'),{status:429});rate.set(data.memberId,r);for(const[k,v]of rate)if(now-v.t>120000)rate.delete(k);
   if(url.pathname==='/api/vox'){
    if(!apiKey)throw Object.assign(Error('Vox is not connected yet. Add OPENAI_API_KEY on Railway.'),{status:503});
    if(inFlight.has(data.memberId))throw Object.assign(Error('A Vox model is already generating for your account.'),{status:409});
    if(typeof data.prompt!=='string'||data.prompt.length<3||data.prompt.length>2000)throw Object.assign(Error('Use a prompt of 3–2000 characters.'),{status:400});
    store.reserve(data.memberId,{perMember:Number(process.env.VOX_DAILY_LIMIT)||20,global:Number(process.env.VOX_GLOBAL_DAILY_LIMIT)||200});
    const jobId=store.createJob(data.memberId);inFlight.add(data.memberId);
    // The HTTP response is immediate; Wix polls this owner-scoped job in short requests.
    Promise.resolve().then(()=>generate(data.prompt,{apiKey})).then(result=>store.finishJob(jobId,result,null)).catch(e=>store.finishJob(jobId,null,e.message||'Vox could not complete this model.')).finally(()=>inFlight.delete(data.memberId));
    return reply(res,202,{jobId,status:'running'});
   }
   if(url.pathname==='/api/vox/status')return reply(res,200,store.job(String(data.jobId),data.memberId));
   if(url.pathname==='/api/assets'){let doc;try{doc=validateSubmission(data.asset)}catch(e){throw Object.assign(e,{status:400})}return reply(res,201,{asset:store.submit(data,doc,data.requestId)})}
   if(url.pathname==='/api/review/list'){if(!admins.includes(data.memberId))throw Object.assign(Error('An owner review account is required.'),{status:403});return reply(res,200,store.list({review:true,offset:Number(data.offset)||0}));}
   if(url.pathname==='/api/private-asset')return reply(res,200,{asset:store.privateAsset(String(data.id),data.memberId,admins.includes(data.memberId))});
   if(url.pathname==='/api/mine')return reply(res,200,{...store.list({mine:data.memberId,offset:Number(data.offset)||0}),isAdmin:admins.includes(data.memberId)});
   if(url.pathname==='/api/withdraw')return reply(res,200,store.withdraw(String(data.id),data.memberId));
   if(url.pathname==='/api/review'){if(!admins.includes(data.memberId))throw Object.assign(Error('An owner review account is required.'),{status:403});return reply(res,200,{asset:store.review(String(data.id),data.status)})}
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return reply(res,405,{error:'Method not allowed.'});
  const pathname=decodeURIComponent(url.pathname),file=resolve(staticRoot,'.'+(pathname==='/'?'/index.html':pathname));if(file!==staticRoot&&!file.startsWith(staticRoot+'/'))return reply(res,403,{error:'Forbidden'});let info;try{info=await stat(file)}catch{return reply(res,404,{error:'Not found.'})}if(!info.isFile())return reply(res,404,{error:'Not found.'});
  const headers={'content-type':types[extname(file)]||'application/octet-stream','cache-control':['.html','.js','.css'].includes(extname(file))?'no-cache':'public,max-age=300','vary':'Accept-Encoding'};let bytes;
  if(/\bgzip\b/.test(req.headers['accept-encoding']||'')&&['.html','.js','.json','.css','.svg'].includes(extname(file))){headers['content-encoding']='gzip';const key=file+':'+info.mtimeMs;bytes=compressed.get(key);if(!bytes){bytes=await zip(await readFile(file),{level:6});if(compressed.size>80)compressed.clear();compressed.set(key,bytes)}}else bytes=await readFile(file);
  res.writeHead(200,headers);if(req.method==='HEAD')res.end();else res.end(bytes);
 }catch(e){if(!res.headersSent)reply(res,e.status||500,{error:e.status?e.message:'The service could not complete this request.'});else res.end();if(!e.status)console.error('Vox service error:',e.message)}});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){const server=makeServer(),port=Number(process.argv[process.argv.indexOf('--port')+1])||Number(process.env.PORT)||8080;server.listen(port,'0.0.0.0',()=>console.log('Vox Atlas running on :'+port));for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)))}
