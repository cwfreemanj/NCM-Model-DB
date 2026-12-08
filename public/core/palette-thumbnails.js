import {paletteRGB,themeById} from './palettes.js';
const cache=new Map();
async function tinted(source,id){
 const key=id+'|'+source;if(cache.has(key))return cache.get(key);
 const promise=(async()=>{const image=new Image();image.crossOrigin='anonymous';image.src=source;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);const pixels=c.getImageData(0,0,canvas.width,canvas.height),data=pixels.data,colors=new Map();
  for(let i=0;i<data.length;i+=4){if(data[i+3]<4)continue;const key=data[i]*65536+data[i+1]*256+data[i+2];let rgb=colors.get(key);if(!rgb){rgb=paletteRGB([data[i]/255,data[i+1]/255,data[i+2]/255],id);colors.set(key,rgb)}data[i]=Math.round(rgb[0]*255);data[i+1]=Math.round(rgb[1]*255);data[i+2]=Math.round(rgb[2]*255)}
  c.putImageData(pixels,0,0);return canvas.toDataURL('image/png');})();
 cache.set(key,promise);if(cache.size>48)cache.delete(cache.keys().next().value);
 try{return await promise}catch(error){cache.delete(key);throw error}
}
export async function tintThumbnail(img,id){
 const source=img.dataset.sourceSrc||img.src;img.dataset.sourceSrc=source;const token={};img._paletteToken=token;
 if(themeById(id).id==='source'){img.src=source;return}
 try{const url=await tinted(source,id);if(img.isConnected&&img._paletteToken===token)img.src=url}catch{if(img.isConnected&&img._paletteToken===token)img.src=source}
}
