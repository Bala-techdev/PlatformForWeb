import {it, expect, vi} from 'vitest';
import {recipes, validateSteps, encodeRecipe, decodeRecipe} from '../utils/flow/recipes.js';
import {processPipeline, runPipelineQueue} from '../utils/flow/pipeline.js';
import {inspectFile, fixFile} from '../utils/smartFix/process.js';

vi.mock('../utils/smartFix/process.js',()=>({inspectFile:vi.fn(),fixFile:vi.fn()}));

it('round trips only the eight built-in configurations',()=>{
  expect(recipes).toHaveLength(8);
  for (const [,steps] of recipes) expect(decodeRecipe(encodeRecipe(steps))).toEqual(steps);
});

it('rejects unknown operations, injected properties, malformed settings and incompatible chains',()=>{
  for (const step of [{op:'eval'},{op:'constructor'},{op:'clean',file:'private'},
    {op:'resize',width:4096,height:4096},{op:'convert',format:'svg'},
    {op:'compress',maxKB:'1'},{op:'limit',maxKB:-5},{op:'limit',maxKB:1.5}]) {
    expect(()=>decodeRecipe(JSON.stringify({version:1,steps:[step]}))).toThrow();
  }
  for (const json of ['{',' '.repeat(4097),'{"version":2,"steps":[{"op":"clean"}]}',
    '{"version":1,"steps":[{"op":"paper"}],"__proto__":{}}']) expect(()=>decodeRecipe(json)).toThrow();
  for (const chain of [[],Array(11).fill({op:'clean'}),[{op:'paper'},{op:'clean'}]]) {
    expect(()=>validateSteps(chain)).toThrow();
  }
});

const inputs = [{id:'a',file:'bad'},{id:'b',file:'ok',status:'done'}];
const image = {format:'png',file:{size:300}};
it('feeds each actual result into the next step and isolates failures',async()=>{
  const first = {...image,format:'webp'};
  inspectFile.mockRejectedValueOnce(new Error('Unreadable')).mockResolvedValueOnce(image);
  fixFile.mockResolvedValueOnce(first).mockResolvedValueOnce(first);
  const rows = {};
  await runPipelineQueue(inputs,recipes[4][1],new AbortController().signal,(id,row)=>rows[id]=row);
  expect(fixFile.mock.calls[1][0]).toBe(first);
  expect(rows.a.error).toBe('Unreadable');
  expect(rows.b.output.final).toBe(first);
  expect(rows.b.progress).toBe(100);
});

it('discards active and pending outputs when cancelled',async()=>{
  const controller = new AbortController();
  inspectFile.mockResolvedValueOnce(image);
  fixFile.mockImplementationOnce(()=>{controller.abort(); return image;});
  const rows = {};
  await runPipelineQueue(inputs,recipes[4][1],controller.signal,(id,row)=>rows[id]=row);
  for (const id of ['a','b']) {
    expect(rows[id].status).toBe('cancelled');
    expect(rows[id].output).toBeUndefined();
  }
});

it('rejects unmet constraints and actual oversized bytes',async()=>{
  for (const output of [{failed:true},{file:{size:1025}}]) {
    inspectFile.mockResolvedValueOnce(image);
    fixFile.mockResolvedValueOnce(output);
    await expect(processPipeline('file',[{op:'limit',maxKB:1}],{
      signal:new AbortController().signal,onProgress:vi.fn(),
    })).rejects.toThrow(/Step 1.*Target unmet/);
  }
});
