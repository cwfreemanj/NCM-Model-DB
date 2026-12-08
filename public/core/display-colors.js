// r128 Color values in the editor/source JSON are display-space RGB. Convert only
// for the synchronous GPU draw, then restore them for editing and serialization.
export function withDisplayColors(root,draw){
 const materials=new Set(),saved=[];
 root.traverse(o=>{for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[])if(m)materials.add(m)});
 try{
  for(const m of materials)for(const key of ['color','emissive'])if(m[key]?.isColor){const color=m[key];saved.push([color,color.r,color.g,color.b]);color.convertSRGBToLinear()}
  return draw();
 }finally{for(const [color,r,g,b]of saved)color.setRGB(r,g,b)}
}
