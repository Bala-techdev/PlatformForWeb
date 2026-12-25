import { validateSteps, operations } from './recipes.js';
import { emptyRequirements } from '../smartFix/requirements.js';
import { fixFile, inspectFile } from '../smartFix/process.js';
import { runFlowBatchQueue } from './batchFlowEngine.js';

async function transform(source, step, task) {
  const clean = step.op === 'clean';
  const requirements = { ...emptyRequirements };
  if (clean) Object.assign(requirements,{subject:'signature',background:'white'});
  if (step.op === 'paper' || step.op === 'convert') requirements.format = step.format || 'jpeg';
  if (step.op === 'resize') Object.assign(requirements,{width:String(step.width),height:String(step.height)});
  if (step.maxKB) requirements.maxKB = String(step.maxKB);
  const result = await fixFile(source, requirements, {clean,confirmed:true}, task);
  task.signal.throwIfAborted();
  if (result.failed || (step.maxKB && result.file.size > step.maxKB * 1024)) {
    throw new Error('Target unmet. Adjust the settings or choose a different input.');
  }
  if (step.op !== 'paper') return result;
  const { assembleA4PdfFromJpegs } = await import('../pdfProcessor.js');
  const jpegBytes = new Uint8Array(await result.file.arrayBuffer());
  task.signal.throwIfAborted();
  const { pdfBytes } = await assembleA4PdfFromJpegs([{jpegBytes}]);
  const pdf = await inspectFile(new File([pdfBytes],'flow.pdf',{type:'application/pdf'}),task,1);
  if (pdf.format !== 'pdf' || pdf.pages !== 1) throw new Error('Could not verify the exported PDF.');
  return pdf;
}

export async function processPipeline(file, steps, {signal,onProgress}) {
  const kind = validateSteps(steps);
  const original = await inspectFile(file,{signal});
  if ((original.format === 'pdf' ? 'pdf' : 'image') !== kind) throw new Error('This recipe requires ' + kind + ' input.');
  let current = original;
  for (const [i,step] of steps.entries()) {
    signal.throwIfAborted();
    const report = percent => onProgress((1+i+percent/100)*100/(steps.length+1));
    report(0);
    try {
      current = await transform(current,step,{signal,onProgress:report});
    } catch (error) {
      signal.throwIfAborted();
      throw new Error('Step ' + (i+1) + ' · ' + operations[step.op].label + ': ' + error.message);
    }
  }
  signal.throwIfAborted();
  return {original,final:current};
}

// Serial processing bounds decoder memory. A failed input never blocks its neighbours.
export async function runPipelineQueue(items, steps, signal, update) {
  validateSteps(steps);
  // Ignore legacy queue results and controllers. Each run owns its own signal.
  const inputs = items.map(({id,file}) => ({id,file}));
  const results = await runFlowBatchQueue(inputs,
    ({file},task) => processPipeline(file,steps,task),
    {signal, concurrency:1, onItemUpdate:update});
  if (signal.aborted) {
    inputs.forEach(({id},i) => {
      if (!results[i]) update(id,{status:'cancelled',progress:0,error:'Cancelled before processing.'});
    });
  }
}
