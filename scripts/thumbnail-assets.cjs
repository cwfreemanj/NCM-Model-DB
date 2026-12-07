#!/usr/bin/env node
/* Static geometry-derived fallback thumbnails; no WebGL/browser or image generation. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=path.resolve(__dirname,'..'),pub=path.join(root,'public'),out=path.join(pub,'assets/thumbs');fs.mkdirSync(out,{recursive:true});
const ctx=vm.createContext({console});vm.runInContext(fs.readFileSync(path.join(pub,'vendor/three.min.js'),'utf8'),ctx);const T=ctx.THREE,catalogFile=path.join(pub,'assets/catalog.json'),catalog=JSON.parse(fs.readFileSync(catalogFile,'utf8'));
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),round=x=>Math.round(x*1000)/1000;
const key=new T.Vector3(-3,6,5).normalize(),fill=new T.Vector3(5,2,-2).normalize();
const python=spawn('python',[path.join(__dirname,'thumbnail-render.py')],{stdio:['pipe','inherit','inherit']});
const completion=new Promise((resolve,reject)=>{python.once('error',reject);python.once('exit',c=>c===0?resolve():reject(Error('Thumbnail renderer exit '+c)))});
function projectAsset(asset,size){
 const g=new T.ObjectLoader().parse(asset.object);if(g.animations.length){const clip=g.animations.find(c=>c.name==='idle')||g.animations[0];const mixer=new T.AnimationMixer(g);mixer.clipAction(clip).play();mixer.setTime(Math.min(.22,clip.duration*.1));}
 g.updateMatrixWorld(true);const box=new T.Box3().setFromObject(g),center=box.getCenter(new T.Vector3()),extent=box.getSize(new T.Vector3()),radius=extent.length()*.5;
 const direction=new T.Vector3(-.67,.5,1).normalize(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,Math.max(100,radius*15+30));camera.position.copy(center).addScaledVector(direction,radius*4+10);camera.lookAt(center);camera.updateMatrixWorld(true);
 let wide=0;for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const p=new T.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse);wide=Math.max(wide,Math.abs(p.x),Math.abs(p.y));}
 wide=Math.max(wide,.1)*1.075;camera.left=camera.bottom=-wide;camera.right=camera.top=wide;camera.updateProjectionMatrix();
 const point=p=>{const q=p.clone().project(camera);return[(q.x*.5+.5)*size,(-q.y*.5+.5)*size,q.z]},faces=[];
 g.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position||!o.visible)return;const geometry=o.geometry,positions=geometry.attributes.position,index=geometry.index,count=index?index.count:positions.count,det=o.matrixWorld.determinant()<0?-1:1;const materials=Array.isArray(o.material)?o.material:[o.material];
  for(let i=0;i<count;i+=3){let m=materials[0];if(materials.length>1){const group=geometry.groups.find(x=>i>=x.start&&i<x.start+x.count);m=materials[group?.materialIndex||0]}if(!m||m.visible===false||(m.opacity??1)<.03)continue;
   const a=new T.Vector3().fromBufferAttribute(positions,index?index.getX(i):i).applyMatrix4(o.matrixWorld),b=new T.Vector3().fromBufferAttribute(positions,index?index.getX(i+1):i+1).applyMatrix4(o.matrixWorld),c=new T.Vector3().fromBufferAttribute(positions,index?index.getX(i+2):i+2).applyMatrix4(o.matrixWorld),normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize().multiplyScalar(det),middle=a.clone().add(b).add(c).multiplyScalar(1/3),view=camera.position.clone().sub(middle).normalize(),facing=normal.dot(view);
   if(m.side!==T.DoubleSide&&((m.side===T.BackSide&&facing>0)||(m.side!==T.BackSide&&facing<0)))continue;if(facing<0)normal.negate();
   const p=point(a),q=point(b),r=point(c),area=Math.abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));if(area<.18)continue;
   const color=m.color||new T.Color(0xaab7c7),em=m.emissive||new T.Color(0),rough=m.roughness??.55,metal=m.metalness??.1,light=m.isMeshBasicMaterial?1:.57+.46*Math.max(0,normal.dot(key))+.17*Math.max(0,normal.dot(fill)),half=key.clone().add(view).normalize(),spec=m.isMeshBasicMaterial?0:Math.pow(Math.max(0,normal.dot(half)),8+(1-rough)*55)*(.09+metal*.23),e=(m.emissiveIntensity??1)*.35;
   const rgb=[color.r,color.g,color.b].map((v,n)=>Math.round(clamp(v*light+spec+[em.r,em.g,em.b][n]*e,0,1)*255));
   faces.push({p:[round(p[0]),round(p[1]),round(q[0]),round(q[1]),round(r[0]),round(r[1])],z:(p[2]+q[2]+r[2])/3,c:[...rgb,Math.round(clamp(m.opacity??1,0,1)*255)]});
  }
 });
 faces.sort((a,b)=>b.z-a.z);const ground=point(new T.Vector3(center.x,box.min.y,center.z));return{size,path:path.join(out,asset.id+(size===700?'-featured':'')+'.png'),faces:faces.map(({p,c})=>[p,c]),shadow:[ground[0],ground[1],Math.min(size*.32,Math.max(size*.1,extent.x/(wide*2)*size*.5)),size*.025]};
}
(async()=>{
 for(const entry of catalog.assets){if(process.argv[2]&&entry.id!==process.argv[2])continue;const file=path.join(pub,entry.path),asset=JSON.parse(fs.readFileSync(file,'utf8'));for(const size of entry.id==='champion-prime'?[400,700]:[400]){const data=projectAsset(asset,size);if(!python.stdin.write(JSON.stringify(data)+'\n'))await once(python.stdin,'drain');}entry.thumbnail='assets/thumbs/'+entry.id+'.png';asset.thumbnail=entry.thumbnail;if(entry.id==='champion-prime'){entry.featuredThumbnail='assets/thumbs/champion-prime-featured.png';asset.featuredThumbnail=entry.featuredThumbnail;}const text=JSON.stringify(asset);fs.writeFileSync(file,text);entry.bytes=Buffer.byteLength(text);}
 python.stdin.end();await completion;fs.writeFileSync(catalogFile,JSON.stringify(catalog));const files=fs.readdirSync(out).filter(x=>x.endsWith('.png')),stats=files.map(f=>({file:f,bytes:fs.statSync(path.join(out,f)).size}));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({count:files.length,totalBytes:stats.reduce((n,x)=>n+x.bytes,0),maxBytes:Math.max(...stats.map(x=>x.bytes)),staticFallback:true,method:'Actual Three.js ObjectLoader meshes, CPU camera projection and shaded triangle rasterization in Pillow; no WebGL or generative imagery.',files:stats},null,2));console.log('Thumbnail catalog metadata updated: '+files.length+' PNGs, '+stats.reduce((n,x)=>n+x.bytes,0)+' bytes total.');
})().catch(e=>{console.error(e.stack);python.kill();process.exitCode=1});
