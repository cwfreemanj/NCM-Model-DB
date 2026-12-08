// Palette transforms work on copies; source assets, geometry and animation tracks stay intact.
const define=(id,name,subtitle,philosophy,colors,ui)=>({id,name,subtitle,philosophy,colors,ui});
export const THEMES=[
 define('source','Source palette','The original archive','Honor the character of each creation. Every model keeps its original colors.',{ink:'#171c29',shadow:'#504156',body:'#7d647c',light:'#eeeae0',metal:'#dfbd78',accent:'#a4c9c8',glow:'#83efe1'},{bg:'#0b1115',panel:'#10191e',panel2:'#18262c',line:'#30464b',text:'#eeeae0',muted:'#a1b4b8',gold:'#dfbd78',cyan:'#7dc9c2'}),
 define('illuminus','Illuminus · First Light','Clarity before certainty','Bring understanding into the open. Ivory, sovereign gold and electric sky reveal a path without claiming the final answer.',{ink:'#142b43',shadow:'#31536c',body:'#458fb8',light:'#fff4d3',metal:'#f3bd45',accent:'#83c7ee',glow:'#91f3ff'},{bg:'#0b1722',panel:'#142737',panel2:'#1b3444',line:'#35566a',text:'#fff3d8',muted:'#b2c7d4',gold:'#efc369',cyan:'#8ddff0'}),
 define('nocturva','Nocturva · The Threshold','Make room for the unknown','Meet uncertainty with attention. Obsidian, violet and spectral silver turn the boundary into a place of inquiry.',{ink:'#110f23',shadow:'#302145',body:'#633b89',light:'#d9d1ed',metal:'#afb7d5',accent:'#c180f4',glow:'#83d3ff'},{bg:'#100e1a',panel:'#1b162a',panel2:'#2b213e',line:'#4b3b62',text:'#f0e9fb',muted:'#b7abc9',gold:'#c4a5eb',cyan:'#8ed7ef'}),
 define('flaritivan','Flaritivan · Ember Oath','Give conviction a responsible voice','Courage becomes service when passion accepts responsibility. Charcoal armor, copper and living ember carry warmth with restraint.',{ink:'#21171b',shadow:'#49262d',body:'#87373e',light:'#ffe0b5',metal:'#cd884b',accent:'#f16142',glow:'#ffb53f'},{bg:'#190f13',panel:'#29191e',panel2:'#3a2529',line:'#624047',text:'#ffe9d6',muted:'#ccb0a7',gold:'#eab16c',cyan:'#ef9f83'}),
 define('aquiatas','Aquiatas · Equitable Tide','Fairness through stewardship','Care responds to circumstance. Deep water, pearl and luminous turquoise join strength with the duty to sustain others.',{ink:'#102d3c',shadow:'#225060',body:'#287f91',light:'#d8f6ed',metal:'#b9d7d7',accent:'#54c4b3',glow:'#77fff0'},{bg:'#091a20',panel:'#102c33',panel2:'#173e45',line:'#2d6267',text:'#e0f7ef',muted:'#a4c9c6',gold:'#b6dfd3',cyan:'#66e0d0'}),
 define('enduritas','Enduritas · Living Accord','Restoration is a form of strength','Build endurance through attunement, care and sustainable effort. Deep pine and jade hold quiet reserves of gold and bioluminescence.',{ink:'#142b24',shadow:'#29493c',body:'#427858',light:'#e2efd0',metal:'#bead62',accent:'#7ebc73',glow:'#b9ef83'},{bg:'#0d1913',panel:'#162b20',panel2:'#233e2b',line:'#3f6246',text:'#edf1d9',muted:'#b2c6ac',gold:'#d0be7e',cyan:'#9ad49a'}),
 define('endurilictivas','Endurilictivas · New Growth','Practice renewal without erasing memory','Change can preserve the lessons that shaped it. Moss, bright new leaves and coral seed-light make renewal visible.',{ink:'#172721',shadow:'#3e5136',body:'#6a9040',light:'#f0edc8',metal:'#c4aa68',accent:'#d88d78',glow:'#c8fa70'},{bg:'#171b10',panel:'#242e1b',panel2:'#344027',line:'#596749',text:'#f3efd8',muted:'#c4c8a6',gold:'#d8be82',cyan:'#b8d98a'}),
 define('concordia','Corinthian · Twin Accord','Hold opposing strengths in relation','Lucia’s radiance and Luxio’s fire remain distinct within a shared form. Chivalric ivory and plum meet gold, cyan and cinder.',{ink:'#211725',shadow:'#4e2b49',body:'#79516b',light:'#fff3de',metal:'#e5c377',accent:'#e39869',glow:'#83eee1'},{bg:'#170f1b',panel:'#281b2a',panel2:'#3a283b',line:'#654963',text:'#fff0dc',muted:'#cdb6c9',gold:'#e5c377',cyan:'#83ded1'}),
 define('ethopraxia','Ethopraxia · Deeds & Principles','Let conduct give meaning to conviction','Character grows where principles meet practice. Archive parchment, testimony plum and mint light hold an unfinished promise to account.',{ink:'#211f2e',shadow:'#4d3c55',body:'#8b5978',light:'#eee6cb',metal:'#c6aa6e',accent:'#94bfae',glow:'#b6f6db'},{bg:'#17141c',panel:'#28212d',panel2:'#392e3d',line:'#615166',text:'#f3ecd9',muted:'#c8bbc8',gold:'#d4b77d',cyan:'#aadcc8'})
];
const byId=new Map(THEMES.map(t=>[t.id,t])),originals=new WeakMap();
export const themeById=id=>byId.get(id)||THEMES[0];
export const isTheme=id=>byId.has(id);
const clamp=n=>Math.max(0,Math.min(1,n));
export function rgbFromHex(hex){const n=typeof hex==='number'?hex:parseInt(String(hex).replace('#',''),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
export function hexFromRGB(rgb){return '#'+rgb.map(n=>Math.round(clamp(n)*255).toString(16).padStart(2,'0')).join('')}
function roleOf(rgb){
 const hi=Math.max(...rgb),lo=Math.min(...rgb),l=(hi+lo)/2,s=hi===lo?0:(hi-lo)/(1-Math.abs(2*l-1));
 if(hi<.14)return 'ink';
 if(s<.16)return l<.36?'shadow':l<.66?'body':'light';
 let h=hi===rgb[0]?(rgb[1]-rgb[2])/(hi-lo):hi===rgb[1]?2+(rgb[2]-rgb[0])/(hi-lo):4+(rgb[0]-rgb[1])/(hi-lo);h=(h*60+360)%360;
 if(h>27&&h<70&&l>.25)return 'metal';
 if(h>160&&h<215&&l>.32)return 'glow';
 return l<.23?'shadow':l>.62?'accent':'body';
}
export function paletteRGB(rgb,themeId,{emissive=false}={}){
 const theme=themeById(themeId);if(theme.id==='source')return [...rgb];
 if(emissive&&Math.max(...rgb)<.002)return [0,0,0];
 const role=emissive?'glow':roleOf(rgb),target=rgbFromHex(theme.colors[role]);
 // Preserve subtle variation between neighboring source materials within each role.
 const intensity=Math.max(...rgb),factor=emissive?Math.max(.18,intensity):role==='ink'?.55+intensity*2:role==='light'?.82+intensity*.18:.8+intensity*.2;
 return target.map(v=>clamp(v*factor));
}
export const paletteHex=(hex,id,options)=>hexFromRGB(paletteRGB(rgbFromHex(hex),id,options));
export function applyModelPalette(root,themeId){
 const done=new Set();root.traverse(o=>{for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){
  if(!m||done.has(m))continue;done.add(m);
  if(!originals.has(m))originals.set(m,{color:m.color?.toArray(),emissive:m.emissive?.toArray()});
  const base=originals.get(m);
  if(base.color)m.color.fromArray(paletteRGB(base.color,themeId));
  if(base.emissive)m.emissive.fromArray(paletteRGB(base.emissive,themeId,{emissive:true}));
 }});return root;
}
export function paletteAsset(asset,themeId){
 const copy=JSON.parse(JSON.stringify(asset)),theme=themeById(themeId);if(theme.id==='source')return copy;
 if(copy.recipe)for(const m of copy.recipe.materials){m.color=paletteHex(m.color,theme.id);m.emissive=paletteHex(m.emissive,theme.id,{emissive:true})}
 for(const m of copy.object?.materials||[]){if(typeof m.color==='number')m.color=parseInt(paletteHex(m.color,theme.id).slice(1),16);if(typeof m.emissive==='number')m.emissive=parseInt(paletteHex(m.emissive,theme.id,{emissive:true}).slice(1),16)}
 copy.palette={id:theme.id,name:theme.name,philosophy:theme.philosophy};
 delete copy.thumbnail;delete copy.featuredThumbnail;
 return copy;
}
const STORAGE_KEY='gfp-vox-palette-preferences-v1';
export function createPalettePreferences(storage){
 let state={global:'source',models:{}};
 try{const saved=JSON.parse(storage?.getItem(STORAGE_KEY)||'null');if(saved&&typeof saved==='object'){if(isTheme(saved.global))state.global=saved.global;if(saved.models&&typeof saved.models==='object')for(const [id,value]of Object.entries(saved.models).slice(-500))if(id.length<160&&isTheme(value))Object.defineProperty(state.models,id,{value,enumerable:true,writable:true,configurable:true})}}catch{}
 const save=()=>{try{storage?.setItem(STORAGE_KEY,JSON.stringify(state));return true}catch{return false}};
 return{get global(){return state.global},get count(){return Object.keys(state.models).length},override:id=>Object.prototype.hasOwnProperty.call(state.models,id)?state.models[id]:'inherit',effective:id=>Object.prototype.hasOwnProperty.call(state.models,id)?state.models[id]:state.global,setGlobal(id){if(!isTheme(id))throw Error('Unknown gallery theme');state.global=id;return save()},setModel(id,value){if(typeof id!=='string'||id.length>159)throw Error('Invalid model identifier');if(value==='inherit')delete state.models[id];else{if(!isTheme(value))throw Error('Unknown model palette');Object.defineProperty(state.models,id,{value,enumerable:true,writable:true,configurable:true})}return save()},resetModels(){state.models={};return save()}};
}
