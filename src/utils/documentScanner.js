/**
 * Pure image filter and perspective/crop helpers for Document Scanner.
 */

export function applyScanFilterToImageData(imageData, filterMode = 'enhance') {
  const data = imageData.data;
  if (filterMode === 'original') return imageData;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (filterMode === 'grayscale') {
      data[i] = lum;
      data[i + 1] = lum;
      data[i + 2] = lum;
    } else if (filterMode === 'bw') {
      const val = lum >= 138 ? 255 : 0;
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
    } else if (filterMode === 'enhance') {
      // Stretch contrast and brighten paper whites
      const stretched = Math.min(255, Math.max(0, (lum - 35) * 1.32));
      const out = stretched > 205 ? 255 : stretched;
      data[i] = out;
      data[i + 1] = out;
      data[i + 2] = out;
    } else if (filterMode === 'shadow-removal') {
      // Lift midtone paper shadows while preserving dark ink
      const lifted = lum > 115 ? Math.min(255, lum * 1.25 + 22) : lum * 0.9;
      data[i] = Math.min(255, Math.max(0, lifted));
      data[i + 1] = Math.min(255, Math.max(0, lifted));
      data[i + 2] = Math.min(255, Math.max(0, lifted));
    }
  }
  return imageData;
}

export function getBoundingRectFromCorners(corners, width, height) {
  if (!Array.isArray(corners) || corners.length !== 4) {
    return { x: 0, y: 0, w: width, h: height };
  }
  const xs = corners.map((c) => c.x * width);
  const ys = corners.map((c) => c.y * height);
  const minX = Math.max(0, Math.floor(Math.min(...xs)));
  const maxX = Math.min(width, Math.ceil(Math.max(...xs)));
  const minY = Math.max(0, Math.floor(Math.min(...ys)));
  const maxY = Math.min(height, Math.ceil(Math.max(...ys)));
  return {
    x: minX,
    y: minY,
    w: Math.max(10, maxX - minX),
    h: Math.max(10, maxY - minY),
  };
}

// Map the destination square back onto a convex source quadrilateral.
export function perspectiveMap(points) {
  if(points.length!==4 || points.some(({x,y})=>![x,y].every(v=>v>=0 && v<=1))) throw new Error('Invalid corners.');
  points.forEach((a,i)=>{
    const b=points[(i+1)%4], c=points[(i+2)%4];
    if((b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x)<.01) throw new Error('Keep the corners clockwise and apart.');
  });
  const [a,b,c,d]=points;
  const x1=b.x-c.x, x2=d.x-c.x, x3=a.x-b.x+c.x-d.x;
  const y1=b.y-c.y, y2=d.y-c.y, y3=a.y-b.y+c.y-d.y;
  const det=x1*y2-x2*y1;
  const g=(x3*y2-x2*y3)/det, h=(x1*y3-x3*y1)/det;
  return (u,v,out)=>{
    const z=1+g*u+h*v;
    out.x=(a.x+(b.x*(1+g)-a.x)*u+(d.x*(1+h)-a.x)*v)/z;
    out.y=(a.y+(b.y*(1+g)-a.y)*u+(d.y*(1+h)-a.y)*v)/z;
    return out;
  };
}

export function rectifyScan(canvas,points) {
  const map=perspectiveMap(points);
  const {width:w,height:h}=canvas;
  const ctx=canvas.getContext('2d');
  const src=ctx.getImageData(0,0,w,h).data;
  const dist=(a,b)=>Math.hypot((a.x-b.x)*w,(a.y-b.y)*h);
  const [a,b,c,d]=points;
  const width=Math.min(1600,Math.round(Math.max(dist(a,b),dist(c,d))));
  const height=Math.min(1600,Math.round(Math.max(dist(a,d),dist(b,c))));
  if (Math.min(width,height)<2) throw new Error('Scan area too small.');
  const image=ctx.createImageData(width,height);
  const point={};
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    map(x/(width-1),y/(height-1),point);
    const sx=Math.max(0,Math.min(w-1,point.x*(w-1)));
    const sy=Math.max(0,Math.min(h-1,point.y*(h-1)));
    const left=Math.min(w-2,Math.floor(sx)), top=Math.min(h-2,Math.floor(sy));
    const fx=sx-left, fy=sy-top;
    const i=4*(top*w+left),j=i+4*w;
    for(let k=0;k<4;k++) image.data[4*(y*width+x)+k]=
      (1-fy)*((1-fx)*src[i+k]+fx*src[i+4+k])+fy*((1-fx)*src[j+k]+fx*src[j+4+k]);
  }
  canvas.width=width;
  canvas.height=height;
  ctx.putImageData(image,0,0);
}
