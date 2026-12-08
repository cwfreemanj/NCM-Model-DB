import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
import {THEMES,themeById,paletteAsset,applyModelPalette,createPalettePreferences,paletteHex} from '../public/core/palettes.js';
import {withDisplayColors} from '../public/core/display-colors.js';
import {loadAsset,recipeToObject} from '../public/core/models.js';
import {mailbox} from '../public/core/presets.js';
import {validateObjectJSON,validateRecipe} from '../public/core/schema.js';
const context=vm.createContext({console});vm.runInContext(readFileSync(new URL('../public/vendor/three.min.js',import.meta.url),'utf8'),context);const T=context.THREE;
const catalog=JSON.parse(readFileSync(new URL('../public/assets/catalog.json',import.meta.url))).assets;
function asset(id){const a=catalog.find(a=>a.id===id);return JSON.parse(readFileSync(new URL('../public/'+a.path,import.meta.url),'utf8'))}
function materialColors(root){const out=[];root.traverse(o=>{for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[])out.push([m.color?.getHex(),m.emissive?.getHex(),m.emissiveIntensity,m.metalness,m.roughness,m.opacity])});return out}
test('all eight philosophies have distinct palettes; source and invalid IDs preserve source colors',()=>{
 assert.equal(THEMES.length,9);assert.equal(new Set(THEMES.map(t=>JSON.stringify(t.colors))).size,9);
 for(const t of THEMES){assert(t.philosophy.length>70);for(const h of [...Object.values(t.colors),...Object.values(t.ui)])assert.match(h,/^#[0-9a-f]{6}$/i)}
 assert.equal(themeById('unknown').id,'source');assert.equal(paletteHex('#254f83','source'),'#254f83');assert.equal(paletteHex('#000000','illuminus',{emissive:true}),'#000000');
});
test('palette changes are reversible from pristine colors and preserve rigs, animations and material finish',()=>{
 const original=asset('champion-prime'),root=loadAsset(original,T),before=materialColors(root),tracks=JSON.stringify(root.animations.map(c=>c.toJSON()));
 applyModelPalette(root,'nocturva');const violet=materialColors(root);assert.notDeepEqual(violet,before);
 applyModelPalette(root,'illuminus');assert.notDeepEqual(materialColors(root),violet);
 applyModelPalette(root,'nocturva');assert.deepEqual(materialColors(root),violet);
 applyModelPalette(root,'source');assert.deepEqual(materialColors(root),before);assert.equal(JSON.stringify(root.animations.map(c=>c.toJSON())),tracks);
 assert.deepEqual(original,asset('champion-prime'));
});
test('every native model exports valid themed JSON without changing geometry, motions or canonical input',()=>{
 for(const entry of catalog){const original=asset(entry.id),baseline=JSON.stringify(original),variant=paletteAsset(original,'ethopraxia');validateObjectJSON(variant.object);
  assert.deepEqual(variant.object.geometries,original.object.geometries);assert.deepEqual(variant.object.animations,original.object.animations);assert.deepEqual(variant.object.object,original.object.object);assert.equal(JSON.stringify(original),baseline);assert.equal(variant.palette.id,'ethopraxia');
 }
});
test('themed editable recipes preserve dimensions and motion keys; source export restores exact document',()=>{
 const original={id:'mailbox',recipe:mailbox()},variant=paletteAsset(original,'aquiatas');validateRecipe(variant.recipe);
 assert.deepEqual(variant.recipe.pieces,original.recipe.pieces);assert.deepEqual(variant.recipe.bones,original.recipe.bones);assert.deepEqual(variant.recipe.animations,original.recipe.animations);assert.notDeepEqual(variant.recipe.materials,original.recipe.materials);
 assert.deepEqual(paletteAsset(original,'source'),original);assert(recipeToObject(variant.recipe,T).animations.length);
});
test('global palettes persist while individual choices and explicit source overrides stay independent',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};let p=createPalettePreferences(storage);
 p.setGlobal('illuminus');p.setModel('champion-prime','nocturva');p.setModel('champion-lucia','source');p.setGlobal('flaritivan');
 p=createPalettePreferences(storage);assert.equal(p.effective('champion-prime'),'nocturva');assert.equal(p.effective('champion-lucia'),'source');assert.equal(p.effective('other'),'flaritivan');assert.equal(p.count,2);
 p.setModel('champion-prime','inherit');assert.equal(p.effective('champion-prime'),'flaritivan');p.resetModels();assert.equal(p.count,0);assert.equal(p.effective('champion-lucia'),'flaritivan');
});
test('bad or unavailable preference storage is safe; arbitrary saved theme IDs cannot become CSS values',()=>{
 for(const storage of [undefined,{getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}},{getItem:()=>'{not json',setItem(){}}]){const p=createPalettePreferences(storage);assert.equal(p.global,'source');p.setGlobal('aquiatas');assert.equal(p.effective('test'),'aquiatas')}
 const p=createPalettePreferences({getItem:()=>JSON.stringify({global:'url(evil)',models:{x:'not-a-theme'}})});assert.equal(p.global,'source');assert.equal(p.override('x'),'inherit');
});
test('GPU color conversion uses linear input during draw and restores editable colors even after failure',()=>{
 const root=recipeToObject(mailbox(),T),before=materialColors(root);let checked=false;
 assert.throws(()=>withDisplayColors(root,()=>{checked=true;assert.notDeepEqual(materialColors(root),before);throw Error('draw failed')}),/draw failed/);assert(checked);assert.deepEqual(materialColors(root),before);
 withDisplayColors(root,()=>{});assert.deepEqual(materialColors(root),before);
});
