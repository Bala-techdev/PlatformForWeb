import {useEffect,useRef,useState,useMemo} from 'react';
import {inspectPdfs,signatureHint,reviewBytes} from '../utils/pdfHealth.js';
import {DiscoveryLink} from './DiscoveryLink.jsx';

export function SignatureNotice({bytes}) {
  const found=useMemo(()=>bytes && signatureHint(bytes),[bytes]);
  return <p className="my-2 text-sm" role="note">
    {found && <strong>Possible signature or signature field detected. </strong>}
    Editing or rebuilding a PDF can invalidate digital signatures. Keep the signed original.
    {' '}<DiscoveryLink className="underline" to="/pdf-health-checker">PDF Health Checker</DiscoveryLink>
  </p>;
}

// Decode just the selected exported page at 2x. The small report preview is lossy.
function DetailPreview({file,page}) {
  const [src,setSrc]=useState('');
  const [error,setError]=useState('');
  useEffect(()=>{
    const controller=new AbortController();
    let url;
    async function render() {
      const {pdfToImages}=await import('../utils/pdfCompressorEngine.js');
      const bytes=new Uint8Array(await file.arrayBuffer());
      if(controller.signal.aborted) return;
      const [entry]=await pdfToImages(bytes,{format:'png',scale:2,pageRange:String(page),signal:controller.signal});
      url=entry.url;
      if(controller.signal.aborted) URL.revokeObjectURL(url);
      else setSrc(url);
    }
    render().catch(()=>{if(!controller.signal.aborted) setError('Full-size preview unavailable. Check the downloaded PDF.');});
    return ()=>{controller.abort();if(url) URL.revokeObjectURL(url);};
  },[file,page]);
  return src?<div className="max-h-96 overflow-auto sm:col-span-2" tabIndex={0} aria-label="Scroll to inspect details">
    <img className="max-w-none" src={src} alt={'Detailed export page '+page}/>
  </div>:<p role="status">{error || 'Rendering details…'}</p>;
}

export function PdfReview({files,standalone=false,output=false,marksheet=false,tamil=false}) {
  const [reports,setReports]=useState([]);
  const [progress,setProgress]=useState('');
  const [error,setError]=useState('');
  const [password,setPassword]=useState('');
  const [signed,setSigned]=useState(false);
  const [expanded,setExpanded]=useState('');
  const active=useRef(null);
  const previous=useRef([]);
  function stop() {
    active.current?.abort();
    active.current=null;
    setProgress('');
  }
  async function review(credential='') {
    stop();
    const controller=new AbortController();
    active.current=controller;
    const {signal}=controller;
    setProgress(tamil ? 'PDF திறக்கப்படுகிறது…' : 'Opening PDF…');
    setReports([]);
    setError('');
    setExpanded('');
    setPassword('');
    try {
      const result=await inspectPdfs(files,{signal,password:credential,onProgress:label=>{
        if(!signal.aborted) setProgress(tamil ? `${label} சரிபார்க்கப்படுகிறது…` : 'Checking '+label+'…');
      }});
      if(!signal.aborted) setReports(result);
    } catch(err) {
      if(!signal.aborted) setError(err.message);
    } finally {
      if(active.current===controller) stop();
    }
  }
  useEffect(()=>()=>{previous.current=[]; active.current?.abort();},[]);
  useEffect(()=>{
    if(previous.current.length===files.length && files.every((f,i)=>f===previous.current[i])) return;
    previous.current=files;
    stop();
    setPassword('');
    setExpanded('');
    setError('');
    setReports([]);
    setSigned(false);
    if(!files.length) return;
    if(standalone || output) {
      review();
    } else {
      const snapshot=files;
      (async()=>{
        if(files.reduce((n,f)=>n+f.size,0)>reviewBytes) return;
        for(const file of files) {
          if(previous.current!==snapshot) return;
          if(signatureHint(new Uint8Array(await file.arrayBuffer()))) {
            if(previous.current===snapshot) setSigned(true);
            return;
          }
        }
      })().catch(()=>{});
    }
  });
  if(!files.length) return null;
  const locked=reports.some(r=>r.protected && r.error);
  return <section className="my-4 min-w-0 space-y-3 rounded-2xl border border-slate-300 p-4 text-sm dark:border-slate-600">
    <h3 className="text-base font-semibold">
      {tamil
        ? output
          ? 'வெளியீட்டு நகலைச் சரிபார்க்கவும்'
          : files.length>1
            ? 'கோப்புகளுக்கு இடையிலான பக்கங்களை ஒப்பிடவும்'
            : 'பக்க சரிபார்ப்பு'
        : output?'Check the exported copy':files.length>1?'Compare pages across files':'Page review'}
    </h3>
    {!standalone && !output && <SignatureNotice/>}
    {(signed || reports.some(r=>r.signature)) && (
      <p role="alert">
        {tamil
          ? 'டிஜிட்டல் கையொப்பம் அல்லது கையொப்பப் புலம் இருக்கலாம். இது செல்லுபடியை உறுதிப்படுத்தாது. மூலக் கோப்பைப் பாதுகாக்கவும்.'
          : 'Possible digital signature or empty signature field. This does not verify validity. Preserve the original.'}
      </p>
    )}
    {marksheet && <p>Check every grade, decimal, roll number and seal at full size. If unclear, raise the KB target or use light compression.</p>}
    {standalone && locked && <label className="block">Document password (authorized access only)
      <input type="password" autoComplete="off" value={password} onChange={e=>setPassword(e.target.value)} className="block min-h-11 max-w-full rounded-lg border bg-transparent px-3"/>
    </label>}
    <div role="status">{progress || error}</div>
    {output && (
      <p>
        {tamil
          ? 'சிறிய எழுத்துகளைச் சரிபார்க்கப் பக்கத்தைப் 2× அளவில் பெரிதாக்கி உருட்டிப் பாருங்கள்.'
          : 'Enlarge a page to inspect a 2× rendering of the exported bytes. Scroll to check small text.'}
      </p>
    )}
    {progress?<button type="button" className="min-h-11 underline" onClick={stop}>{tamil ? 'சரிபார்ப்பை ரத்து செய்' : 'Cancel review'}</button>:
      <button type="button" onClick={()=>review(password)} className="min-h-11 rounded-xl bg-indigo-700 px-4 font-semibold text-white">
        {tamil
          ? locked && standalone ? 'திறந்து சரிபார்க்கவும்' : reports.length ? 'மீண்டும் சரிபார்க்கவும்' : 'பக்கங்களைச் சரிபார்க்கவும்'
          : locked && standalone?'Open and check':reports.length?'Check again':'Check pages'}
      </button>}
    {reports.length>0 && <>
      <p>
        {tamil
          ? 'காட்சிச் சரிபார்ப்புகள் மதிப்பீடுகள் மட்டுமே. மிகச் சிறிய எழுத்துகள் அல்லது வேறுபாடுகள் விடுபடலாம். எந்தப் பக்கமும் தானாக நீக்கப்படாது.'
          : 'Visual checks are estimates. Small marks, fine differences and very large images may be missed. No page is removed automatically.'}
      </p>
      {reports.length<files.length && <p>Partial review. Check remaining files separately.</p>}
      {reports.map(r=><section className="space-y-2" key={r.number}>
        <h4 className="font-semibold">File {r.number} · {r.size.toLocaleString('en-US')} bytes ({(r.size/1024).toFixed(2)} KB) {r.count && '· '+r.count+' pages'}</h4>
        {r.error && <p role="alert">{r.error}</p>}
        {r.incomplete && <p>Missing end marker. The document may be incomplete.</p>}
        {r.protected && !r.error && <p>Protected document opened for review.</p>}
        {r.count>r.pages.length && <p>Partial review. Only {r.pages.length} pages checked.</p>}
        {r.pages.map((p,index)=><div key={p.label} className="grid min-w-0 gap-3 border-t py-3 sm:grid-cols-[8rem_1fr]">
          <button type="button" aria-expanded={expanded===p.label} onClick={()=>setExpanded(expanded===p.label?'':p.label)} className={expanded===p.label?'sm:col-span-2':''}>
            <img className="mx-auto max-h-[60vh] max-w-full" src={p.preview} alt={'Preview '+p.label}/>
            <span className="underline">{expanded===p.label?'Reduce':'Enlarge'} preview</span>
          </button>
          {output && expanded===p.label && <DetailPreview file={files[r.number-1]} page={index+1}/>}
          <div className="space-y-1 break-words">
            <strong>{p.label} · {p.width} × {p.height} pt</strong>
            <p>{p.text?'Text detected':'Check for image-only content'} · Rotation {p.rotation}°</p>
            <ul className="list-inside list-disc">{p.notes.map(note=><li key={note}>{note}</li>)}</ul>
            <p>{p.advice}</p>
          </div>
        </div>)}
      </section>)}
    </>}
  </section>;
}
