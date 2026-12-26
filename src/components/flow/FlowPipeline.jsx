import { beginMeasurement } from '../../utils/analytics.js';
import { customerStorage } from '../../utils/customerSession.js';
import {useEffect, useState} from 'react';
import {operations, recipes, makeStep, validateSteps, encodeRecipe, decodeRecipe} from '../../utils/flow/recipes.js';
import {runPipelineQueue} from '../../utils/flow/pipeline.js';
import {createLocalWorkspace} from '../../utils/localTask.js';
import {buildOutputZip} from '../../utils/batchExport.js';
import {triggerBlobDownload} from '../../utils/download.js';
import {formatBytesCompact} from '../../utils/fileMetrics.js';
import {SendFile} from './SendFile.jsx';
import './pipeline.css';

function Preview({info, label}) {
  const [url,setUrl] = useState('');
  useEffect(() => {
    if (info.preview) return;
    const src = URL.createObjectURL(info.file);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  },[info]);
  return <figure>
    <img src={info.preview || url || undefined} alt={label} loading="lazy" />
    <figcaption>{label} · {info.format.toUpperCase()} · {formatBytesCompact(info.size)} · {info.pages ? info.pages+' pages (first shown)' : info.width+' × '+info.height}</figcaption>
  </figure>;
}

function Step({step,index,count,edit,move,remove}) {
  return <li draggable onDragStart={e=>e.dataTransfer.setData('application/x-flow-index',String(index))}
    onDragOver={e=>e.preventDefault()} onDrop={e=>{
      e.preventDefault();
      const from = e.dataTransfer.getData('application/x-flow-index');
      if (/^[0-9]$/.test(from) && Number(from)<count) move(Number(from),index);
    }}>
    <strong>⠿ {index+1}. {operations[step.op].label}</strong>
    {step.format && <label>Format <select value={step.format} onChange={e=>edit({format:e.target.value})}>
      <option value="jpeg">JPEG</option><option value="png">PNG</option><option value="webp">WebP</option>
    </select></label>}
    {['width','height','maxKB'].filter(k=>k in step).map(k=><label key={k}>
      {k==='maxKB'?'Maximum KB':k+' (px)'} <input type="number" min="1" value={step[k] || ''} onChange={e=>edit({[k]:Number(e.target.value)})}/>
    </label>)}
    <button disabled={!index} onClick={()=>move(index,index-1)}>Up</button>
    <button disabled={index===count-1} onClick={()=>move(index,index+1)}>Down</button>
    <button onClick={remove}>Remove</button>
  </li>;
}

function outputName(file,index) {
  return 'flow-'+(index+1)+'.'+file.name.split('.').pop();
}

export function FlowPipeline({queue,shared,visible,pdfInput}) {
  const start = recipes[pdfInput ? 3 : 4][1];
  const [workspace] = useState(createLocalWorkspace);
  const [steps,setSteps] = useState(start);
  const [history,setHistory] = useState([]);
  const [slot,setSlot] = useState('1');
  const [message,setMessage] = useState('');
  const [link,setLink] = useState('');
  const [rows,setRows] = useState({});
  const [activity,setActivity] = useState('');
  const busy = Boolean(activity);
  const [operation,setOperation] = useState('convert');
  const key = 'formzilo.flow.v1.'+slot;
  const ids = queue.map(item=>item.id).join(',');
  useEffect(()=>workspace.reset,[workspace]);
  useEffect(()=>{
    workspace.reset();
    setRows({});
    setActivity('');
  },[ids,workspace]);
  useEffect(()=>{
    if (!shared) return;
    try {
      const next = decodeRecipe(decodeURIComponent(shared));
      workspace.reset();
      setActivity('');
      setHistory([]);
      setRows({});
      setLink('');
      setSteps(next);
      setMessage('Shared recipe loaded. Review before running.');
    } catch { setMessage('Invalid shared recipe. No steps imported.'); }
  },[shared,workspace]);

  let problem,kind;
  try { kind = validateSteps(steps); } catch (error) { problem = error.message; }
  const failed = queue.filter(({id})=>['error','cancelled'].includes(rows[id]?.status));
  const outputs = queue.flatMap(({id},index)=>{
    const file = rows[id]?.output?.final.file;
    return file ? [{blob:file,filename:outputName(file,index)}] : [];
  });
  const zipTooLarge = outputs.reduce((total,item)=>total+item.blob.size,0)>32*1024*1024;
  function change(next,undo=false) {
    if (busy) return;
    setHistory(undo ? history.slice(0,-1) : [...history.slice(-19),steps]);
    setSteps(next);
    setRows({});
    setLink('');
    setMessage('');
  }
  function move(from,to) {
    const next = steps.slice();
    next.splice(to,0,next.splice(from,1)[0]);
    change(next);
  }
  async function storage(action,file) {
    try {
      if (action==='save') customerStorage().setItem(key,encodeRecipe(steps));
      if (action==='delete') customerStorage().removeItem(key);
      if (action==='load') change(decodeRecipe(customerStorage().getItem(key)));
      if (action==='import') {
        if (!file || file.size>4096) throw new Error();
        const {signal} = workspace;
        setActivity('import');
        try {
          const next = decodeRecipe(await file.text());
          if (signal.aborted) return;
          change(next);
        } finally { if (!signal.aborted) setActivity(''); }
      }
      setMessage({save:'Recipe saved locally.',delete:'Slot cleared.',load:'Recipe loaded.',import:'Recipe imported.'}[action]);
    } catch { setMessage('Cannot '+action+' recipe. Check the slot, browser storage or version 1 JSON (4 KB maximum).'); }
  }
  async function run(items) {
    const {signal:lifetime} = workspace;
    const controller = workspace.begin('pipeline');
    const measure = beginMeasurement('workflow_started', '/flow');
    const completed = new Set();
    setActivity('run');
    setMessage('');
    function update(id,row) {
      if (row.output?.final?.file) completed.add(id);
      if (!lifetime.aborted) setRows(prev=>({...prev,[id]:row}));
    }
    items.forEach(({id})=>update(id,{status:'waiting',progress:0}));
    try {
      await runPipelineQueue(items,steps,controller.signal,update);
      if (!controller.signal.aborted && !lifetime.aborted) {
        measure('workflow_completed', { outcome: completed.size === items.length ? 'ok' : completed.size ? 'partial' : 'failed' });
      }
    } catch(error) {
      if (!lifetime.aborted) setMessage(error.message);
    } finally {
      workspace.finish('pipeline',controller);
      if (!lifetime.aborted) setActivity('');
    }
  }
  async function downloadZip() {
    const {signal} = workspace;
    setActivity('zip');
    try {
      const zip = await buildOutputZip(outputs);
      if (!signal.aborted) triggerBlobDownload(zip,'flow-results.zip');
    } catch { if (!signal.aborted) setMessage('ZIP unavailable. Download individual results.'); }
    finally { if (!signal.aborted) setActivity(''); }
  }
  return <section className="flow-builder">
    <h2 className="text-xl font-bold">Build a pipeline</h2>
    <p>Use the files above. Drag steps or use Up and Down. Each file runs separately, in order. Editing steps or changing the queue clears pipeline results. Originals stay unchanged.</p>
    <fieldset disabled={busy}>
      <label>Starter recipe <select value="" onChange={e=>change(recipes[e.target.value][1])}>
        <option value="" disabled>Choose a recipe…</option>
        {recipes.map(([title],i)=><option key={title} value={i}>{title}</option>)}
      </select></label>
      <button disabled={!history.length} onClick={()=>change(history.at(-1),true)}>Undo edit</button>
      <button onClick={()=>change(start)}>Reset pipeline</button>
      <p>Example settings only. Check current portal rules. For multiple exam photos, add one input per photo with the same requirements.</p>
      <ol>{steps.map((step,i)=><Step key={i} index={i} step={step} count={steps.length} move={move}
        edit={patch=>change(steps.map((s,j)=>i===j?{...s,...patch}:s))}
        remove={()=>change(steps.filter((_,j)=>i!==j))}/>)}</ol>
      <select aria-label="Operation" value={operation} onChange={e=>setOperation(e.target.value)}>
        {Object.entries(operations).map(([op,{label}])=><option key={op} value={op}>{label}</option>)}
      </select>
      <button disabled={steps.length>=10} onClick={()=>change([...steps,makeStep(operation)])}>Add step</button>
      <details>
        <summary>Save, import or share a recipe</summary>
        <p>Only steps and settings are saved. Saving replaces the selected local slot.</p>
        <select aria-label="Local slot" value={slot} onChange={e=>setSlot(e.target.value)}>
          {[1,2,3,4,5].map(n=><option key={n} value={n}>Slot {n}</option>)}
        </select>
        <button disabled={!!problem} onClick={()=>storage('save')}>Save locally</button>
        <button onClick={()=>storage('load')}>Load</button>
        <button onClick={()=>storage('delete')}>Delete slot</button>
        <button disabled={!!problem} onClick={()=>triggerBlobDownload(new Blob([encodeRecipe(steps)],{type:'application/json'}),'flow-recipe.json')}>Export JSON</button>
        <button disabled={!!problem} onClick={()=>setLink(location.origin+location.pathname+'#recipe='+encodeURIComponent(encodeRecipe(steps)))}>Create share link</button>
        {link && <input aria-label="Recipe link" readOnly value={link} onFocus={e=>e.target.select()}/>}
        <label>Import JSON <input type="file" accept=".json" onChange={e=>{
          if(e.target.files[0]) storage('import',e.target.files[0]);
          e.target.value='';
        }}/></label>
      </details>
    </fieldset>
    <p role="status">{activity==='zip' ? 'Preparing ZIP…' : message}</p>
    {problem ? <p role="alert">{problem}</p> : <p>Input · {kind==='pdf'?'PDF (up to 20 pages)':'JPEG, PNG or WebP (6 MP, up to 4096 px per side)'} · 12 MB per file. Up to 10 files per run. Size limits apply at their step.</p>}
    <p>Review before running. Cropping and cleaning can remove detail. Conversion may flatten transparency or animation. PDF compression above the limit rasterizes pages and can remove text selection, forms and signatures.</p>
    {queue.length>10 && <p role="alert">Reduce the Batch Queue to 10 files.</p>}
    <button className="primary" disabled={busy || !!problem || !queue.length || queue.length>10} onClick={()=>run(queue)}>Run pipeline</button>
    {activity==='run' && <button onClick={()=>workspace.cancel('pipeline')}>Cancel pipeline</button>}
    {!!failed.length && <button disabled={busy} onClick={()=>run(failed)}>Retry failed or cancelled ({failed.length})</button>}
    {zipTooLarge && <p>Over 32 MB combined. Download individually to limit memory use.</p>}
    {!!outputs.length && !zipTooLarge && <button disabled={busy} onClick={downloadZip}>Download ZIP ({outputs.length})</button>}
    {queue.map(({id,file,kind:input,valid,error},index)=>{
      const row = rows[id];
      const result = row?.output;
      return <article key={id}>
        <strong>{file.name}</strong>
        <p role="status">{row?.status || (!valid ? error : kind && input!==kind ? 'Incompatible input' : 'Queued')} {row?.error}</p>
        <progress aria-label={'Progress for '+file.name} max="100" value={row?.progress || 0}/>
        {visible && result && <>
          <div className="grid grid-cols-2 gap-3"><Preview info={result.original} label="Before"/><Preview info={result.final} label="After"/></div>
          <button onClick={()=>triggerBlobDownload(result.final.file,outputName(result.final.file,index))}>Download file</button>
          <SendFile file={result.final.file} to="smart-fix"/>
        </>}
      </article>;
    })}
  </section>;
}
