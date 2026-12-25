import {loadPdfJs, destroyPdfJsDocument} from './pdfJsLoader.js';

// Content is never returned as text. Keep only bounded previews and page statistics.
export const reviewBytes = 32*1024*1024;
export const maxReviewPages = 60;

export function signatureHint(bytes) {
  const decoder = new TextDecoder('latin1');
  for (let i=0;i<bytes.length;i+=65536) {
    if (/\/ByteRange\s*\[|\/(?:Type|FT)\s*\/Sig\b|\/SubFilter\s*\/(?:adbe|ETSI)/.test(
      decoder.decode(bytes.subarray(i,i+65536+80)))) return true;
  }
  return false;
}

export function pageAdvice({width,height,rotation,blank,text,large,sideways,duplicate,lowContrast}) {
  const notes=[];
  if (blank) notes.push('Possibly blank or faint. Check for pale marks before removing.');
  if (lowContrast) notes.push('Limited contrast in the preview. Check that faint numbers remain readable.');
  if (duplicate) notes.push('Possible visual duplicate of '+duplicate+'. Compare both originals.');
  if (Math.min(width,height)<180 || Math.max(width,height)>1440 || Math.max(width/height,height/width)>2.5) {
    notes.push('Unusual page dimensions. Check paper size and margins.');
  }
  if (sideways || rotation%180 || width>height) notes.push('Check orientation. Landscape or rotated content may be intentional.');
  if (!text) notes.push('No selectable text detected. This may be a scan or outlined lettering.');
  if (large) notes.push('Large embedded image detected. Inspect fine details before downsampling.');
  return {notes,advice:blank?'Review this page before compression.':text?
    'Prefer light compression to retain text.':large?'Try image compression and compare small print.':'Check scan clarity before lowering quality.'};
}

export function compareSample(data,width,height,seen,label) {
  let visible=0, darkest=255, lightest=0;
  const sample=new Uint8Array(32*32);
  for(let i=0;i<data.length;i+=4) {
    const shade=(data[i]+data[i+1]+data[i+2])/3;
    darkest=Math.min(darkest,shade);
    lightest=Math.max(lightest,shade);
    if(shade<235) visible++;
    const pixel=i/4;
    const bin=Math.floor(Math.floor(pixel/width)*32/height)*32+Math.floor(pixel%width*32/width);
    sample[bin]=Math.max(sample[bin],Math.round((255-shade)/16));
  }
  const blank=visible<width*height*.0005;
  if (blank) return {blank};
  const prior=seen.find(entry=>entry.width===width && entry.height===height &&
    entry.sample.every((v,i)=>v===sample[i]));
  if (!prior) seen.push({label,width,height,sample});
  return {blank,duplicate:prior?.label,lowContrast:lightest-darkest<90};
}

export async function drawPage(page,canvas,viewport,signal) {
  signal?.throwIfAborted();
  const task=page.render({canvasContext:canvas.getContext('2d'),viewport,background:'white'});
  const cancel=()=>task.cancel();
  signal?.addEventListener('abort',cancel,{once:true});
  try { await task.promise; }
  finally { signal?.removeEventListener('abort',cancel); signal?.throwIfAborted(); }
}

async function reviewPage(page,OPS,signal,seen,label) {
  const canvas=document.createElement('canvas');
  try {
    const {width,height}=page.getViewport({scale:1});
    if (![width,height].every(n=>Number.isFinite(n)&&n>0)) throw new Error('Invalid page dimensions.');
    const viewport=page.getViewport({scale:Math.min(2,480/Math.max(width,height))});
    canvas.width=Math.max(1,Math.ceil(viewport.width));
    canvas.height=Math.max(1,Math.ceil(viewport.height));
    const content=await page.getTextContent();
    const glyphs=content.items.filter(t=>t.str?.trim());
    const vertical=glyphs.filter(t=>Math.abs(t.transform[1])>Math.abs(t.transform[0])).length;
    signal?.throwIfAborted();
    const ops=await page.getOperatorList();
    const large=ops.fnArray.some((fn,i)=>{
      const a=ops.argsArray[i];
      return (fn===OPS.paintImageXObject && a[1]*a[2]>=2000000) ||
        (fn===OPS.paintInlineImageXObject && a[0]?.width*a[0]?.height>=2000000);
    });
    await drawPage(page,canvas,viewport,signal);
    const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height);
    const result={label,width:Math.round(width),height:Math.round(height),rotation:page.rotate,
      text:glyphs.length>0,sideways:vertical>glyphs.length/2,large,
      ...compareSample(pixels.data,canvas.width,canvas.height,seen,label)};
    return {...result,...pageAdvice(result),preview:canvas.toDataURL('image/jpeg',.88)};
  } finally {canvas.width=canvas.height=0; page.cleanup();}
}

export async function inspectPdfs(files,{signal,password='',onProgress}={}) {
  if (!files.length || files.reduce((n,f)=>n+f.size,0)>reviewBytes) throw new Error('Review up to 32 MB at a time.');
  const pdfjs=await loadPdfJs();
  const seen=[],reports=[];
  let budget=maxReviewPages;
  for (const [i,file] of files.entries()) {
    signal?.throwIfAborted();
    if (!budget) break;
    const report={number:i+1,size:file.size,pages:[]};
    reports.push(report);
    let doc,task;
    const abort=()=>{task?.destroy().catch(()=>{});};
    try {
      const bytes=new Uint8Array(await file.arrayBuffer());
      signal?.throwIfAborted();
      const ascii=new TextDecoder('latin1');
      if (!ascii.decode(bytes.subarray(0,1024)).includes('%PDF-')) throw new Error('Missing PDF header.');
      report.signature=signatureHint(bytes);
      report.incomplete=!ascii.decode(bytes.subarray(-2048)).includes('%%EOF');
      task=pdfjs.getDocument({data:bytes,password:password||undefined,stopAtErrors:true,
        isEvalSupported:false,maxImageSize:16000000});
      signal?.addEventListener('abort',abort,{once:true});
      doc=await task.promise;
      report.count=doc.numPages;
      report.protected=Boolean(await doc.getPermissions());
      const fields=await doc.getFieldObjects();
      report.signature ||= Object.values(fields||{}).some(group=>group.some(f=>f.type==='signature'));
      for(let p=1;p<=doc.numPages && budget;p++) {
        signal?.throwIfAborted();
        const label=(files.length>1?'File '+(i+1)+', ':'')+'page '+p;
        onProgress?.(label);
        report.pages.push(await reviewPage(await doc.getPage(p),pdfjs.OPS,signal,seen,label));
        budget--;
      }
    } catch(error) {
      signal?.throwIfAborted();
      if (error.name==='PasswordException') {
        report.protected=true;
        report.error=password?'Password rejected. Check the document password.':'Password protected. Open only with authorization and the correct password.';
      } else report.error='Unreadable or malformed PDF, or unsupported page content. Try the original export.';
    } finally {
      signal?.removeEventListener('abort',abort);
      await destroyPdfJsDocument(doc,task);
    }
  }
  signal?.throwIfAborted();
  return reports;
}
