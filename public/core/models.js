import {validateRecipe,validateObjectJSON} from './schema.js';
const rad=n=>n*Math.PI/180;
export function primitiveGeometry(T,shape,size){
 let g;if(shape==='box')g=new T.BoxGeometry(...size);else if(shape==='cylinder')g=new T.CylinderGeometry(.5,.5,1,12);else if(shape==='cone')g=new T.ConeGeometry(.5,1,8);else if(shape==='sphere')g=new T.SphereGeometry(.5,12,8);else if(shape==='torus')g=new T.TorusGeometry(.38,.12,6,16);else if(shape==='wedge'){
  const p=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[-.5,.5,-.5],[.5,.5,-.5]],f=[[0,2,1],[0,3,2],[0,1,5],[0,5,4],[4,5,2],[4,2,3],[0,4,3],[1,2,5]],data=[];for(const tri of f)for(const i of tri)data.push(...p[i]);g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.computeVertexNormals();
 }else throw Error('Unknown shape');
 if(shape!=='box')g.scale(...size);return g;
}
function finishTexture(T,m){
 if(m.texture==='solid'||typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');if(!x)return null;x.fillStyle='#e6e6e6';x.fillRect(0,0,64,64);let seed=17;for(const ch of m.id)seed=(seed*31+ch.charCodeAt(0))>>>0;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 if(m.texture==='stone')for(let i=0;i<280;i++){const b=Math.floor(135+rand()*100);x.fillStyle='rgb('+b+','+b+','+b+')';x.fillRect(rand()*64,rand()*64,1+rand()*4,1+rand()*4)}
 if(m.texture==='metal')for(let y=0;y<64;y++){const b=Math.floor(180+rand()*60);x.fillStyle='rgb('+b+','+b+','+b+')';x.fillRect(0,y,64,1)}
 if(m.texture==='rune'){x.strokeStyle='#6a6a6a';x.lineWidth=2;x.strokeRect(12,12,40,40);x.beginPath();x.moveTo(32,17);x.lineTo(44,32);x.lineTo(32,47);x.lineTo(20,32);x.closePath();x.stroke();x.fillStyle='#9a9a9a';x.fillRect(29,25,6,14)}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}
export function recipeToObject(input,T=globalThis.THREE){
 const r=validateRecipe(input),root=new T.Group();root.name='VoxModel';const nodes=new Map(),materials=new Map();
 for(const m of r.materials)materials.set(m.id,new T.MeshStandardMaterial({color:m.color,emissive:m.emissive,emissiveIntensity:m.glow,roughness:m.roughness,metalness:m.metalness,map:finishTexture(T,m),flatShading:true}));
 for(const b of r.bones){const n=new T.Group();n.name=b.id;n.position.fromArray(b.position);n.rotation.set(...b.rotation.map(rad));n.scale.fromArray(b.scale);n.userData.kind='bone';nodes.set(b.id,n)}
 for(const b of r.bones)(b.parent===null?root:nodes.get(b.parent)).add(nodes.get(b.id));
 for(const p of r.pieces){const mesh=new T.Mesh(primitiveGeometry(T,p.shape,p.size),materials.get(p.material));mesh.name=p.id;mesh.position.fromArray(p.position);mesh.rotation.set(...p.rotation.map(rad));mesh.userData={label:p.name,partId:p.id};mesh.castShadow=mesh.receiveShadow=true;nodes.get(p.parent).add(mesh);nodes.set(p.id,mesh)}
 root.animations=r.animations.map(a=>{
  const tracks=a.tracks.map(t=>{const times=t.keys.map(k=>k.time);if(t.property==='rotation'){const values=[];for(const k of t.keys){const e=new T.Euler(...k.value.map(rad)),q=new T.Quaternion().setFromEuler(e);values.push(...q.toArray())}return new T.QuaternionKeyframeTrack(t.target+'.quaternion',times,values)}return new T.VectorKeyframeTrack(t.target+'.'+t.property,times,t.keys.flatMap(k=>k.value))});return new T.AnimationClip(a.name,a.duration,tracks)
 });return root;
}
export function loadAsset(asset,T=globalThis.THREE){
 const root=asset.recipe?recipeToObject(asset.recipe,T):new T.ObjectLoader().parse(asset.object);
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats)if(m&&m.isMeshStandardMaterial){m.envMapIntensity=.7;}}});return root;
}
export function portableJSON(root){
 const o=root.toJSON();delete o.images;delete o.textures;for(const m of o.materials||[])for(const k of Object.keys(m))if(/map$/i.test(k))delete m[k];
 return validateObjectJSON(o);
}
export function download(data,name,type='application/json'){
 const blob=data instanceof Blob?data:new Blob([typeof data==='string'||data instanceof ArrayBuffer?data:JSON.stringify(data,null,2)],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},30000);
}
export async function exportGLB(root){
 if(!globalThis.THREE.GLTFExporter)await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('../vendor/GLTFExporter.js',import.meta.url).href;script.onload=resolve;script.onerror=()=>reject(Error('Could not load the GLB exporter'));document.head.appendChild(script)});
 return new Promise((resolve,reject)=>{try{new globalThis.THREE.GLTFExporter().parse(root,data=>{if(!(data instanceof ArrayBuffer))return reject(Error('Binary model export did not complete'));resolve(data)},{binary:true,animations:root.animations||[],onlyVisible:true,trs:true})}catch(e){reject(e)}})
}
export function modelCounts(root){let parts=0,triangles=0;root.traverse(o=>{if(o.isMesh){parts++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position?.count||0)/3}});return{parts,triangles:Math.round(triangles),clips:root.animations?.length||0}}
export function dispose(root){const geometries=new Set(),materials=new Set();root?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[])materials.add(m)});geometries.forEach(g=>g.dispose());materials.forEach(m=>{m.map?.dispose();m.dispose()})}
