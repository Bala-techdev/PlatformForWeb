import { expect, it, vi } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { pdfFixture } from './fixtures/smartFix.js';
import { parseRequirements, validateRequirements } from '../utils/smartFix/requirements.js';
import { checkDimensions, imagePlan, planFix, reportFor } from '../utils/smartFix/report.js';
import { checkPdfBudget, fixFile, imageHeader, inspectFile } from '../utils/smartFix/process.js';
import { offerFile, takeFile } from '../utils/smartFix/handoff.js';
import { runLocalTask } from '../utils/localTask.js';

const parse = text => parseRequirements(text).values;
const photo = { format: 'png', size: 50 * 1024 + 1, width: 800, height: 600, background: 'Light corners' };

it.each([
  ['File must be between 20 KB and 50 KB.', { minKB:'20', maxKB:'50' }],
  ['Photograph must be JPG and 200 x 230 pixels.', { format:'jpeg', subject:'photograph', width:'200', height:'230' }],
  ['PDF should not exceed 500 KB.', { format:'pdf', maxKB:'500', pages:'' }],
  ['My signature background is grey.', { subject:'signature', background:'' }],
  ['Minimum 0.5 MB, maximum 2 MB', { minKB:'512', maxKB:'2048' }],
  ['max 1 MB minimum 20 KB', { minKB:'20', maxKB:'1024' }],
  ['Width: 200px height: 230px', { width:'200', height:'230' }],
  ['20–50 KB, JPEG 300 DPI, ratio 3:4', { minKB:'20', maxKB:'50', format:'jpeg', dpi:'300', ratio:'3:4' }],
  ['signature with transparent background, PNG', { subject:'signature', background:'transparent', format:'png' }],
  ['PDF at most 3 pages', { pages:'3', pageRule:'max' }],
  ['Single-page PDF', { pages:'1', pageRule:'exact' }],
  ['WebP between 100 KB and 1 MB', { format:'webp', minKB:'100', maxKB:'1024' }],
])('extracts only explicit constraints from %s', (request, expected) => {
  expect(parse(request)).toMatchObject(expected);
});

it('leaves ambiguous, conflicting and unsupported instructions for review', () => {
  for (const text of ['100 KB','20 KB and 50 KB','35 x 45 mm','no JPEG','blue background','at least 300 dpi','-20 KB']) {
    const result = parseRequirements(text);
    expect(result.warnings.length).toBeGreaterThan(0);
    expect(result.values).toMatchObject({ minKB:'', maxKB:'', width:'', dpi:'', format:'' });
  }
  const result = parseRequirements('PNG or JPG. Max 50 KB. Maximum 20 KB.');
  expect(result.conflicts).toEqual(['format','maxKB']);
  expect(result.values).toMatchObject({ format:'', maxKB:'' });
});

it('checks exact exported bytes including strict bounds and unknown visual results', () => {
  const r = parse('Photograph under 50 KB');
  const rows = reportFor(r,photo,{ ...photo, size:51199 });
  expect(rows.find(row => row.name.startsWith('Maximum'))).toMatchObject({ originalStatus:'fail', status:'pass' });
  expect(rows.find(row => row.name.startsWith('Content')).status).toBe('unknown');
  expect(rows.find(row => row.name.startsWith('Background')).status).toBe('warning');
  expect(reportFor(r,{ ...photo, size:51200 }).some(row => row.status === 'fail')).toBe(true);
});

it('rejects incompatible constraints and impossible sizes', () => {
  for (const text of ['minimum 1 MB maximum 20 KB', 'JPEG transparent background','PDF 200x230 px','200x230 px 1:1','0 pages']) {
    expect(validateRequirements(parse(text)).length).toBeGreaterThan(0);
  }
  expect(planFix(photo,parse('WebP 300 DPI')).errors.length).toBeGreaterThan(0);
  expect(planFix({format:'pdf',pages:2,size:999},parse('PDF 1 page')).errors).toHaveLength(1);
});

it('plans a centred crop without silently stretching the subject', () => {
  expect(imagePlan(photo,parse('1:1'))).toMatchObject({width:600,height:600,crop:{wPct:75,xPct:12.5}});
  expect(imagePlan(photo,parse('width 400 px'))).toMatchObject({width:400,height:300,crop:null});
  expect(() => imagePlan(photo,parse('width 201 px 4:3'))).toThrow(/whole-pixel/);
});

it('checks mobile resource limits before canvas allocation', async () => {
  expect(() => checkDimensions(3000,3000)).toThrow(/6 megapixels/);
  expect(() => checkDimensions(5000,10)).toThrow(/4096/);
  expect(() => checkPdfBudget(Array(21).fill({width:100,height:100}))).toThrow(/20/);
  expect(() => checkPdfBudget(Array(5).fill({width:1500,height:1500}))).toThrow(/mobile/);
  await expect(inspectFile({ size: 13*1024*1024 },{})).rejects.toThrow(/12 MB/);
});

it('rejects invalid headers and truncated files even with trusted extensions', async () => {
  await expect(inspectFile(new File(['fake'],'a.jpg',{type:'image/jpeg'}),{})).rejects.toThrow(/readable/);
  await expect(inspectFile(new File([Uint8Array.from([255,216,255,0])],'a.jpg'),{})).rejects.toThrow(/dimensions/);
  await expect(inspectFile(new File(['%PDF-broken'],'a.pdf'),{})).rejects.toThrow();
  expect(() => imageHeader(new Uint8Array(32),'webp')).toThrow(/WebP/);
});

it('opens synthetic PDFs and rejects unsafe page geometry before rendering', async () => {
  const bytes = await pdfFixture(2,4000,5000);
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
  await expect(inspectFile(new File([bytes],'large.pdf'),{})).rejects.toThrow(/dimensions/);
});

it('requires consent and discards cancelled transformations', async () => {
  const req = parse('JPEG 200 x 230 pixels');
  await expect(fixFile(photo,req,{confirmed:false},{})).rejects.toThrow(/Confirm/);
  const controller = new AbortController();
  controller.abort();
  const task = vi.fn(args => fixFile(photo,req,{confirmed:true},args));
  const result = await runLocalTask(task,{ signal:controller.signal });
  expect(result.status).toBe('cancelled');
  expect(task).not.toHaveBeenCalled();
});

it('transfers only once to the selected destination and expires unused offers', () => {
  vi.useFakeTimers();
  try {
    const file = new File(['synthetic'],'sample.png');
    const token = offerFile(file,'upsc');
    expect(takeFile(token,'tnpsc')).toBeNull();
    expect(takeFile(token,'upsc')).toBe(file);
    expect(takeFile(token,'upsc')).toBeNull();
    const later = offerFile(file,'smart-fix');
    vi.advanceTimersByTime(31000);
    expect(takeFile(later,'smart-fix')).toBeNull();
  } finally { vi.useRealTimers(); }
});
