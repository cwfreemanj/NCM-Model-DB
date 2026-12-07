#!/usr/bin/env python3
"""Rasterize precomputed NCM triangles into static transparent preview PNGs."""
import json,sys,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
for line in sys.stdin:
    job=json.loads(line)
    size=job['size'];scale=2
    image=Image.new('RGBA',(size*scale,size*scale),(0,0,0,0))
    shadow=Image.new('RGBA',image.size,(0,0,0,0))
    x,y,rx,ry=job['shadow']
    draw=ImageDraw.Draw(shadow)
    draw.ellipse(((x-rx)*scale,(y-ry*.65)*scale,(x+rx)*scale,(y+ry)*scale),fill=(3,8,17,48))
    image.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(size*.012*scale)))
    draw=ImageDraw.Draw(image)
    for coords,color in job['faces']:
        points=[(round(coords[i]*scale),round(coords[i+1]*scale)) for i in range(0,6,2)]
        if color[3]>=252:
            draw.polygon(points,fill=tuple(color))
        else:
            xmin=max(0,min(p[0] for p in points));ymin=max(0,min(p[1] for p in points))
            xmax=min(image.width,max(p[0] for p in points)+1);ymax=min(image.height,max(p[1] for p in points)+1)
            if xmax<=xmin or ymax<=ymin:continue
            layer=Image.new('RGBA',(xmax-xmin,ymax-ymin),(0,0,0,0))
            ImageDraw.Draw(layer).polygon([(x-xmin,y-ymin) for x,y in points],fill=tuple(color))
            image.alpha_composite(layer,(xmin,ymin))
    image=image.resize((size,size),Image.Resampling.LANCZOS)
    image=image.quantize(colors=192,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE)
    image.save(job['path'],optimize=True,compress_level=9)
    print(Path(job['path']).name,len(job['faces']),Path(job['path']).stat().st_size,flush=True)
