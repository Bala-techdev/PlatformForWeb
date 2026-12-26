import {expect,it,vi} from 'vitest';
import {byteRange,printEstimate,liveOnly,inkLossRisk} from '../utils/imageReview.js';
import {compressCanvasToTargetKb,applyNameAndDateStamp} from '../utils/imageProcessor.js';
import {evaluatePhotoAgainstExam} from '../utils/photoChecker.js';
import {buildCustomPresetQuery,parseCustomPresetQuery} from '../utils/customPresetQuery.js';
import {calculatePhotoSheetLayout} from '../utils/pdfProcessor.js';

it('applies inclusive integer byte bounds without rounding KB',async()=>{
  expect(byteRange(1.0001,2.0009)).toEqual([1025,2048]);
  for (const size of [1024,1025,2048,2049]) {
    const output=await compressCanvasToTargetKb({},{
      minKB:1.0001,maxKB:2.0009,encoder:async()=>new Blob([new Uint8Array(size)]),
    });
    expect(output.inRange).toBe(size>=1025 && size<=2048);
  }
  expect(()=>byteRange(1.0001,1.0002)).toThrow();
  expect(()=>byteRange(0,Infinity)).toThrow();
});

it('shares fractional settings without personal information',()=>{
  const settings={widthPx:210,heightPx:280,minKB:20.1,maxKB:50.2,outputFormat:'PNG',dpi:300};
  const query=buildCustomPresetQuery({...settings,file:'secret',candidateName:'secret',dateText:'secret'});
  expect(query).not.toContain('secret');
  expect(parseCustomPresetQuery(query)).toEqual(settings);
});

it('flags one pixel, one byte, blur, lighting and border issues',()=>{
  const report=evaluatePhotoAgainstExam({width:275,height:354,sizeKB:50+1/1024,isJpeg:true,
    laplacianVariance:0,meanBrightness:45,contrastStdDev:40,shadowRisk:true,isLightBackground:true});
  expect(report.checks.filter(c=>!c.pass).map(c=>c.id)).toEqual(expect.arrayContaining(['dimensions','kb','blur','lighting','background']));
});

it('fits the entire name and date or reports an illegible strip',()=>{
  const ctx={save:vi.fn(),restore:vi.fn(),fillRect:vi.fn(),fillText:vi.fn(),
    measureText(text){return {width:text.length*Number(this.font.match(/(\d+)px/)[1])*.65};}};
  const stamp={enabled:true,candidateName:'A VERY LONG SYNTHETIC NAME FOR A TEST',dateText:'01-01-2025',fontSizePx:24};
  applyNameAndDateStamp(ctx,276,354,stamp);
  expect(ctx.fillText.mock.calls.map(call=>call[0])).toEqual([stamp.candidateName,stamp.dateText]);
  expect(()=>applyNameAndDateStamp(ctx,80,354,stamp)).toThrow(/legibly/);
});

it('computes print costs from the better orientation and rejects invalid assumptions',()=>{
  const capacities=['portrait','landscape'].map(orientation=>calculatePhotoSheetLayout({orientation}).perSheetCapacity);
  const best=Math.max(...capacities);
  expect(printEstimate(best+1,best,12.5,5)).toEqual({sheets:2,total:30});
  expect(printEstimate(2,0,10,0)).toBeNull();
  expect(printEstimate(2,1,-10,0)).toBeNull();
});

it('keeps live-only photo slots out of file upload workflows',()=>{
  for (const slug of ['ssc-cgl','ssc-gd','rrb-group-d','rrb-ntpc']) expect(liveOnly(slug)).toBe(true);
  expect(liveOnly('sbi')).toBe(false);
});

it('warns when dark marks disappear without changing any pixels',()=>{
  const before={data:new Uint8ClampedArray([40,40,40,255,80,80,80,255])};
  const after={data:new Uint8ClampedArray([40,40,40,255,255,255,255,0])};
  expect(inkLossRisk(before,after)).toBe(true);
  expect(inkLossRisk(before,before)).toBe(false);
  expect(after.data[7]).toBe(0);
});
