export const CATEGORIES=['characters','enemies','buildings','dungeons','props'];
export const SHAPES=['box','cylinder','sphere','cone','wedge','torus'];
export const LIMITS={pieces:512,bones:256,animations:16,tracks:512,keys:120};
const obj=(properties)=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
const str={type:'string'},num={type:'number'},vec={type:'array',items:num,minItems:3,maxItems:3};
const keySchema=obj({time:num,value:vec});
const trackSchema=obj({target:str,property:{type:'string',enum:['position','rotation','scale']},keys:{type:'array',minItems:2,maxItems:24,items:keySchema}});
const animationSchema=obj({name:str,duration:num,loop:{type:'boolean'},tracks:{type:'array',maxItems:64,items:trackSchema}});
export const RECIPE_SCHEMA=obj({
 format:{type:'string',enum:['vox-recipe']},version:{type:'integer',enum:[1]},name:str,description:str,
 materials:{type:'array',maxItems:24,items:obj({id:str,color:str,emissive:str,glow:num,roughness:num,metalness:num,texture:{type:'string',enum:['solid','stone','rune','metal']}})},
 bones:{type:'array',maxItems:64,items:obj({id:str,parent:{type:['string','null']},position:vec,rotation:vec,scale:vec})},
 pieces:{type:'array',minItems:1,maxItems:96,items:obj({id:str,name:str,shape:{type:'string',enum:SHAPES},parent:str,position:vec,rotation:vec,size:vec,material:str})},
 animations:{type:'array',maxItems:8,items:animationSchema}
});

function fail(s){throw Error(s)}
export function text(v,max=120){if(typeof v!=='string')fail('Expected text');return v.trim().slice(0,max)}
const id=v=>{const s=text(v,64);if(!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(s))fail('Part and material IDs must start with a letter and use letters, numbers, underscores or hyphens.');return s};
const finite=(n,min,max)=>{if(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max)fail(`Number must be between ${min} and ${max}.`);return n};
const vector=(v,min=-512,max=512)=>{if(!Array.isArray(v)||v.length!==3)fail('Coordinates need exactly three numbers.');return v.map(n=>finite(n,min,max))};
const hex=v=>{if(typeof v!=='string'||!/^#[0-9a-fA-F]{6}$/.test(v))fail('Use six-digit hex colors.');return v.toLowerCase()};
const arr=(v,max)=>{if(!Array.isArray(v)||v.length>max)fail(`Collection exceeds ${max} items.`);return v};
export function validateRecipe(input){
 if(!input||input.format!=='vox-recipe'||input.version!==1)fail('This is not a Vox recipe v1.');
 const out={format:'vox-recipe',version:1,name:text(input.name,100)||'Untitled creation',description:text(input.description,1200),materials:[],bones:[],pieces:[],animations:[]},names=new Set(),mats=new Set(),targets=new Set();
 for(const m of arr(input.materials,512)){const mid=id(m.id);if(mats.has(mid))fail('Duplicate material ID');mats.add(mid);out.materials.push({id:mid,color:hex(m.color),emissive:hex(m.emissive),glow:finite(m.glow,0,4),roughness:finite(m.roughness,0,1),metalness:finite(m.metalness,0,1),texture:['solid','stone','rune','metal'].includes(m.texture)?m.texture:'solid'})}
 if(!mats.size)fail('Add a material first.');
 for(const b of arr(input.bones,LIMITS.bones)){const bid=id(b.id);if(names.has(bid))fail('Duplicate part/bone ID');names.add(bid);targets.add(bid);out.bones.push({id:bid,parent:b.parent===null?null:id(b.parent),position:vector(b.position),rotation:vector(b.rotation,-3600,3600),scale:vector(b.scale,.001,128)})}
 const bones=new Map(out.bones.map(b=>[b.id,b]));for(const b of out.bones){const seen=new Set([b.id]);let parent=b.parent;while(parent!==null){if(!bones.has(parent))fail('Bone parent does not exist');if(seen.has(parent))fail('Rig contains a cycle');seen.add(parent);parent=bones.get(parent).parent}}
 for(const p of arr(input.pieces,LIMITS.pieces)){const pid=id(p.id);if(names.has(pid))fail('Duplicate part/bone ID');names.add(pid);targets.add(pid);if(!SHAPES.includes(p.shape))fail('Unknown primitive');if(!bones.has(p.parent))fail('Piece needs a valid parent bone');if(!mats.has(p.material))fail('Unknown material');out.pieces.push({id:pid,name:text(p.name,80),shape:p.shape,parent:p.parent,position:vector(p.position),rotation:vector(p.rotation,-3600,3600),size:vector(p.size,.001,128),material:p.material})}
 if(!out.pieces.length)fail('A model needs at least one piece.');
 const clips=new Set();for(const a of arr(input.animations,LIMITS.animations)){const name=text(a.name,80);if(!name||clips.has(name))fail('Animation names must be unique');clips.add(name);const duration=finite(a.duration,.05,60),tracks=[];for(const t of arr(a.tracks,LIMITS.tracks)){if(!targets.has(t.target))fail('Animation target does not exist');if(!['position','rotation','scale'].includes(t.property))fail('Unsupported animation property');const keys=arr(t.keys,LIMITS.keys).map(k=>({time:finite(k.time,0,duration),value:vector(k.value,t.property==='scale'?.001:-3600,t.property==='scale'?128:3600)})).sort((a,b)=>a.time-b.time);if(keys.length<2||keys.some((k,i)=>i>0&&k.time<=keys[i-1].time))fail('Use at least two distinct animation key times.');tracks.push({target:t.target,property:t.property,keys})}out.animations.push({name,duration,loop:!!a.loop,tracks})}
 return out;
}
// Imported/community Three objects are data only. No shaders, script, external files or textures.
export function validateObjectJSON(o){
 if(!o||o.metadata?.type!=='Object'||!o.object)fail('Expected a Three.js object JSON.');
 const encoded=JSON.stringify(o);if(encoded.length>8_000_000)fail('Model exceeds 8 MB.');
 if(o.images?.length||o.textures?.length)fail('External or embedded textures are not accepted for community imports. Use color/emissive materials.');
 const g=new Set(),m=new Set(),nodes=new Set();let total=0,count=0,meshVertices=0;const vertexBudget=new Map();
 for(const geo of arr(o.geometries||[],4000)){if(!/^(Box|Cylinder|Cone|Sphere|Torus|TorusKnot|Octahedron|Icosahedron|Dodecahedron|Tetrahedron|Plane|Circle|Ring|Buffer)Geometry$/.test(geo.type))fail('Unsupported geometry type');g.add(geo.uuid);if(/hedronGeometry$/.test(geo.type)&&Number(geo.detail||0)>3)fail('Geometry detail exceeds the portable model budget');if(geo.type==='BufferGeometry'){for(const a of Object.values(geo.data?.attributes||{})){if(!Number.isInteger(a.itemSize)||a.itemSize<1||a.itemSize>4||!Array.isArray(a.array)||a.array.length%a.itemSize||a.array.length>3_000_000||!a.array.every(n=>Number.isFinite(n)&&Math.abs(n)<=10000))fail('Invalid geometry buffer');total+=a.array.length}const positions=geo.data?.attributes?.position;if(!positions||positions.itemSize!==3)fail('Geometry needs XYZ positions');vertexBudget.set(geo.uuid,positions.array.length/3);const ix=geo.data?.index?.array;if(ix&&(!Array.isArray(ix)||ix.length>3_000_000||!ix.every(n=>Number.isSafeInteger(n)&&n>=0&&n<positions.array.length/3)))fail('Invalid geometry indices');}else {for(const[k,v]of Object.entries(geo))if(typeof v==='number'&&(!Number.isFinite(v)||Math.abs(v)>10000||(/segments/i.test(k)&&v>128)))fail('Invalid geometry size');const w=geo.widthSegments||1,h=geo.heightSegments||1,d=geo.depthSegments||1,r=geo.radialSegments||8,t=geo.tubularSegments||8,det=geo.detail||0;let n=24;switch(geo.type){case'BoxGeometry':n=2*((w+1)*(h+1)+(w+1)*(d+1)+(h+1)*(d+1));break;case'SphereGeometry':n=(w+1)*(h+1);break;case'CylinderGeometry':case'ConeGeometry':n=(r+1)*(h+1)+r*6;break;case'TorusGeometry':case'TorusKnotGeometry':n=(r+1)*(t+1);break;case'PlaneGeometry':n=(w+1)*(h+1);break;case'CircleGeometry':n=(geo.segments||8)+2;break;case'RingGeometry':n=((geo.thetaSegments||8)+1)*((geo.phiSegments||1)+1);break;default:n=60*4**det;}if(!Number.isFinite(n)||n>200000)fail('Geometry exceeds the portable model budget');vertexBudget.set(geo.uuid,n);}}
 if(total>6_000_000)fail('Too many vertices.');
 for(const mat of arr(o.materials||[],2048)){if(!['MeshStandardMaterial','MeshPhysicalMaterial','MeshLambertMaterial','MeshPhongMaterial','MeshBasicMaterial'].includes(mat.type))fail('Custom shader materials are not accepted');if(Object.keys(mat).some(k=>/map$/i.test(k)&&mat[k]))fail('Texture references are not accepted');m.add(mat.uuid)}
 const walk=n=>{if(++count>6000)fail('Too many model nodes');if(!['Group','Object3D','Mesh','Scene','Bone'].includes(n.type))fail('Unsupported model node');if(typeof n.uuid!=='string'||nodes.has(n.uuid))fail('Duplicate model node');nodes.add(n.uuid);if(n.matrix&&(!Array.isArray(n.matrix)||n.matrix.length!==16||!n.matrix.every(v=>Number.isFinite(v)&&Math.abs(v)<=10000)))fail('Invalid transform');if(n.geometry&&!g.has(n.geometry))fail('Missing geometry');if(n.geometry){meshVertices+=vertexBudget.get(n.geometry)||0;if(meshVertices>300000)fail('Model exceeds the 300,000 vertex instance budget');}for(const mid of n.material?(Array.isArray(n.material)?n.material:[n.material]):[])if(!m.has(mid))fail('Missing material');delete n.userData;for(const c of n.children||[])walk(c)};
 const copy=JSON.parse(encoded);walk(copy.object);
 for(const a of arr(copy.animations||[],24))for(const t of arr(a.tracks||[],600)){if(typeof t.name!=='string'||t.name.length>180||!/(position|quaternion|scale|rotation)$/.test(t.name))fail('Invalid animation track');if(!Array.isArray(t.times)||!Array.isArray(t.values)||t.times.length>4000||t.values.length>16000||!t.times.every(Number.isFinite)||!t.values.every(Number.isFinite))fail('Invalid animation samples');}
 return copy;
}
export function validateSubmission(a){if(!a||typeof a!=='object')fail('Missing model');const out={name:text(a.name,100),description:text(a.description||'',1200),category:CATEGORIES.includes(a.category)?a.category:'props',license:['CC0-1.0','CC-BY-4.0'].includes(a.license)?a.license:null};if(!out.name||!out.license)fail('Name and a redistribution license are required.');if(a.recipe)out.recipe=validateRecipe(a.recipe);else out.object=validateObjectJSON(a.object);return out}
