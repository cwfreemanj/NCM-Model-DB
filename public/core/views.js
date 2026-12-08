import {dispose} from './models.js';
import {withDisplayColors} from './display-colors.js';
const T=globalThis.THREE;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function intersect(a,b){const left=Math.max(a.left,b.left),top=Math.max(a.top,b.top),right=Math.min(a.right,b.right),bottom=Math.min(a.bottom,b.bottom);return{left,top,right,bottom,width:right-left,height:bottom-top}}
export class Views{
 constructor(canvas){this.canvas=canvas;this.views=new Map();this.last=0;this.pointer=null;try{this.renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.outputEncoding=T.sRGBEncoding;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.0;this.renderer.setClearColor(0x000000,0);const room=new T.Scene();room.background=new T.Color(0x56655e);const pmrem=new T.PMREMGenerator(this.renderer);this.environment=pmrem.fromScene(room,.03).texture;pmrem.dispose();}catch(e){document.body.classList.add('no-webgl');console.warn('WebGL preview unavailable',e.message);return}
  this.resize();addEventListener('resize',()=>this.resize());requestAnimationFrame(t=>this.frame(t));
 }
 resize(){if(!this.renderer)return;this.renderer.setSize(innerWidth,innerHeight,false)}
 add(id,element,model,{thumb=false,interactive=true,onSelect=null,assetId=null}={}){
  this.remove(id);const scene=new T.Scene();scene.environment=this.environment;scene.add(new T.HemisphereLight(0xd9f3f5,0x28222a,.7));const key=new T.DirectionalLight(0xfff3df,1.6);key.position.set(4,7,5);scene.add(key);const fill=new T.DirectionalLight(0xa5dae0,.35);fill.position.set(-5,3,-2);scene.add(fill);const rim=new T.DirectionalLight(0xffcba1,.4);rim.position.set(1,2,-5);scene.add(rim);
  model.updateMatrixWorld(true);const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());if(box.isEmpty()||!Number.isFinite(size.length()))throw Error('This model has no visible geometry');
  const wrapper=new T.Group();wrapper.add(model);wrapper.position.set(-center.x,-box.min.y,-center.z);scene.add(wrapper);const radius=Math.max(size.x,size.y,size.z)*.64,ground=new T.Mesh(new T.CircleGeometry(Math.max(size.x,size.z)*.57,48),new T.MeshBasicMaterial({color:0x7baf9b,transparent:true,opacity:.04,depthWrite:false}));ground.rotation.x=-Math.PI/2;ground.position.y=-.01;scene.add(ground);
  const v={id,assetId,element,model,wrapper,scene,box,size,radius,camera:new T.PerspectiveCamera(34,1,.01,10000),yaw:.62,pitch:.23,zoom:1,playing:!matchMedia('(prefers-reduced-motion: reduce)').matches,thumb,mixer:new T.AnimationMixer(model),clip:null,action:null,onSelect,interactive,grid:null,selection:null};this.views.set(id,v);this.setClip(v,model.animations?.[0]?.name||'');
  element.onpointerdown=interactive?e=>this.down(v,e):null;element.onpointermove=interactive?e=>this.move(v,e):null;element.onpointerup=interactive?e=>this.up(v,e):null;element.onpointercancel=()=>{this.pointer=null};element.onwheel=interactive?e=>{e.preventDefault();v.zoom=clamp(v.zoom*Math.exp(e.deltaY*.001),.25,4)}:null;
  return v;
 }
 remove(id){const v=this.views.get(id);if(!v)return;v.mixer.stopAllAction();v.mixer.uncacheRoot(v.model);dispose(v.model);v.selection?.geometry?.dispose();v.selection?.material?.dispose();this.views.delete(id)}
 down(v,e){if(e.button>0)return;e.preventDefault();v.element.setPointerCapture?.(e.pointerId);this.pointer={v,id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};}
 move(v,e){const p=this.pointer;if(!p||p.v!==v)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;v.yaw-=dx*.009;v.pitch=clamp(v.pitch+dy*.007,-.1,1.25);p.x=e.clientX;p.y=e.clientY;}
 up(v,e){const p=this.pointer;if(!p||p.v!==v)return;this.pointer=null;if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<5&&v.onSelect){const r=v.element.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),v.camera);const hit=ray.intersectObject(v.model,true).find(h=>h.object.isMesh);if(hit)v.onSelect(hit.object)}}
 setClip(view,name){const v=typeof view==='string'?this.views.get(view):view;if(!v)return;v.mixer.stopAllAction();const clip=v.model.animations?.find(c=>c.name===name);v.clip=clip||null;v.action=clip?v.mixer.clipAction(clip):null;if(v.action){v.action.reset().play();v.mixer.setTime(0)}}
 scrub(view,time){const v=typeof view==='string'?this.views.get(view):view;if(!v)return;v.mixer.setTime(Math.max(0,time));v.playing=false;}
 toggle(view){const v=typeof view==='string'?this.views.get(view):view;if(v){v.playing=!v.playing;return v.playing}}
 reset(view){const v=typeof view==='string'?this.views.get(view):view;if(v){v.yaw=.62;v.pitch=.23;v.zoom=1;}}
 wire(view,on){const v=typeof view==='string'?this.views.get(view):view;if(v)v.model.traverse(o=>{for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[])m.wireframe=on})}
 grid(view,on){const v=typeof view==='string'?this.views.get(view):view;if(!v)return;if(!v.grid){v.grid=new T.GridHelper(Math.max(6,v.radius*3),20,0x5a807b,0x28434b);v.grid.material.transparent=true;v.grid.material.opacity=.35;v.grid.position.y=-.015;v.scene.add(v.grid)}v.grid.visible=on}
 select(view,obj){const v=typeof view==='string'?this.views.get(view):view;if(!v)return;if(v.selection){v.scene.remove(v.selection);v.selection.geometry.dispose();v.selection.material.dispose();v.selection=null}if(obj){v.model.updateMatrixWorld(true);const b=new T.Box3().setFromObject(obj);const h=new T.Box3Helper(b,0xdfbd78);h.material.depthTest=false;h.material.transparent=true;h.material.opacity=.8;v.scene.add(h);v.selection=h}}
 frame(now){requestAnimationFrame(t=>this.frame(t));if(!this.renderer||document.hidden||now-this.last<33)return;const dt=Math.min(.05,(now-this.last)/1000);this.last=now;const r=this.renderer,w=innerWidth,h=innerHeight;r.setScissorTest(false);r.setViewport(0,0,w,h);r.clear();const modal=document.querySelector('dialog[open]');r.setScissorTest(true);
  for(const v of this.views.values()){
   if(!v.element.isConnected||!v.element.getClientRects().length)continue;if(modal&&!modal.contains(v.element))continue;const full=v.element.getBoundingClientRect();let rect=intersect(full,{left:0,top:0,right:w,bottom:h});const carousel=v.element.closest('.model-gallery');if(carousel)rect=intersect(rect,carousel.getBoundingClientRect());if(modal)rect=intersect(rect,modal.getBoundingClientRect());if(rect.width<1||rect.height<1)continue;
   if(v.playing&&(!v.thumb||v.element.matches(':hover')))v.mixer.update(dt);
   const aspect=Math.max(.1,full.width/full.height);v.camera.aspect=aspect;const target=new T.Vector3(0,v.size.y*.49,0),distance=v.radius*2.6*v.zoom/Math.min(1,aspect)* (v.thumb?1.03:1);v.camera.near=Math.max(.005,distance/500);v.camera.far=Math.max(100,distance*20);v.camera.updateProjectionMatrix();v.camera.position.set(Math.sin(v.yaw)*Math.cos(v.pitch)*distance,target.y+Math.sin(v.pitch)*distance,Math.cos(v.yaw)*Math.cos(v.pitch)*distance);v.camera.lookAt(target);r.setViewport(full.left,h-full.bottom,full.width,full.height);r.setScissor(rect.left,h-rect.bottom,rect.width,rect.height);withDisplayColors(v.model,()=>r.render(v.scene,v.camera));
  }
  if(this.onFrame)this.onFrame();
 }
}
