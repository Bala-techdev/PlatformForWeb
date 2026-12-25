import {it,expect} from 'vitest';
import {PDFDocument,degrees} from 'pdf-lib';
import {signatureHint,compareSample,pageAdvice,inspectPdfs,reviewBytes} from '../utils/pdfHealth.js';
import {addPageNumbersToPdf,addWatermarkToPdf,strictPages,unlockPdfDocument} from '../utils/pdfCompressorEngine.js';
import {assertPdfCopy} from '../utils/pdfProcessor.js';
import {perspectiveMap} from '../utils/documentScanner.js';

it('warns on possible signature dictionaries including split markers',()=>{
  const encode=value=>new TextEncoder().encode(value);
  expect(signatureHint(encode(' '.repeat(65531)+'/ByteRange [0 124]'))).toBe(true);
  expect(signatureHint(encode('/FT /Sig'))).toBe(true);
  expect(signatureHint(encode('/Type /Page'))).toBe(false);
});
it('separates near blank and duplicate previews without retaining content',()=>{
  const seen=[];
  const pixels=new Uint8Array(128*128*4).fill(255);
  expect(compareSample(pixels,128,128,seen,'1').blank).toBe(true);
  pixels.fill(30,0,128*4);
  compareSample(pixels,128,128,seen,'2');
  expect(compareSample(pixels,128,128,seen,'3').duplicate).toBe('2');
  expect(seen[0].sample.length).toBe(1024);
  expect(pageAdvice({width:12,height:400,rotation:90,text:false,large:true}).notes.length).toBe(4);
});
it('bounds memory before reading a large file and requires a password',async()=>{
  await expect(inspectPdfs([{size:reviewBytes+1}])).rejects.toThrow(/32 MB/);
  await expect(unlockPdfDocument(new Uint8Array())).rejects.toThrow(/password/);
});
it('rejects partial page ranges rather than silently skipping mistakes',()=>{
  expect(strictPages('1,3-4,3',4)).toEqual([1,3,4]);
  for(const raw of ['1-3,5','1x','2-','0','1,,3']) expect(()=>strictPages(raw,4)).toThrow();
});
it('preserves skipped pages, crop rotation and page count in downloaded copies',async()=>{
  const doc=await PDFDocument.create();
  for(let i=0;i<4;i++)doc.addPage([300+i*30,400]);
  doc.getPage(1).setRotation(degrees(90));
  const original=await doc.save();
  const numbered=await addPageNumbersToPdf(original,{skipFirstPage:true,exclude:'3'});
  const check=await PDFDocument.load(numbered);
  expect(check.getPages().map(p=>!!p.node.Contents())).toEqual([false,true,false,true]);
  expect(check.getPage(1).getRotation().angle).toBe(90);
  const marked=await addWatermarkToPdf(numbered,{text:'FOR VERIFICATION ONLY',placement:'footer'});
  expect((await assertPdfCopy(marked,4)).sizeBytes).toBe(marked.length);
  await expect(assertPdfCopy(marked,5)).rejects.toThrow();
  await expect(addPageNumbersToPdf(original,{exclude:'1-4'})).rejects.toThrow();
  expect((await PDFDocument.load(original)).getPages().every(p=>!p.node.Contents())).toBe(true);
});
it('maps each paper corner and rejects crossed outlines',()=>{
  const points=[{x:.1,y:.1},{x:.8,y:0},{x:1,y:1},{x:0,y:.9}];
  const project=perspectiveMap(points);
  [[0,0],[1,0],[1,1],[0,1]].forEach(([u,v],i)=>{
    const q=project(u,v,{});
    expect(q.x).toBeCloseTo(points[i].x);
    expect(q.y).toBeCloseTo(points[i].y);
  });
  expect(()=>perspectiveMap([points[0],points[2],points[1],points[3]])).toThrow();
});
