export const operations = {
  convert: { label: 'Convert image', format: 'jpeg' },
  resize: { label: 'Centre crop & resize', width: 200, height: 230 },
  clean: { label: 'Clean signature on white' },
  limit: { label: 'Limit image size', maxKB: 100 },
  paper: { label: 'Image to A4 PDF' },
  compress: { label: 'Limit PDF size', maxKB: 500 },
};
export function makeStep(op) {
  const { label, ...settings } = operations[op];
  return { op, ...settings };
}
const jpeg = makeStep('convert');
const web = { op: 'convert', format: 'webp' };
const pdf = makeStep('paper');
const limit = maxKB => ({ op: 'limit', maxKB });
export const recipes = [
  ['College admission documents', [pdf, makeStep('compress')]],
  ['Government exam photograph', [makeStep('resize'), jpeg, limit(50)]],
  ['Signature preparation', [makeStep('clean'), jpeg, limit(50)]],
  ['Marksheet PDF compression', [makeStep('compress')]],
  ['Website image optimization', [web, limit(200)]],
  ['Receipt scanning', [jpeg, limit(300), pdf]],
  ['Batch image conversion', [web]],
  ['Multiple exam photo preparation', [jpeg, { op:'resize', width:300, height:400 }, limit(100)]],
];

function requireValid(ok, message = 'Invalid recipe. Use a version 1 Flow JSON export.') {
  if (!ok) throw new Error(message);
}
function exact(value, keys) {
  requireValid(value && Object.getPrototypeOf(value) === Object.prototype &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value,key)));
}
export function validateSteps(steps) {
  requireValid(Array.isArray(steps) && steps.length >= 1 && steps.length <= 10, 'Choose 1–10 steps.');
  let kind;
  steps.forEach((step,i) => {
    requireValid(typeof step?.op === 'string' && Object.hasOwn(operations,step.op));
    exact(step,Object.keys(makeStep(step.op)));
    const input = step.op === 'compress' ? 'pdf' : 'image';
    requireValid(!kind || kind === input, 'Step ' + (i+1) + ' requires ' + input + ' input.');
    kind = step.op === 'paper' ? 'pdf' : input;
    if ('format' in step) requireValid(['jpeg','png','webp'].includes(step.format));
    for (const key of ['width','height','maxKB']) {
      if (key in step) {
        const max = key === 'maxKB' ? 12288 : 4096;
        requireValid(Number.isInteger(step[key]) && step[key] > 0 && step[key] <= max,
          'Step ' + (i+1) + ': enter ' + key + ' from 1 to ' + max + '.');
      }
    }
    requireValid(!(step.width * step.height > 6000000), 'Resize to 6 megapixels or less.');
  });
  return steps[0].op === 'compress' ? 'pdf' : 'image';
}
export function encodeRecipe(steps) {
  validateSteps(steps);
  return JSON.stringify({version:1,steps});
}
export function decodeRecipe(text) {
  requireValid(typeof text === 'string' && text.length <= 4096);
  const value = JSON.parse(text);
  exact(value,['version','steps']);
  requireValid(value.version === 1);
  validateSteps(value.steps);
  return value.steps;
}
