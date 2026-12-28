import {useEffect,useState} from 'react';
import {EXAMS} from '../data/exams.js';
import verifiedRulesData from '../data/verifiedRules.json';
import {getSlotSafeMode} from '../utils/examSafeMode.js';
import {processImageToTargetJpg} from '../utils/imageProcessor.js';
import {verifyImage} from '../utils/imageReview.js';
import {buildOutputZip} from '../utils/batchExport.js';
import {triggerBlobDownload} from '../utils/download.js';
import {createLocalWorkspace} from '../utils/localTask.js';
import {LocalImage} from './ImageReview.jsx';
import { useCopy } from '../locales/useCopy.js';

// Safe mode: only surface exam photo presets whose rules are authoritatively verified.
const choices = EXAMS.filter(e=>['sbi','lic','gate','trb','tnusrb'].includes(e.slug))
  .map(e=>({...e,slot:e.slots.find(s=>s.documentType==='photo')}))
  .filter(({slug,slot})=>slot && !slot.requiresNameDate && slot.outputFormat==='JPG' && getSlotSafeMode(slug,slot,verifiedRulesData).allowAutoPrefill);

export default function ExamPhotoExport({source}) {
  const tr = useCopy();
  const [workspace] = useState(createLocalWorkspace);
  const [selected,setSelected] = useState([]);
  const [rows,setRows] = useState([]);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  useEffect(()=>workspace.reset,[workspace]);
  const completed = rows.filter(row=>row.blob);
  async function generate() {
    const {signal} = workspace;
    setRows([]);
    setBusy(true);
    setError('');
    for (const {slug,name,slot} of choices.filter(e=>selected.includes(e.slug))) {
      if (signal.aborted) return;
      const {widthPx:w,heightPx:h,minKB,maxKB,dpi} = slot;
      const scale = Math.min(source.width/w,source.height/h);
      const width = Math.round(w*scale), height = Math.round(h*scale);
      try {
        const result = await processImageToTargetJpg({
          imageSrc:source.previewUrl,targetWidthPx:w,targetHeightPx:h,minKB,maxKB,dpi,
          cropAreaPixels:{width,height,x:(source.width-width)/2,y:(source.height-height)/2},
        });
        result.canvas.width = result.canvas.height = 0;
        await verifyImage(result.blob,'jpeg',w,h);
        if (!result.inRange) throw new Error(result.message);
        if (!signal.aborted) setRows(prev=>[...prev,{name,blob:result.blob,filename:slug+'-photo.jpg'}]);
      } catch (err) {
        if (!signal.aborted) setRows(prev=>[...prev,{name,error:err.message}]);
      }
    }
    if (!signal.aborted) setBusy(false);
  }
  async function download() {
    const {signal} = workspace;
    setBusy(true);
    try {
      const zip = await buildOutputZip(completed);
      if (!signal.aborted) triggerBlobDownload(zip,'exam-photos.zip');
    } catch { if (!signal.aborted) setError(tr('ZIP unavailable. Download individual copies.')); }
    finally { if (!signal.aborted) setBusy(false); }
  }
  return <details className="mt-5 rounded-xl border p-4 text-sm">
    <summary className="cursor-pointer font-semibold">{tr('One photo for multiple exams')}</summary>
    {!choices.length ? (
      <p className="my-3 text-xs text-slate-600 dark:text-slate-300">
        {tr('Multi-exam auto-presets are paused in F4 safe mode until exam notification rules are authoritatively verified. Enter your required dimensions and KB limits manually above to prepare each copy accurately.')}
      </p>
    ) : (
    <>
    <p className="my-3">{tr('Verified upload presets only. Live capture must happen on the official portal. Each copy centre-crops the original independently, ignoring editor adjustments and stamps. Review every crop.')}</p>
    <fieldset disabled={busy}>
      <legend>{tr('Select verified upload presets')}</legend>
      {choices.map(({name,slug,slot})=><label className="flex min-h-11 items-center gap-2" key={slug}>
        <input type="checkbox" checked={selected.includes(slug)} onChange={e=>{
          setRows([]);
          setSelected(e.target.checked?[...selected,slug]:selected.filter(id=>id!==slug));
        }}/>
        {name} · {slot.widthPx} × {slot.heightPx} · {slot.minKB}–{slot.maxKB} KB
      </label>)}
      <button type="button" className="min-h-11 rounded-lg bg-indigo-700 px-4 text-white disabled:opacity-60" disabled={!selected.length} onClick={generate}>{tr('Prepare exam photos')}</button>
    </fieldset>
    <p role="status">{busy ? tr('Preparing…') : tr(error)}</p>
    <div className="grid gap-3 sm:grid-cols-2">{rows.map(row=><div key={row.name}>{row.name}
      {row.blob ? <><LocalImage blob={row.blob} alt={tr('{name} crop', { name: row.name })}/><button className="min-h-11 underline" type="button" onClick={()=>triggerBlobDownload(row.blob,row.filename)}>{tr('Download {bytes} bytes', { bytes: row.blob.size })}</button></> : <p>{tr(row.error)}</p>}
    </div>)}</div>
    {!!completed.length && <button type="button" className="min-h-11 underline" disabled={busy} onClick={download}>{tr('Download checked photos ZIP ({count})', { count: completed.length })}</button>}
    </>
    )}
  </details>;
}
