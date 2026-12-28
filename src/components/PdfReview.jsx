import {useEffect,useRef,useState,useMemo} from 'react';
import {inspectPdfs,signatureHint,reviewBytes} from '../utils/pdfHealth.js';
import {DiscoveryLink} from './DiscoveryLink.jsx';
import {useCopy} from '../locales/useCopy.js';
import {translatePdfMessage} from '../locales/pdfMessages.js';

export function SignatureNotice({bytes, tamil = false}) {
  const tr = useCopy();
  const found=useMemo(()=>bytes && signatureHint(bytes),[bytes]);
  return <p className="my-2 text-sm" role="note">
    {tamil
      ? <>{found && <strong>டிஜிட்டல் கையொப்பம் அல்லது கையொப்பப் புலம் இருக்கலாம். </strong>}PDF-ஐத் திருத்துவது அல்லது மீண்டும் உருவாக்குவது டிஜிட்டல் கையொப்பத்தைச் செல்லாததாக்கலாம். கையொப்பமிட்ட மூலக் கோப்பைப் பாதுகாக்கவும்.{' '}<DiscoveryLink className="underline" to="/pdf-health-checker">PDF நலச் சரிபார்ப்பு</DiscoveryLink></>
      : <>{found && <strong>{tr('Possible signature or signature field detected.')}{' '}</strong>}{tr('Editing or rebuilding a PDF can invalidate digital signatures. Keep the signed original.')}{' '}<DiscoveryLink className="underline" to="/pdf-health-checker">{tr('PDF Health Checker')}</DiscoveryLink></>}
  </p>;
}

// Decode just the selected exported page at 2x. The small report preview is lossy.
function DetailPreview({file,page,tamil=false}) {
  const tr = useCopy();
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
  return src?<div className="max-h-96 overflow-auto sm:col-span-2" tabIndex={0} aria-label={tamil ? 'விவரங்களைப் பார்க்க உருட்டவும்' : tr('Scroll to inspect details')}>
    <img className="max-w-none" src={src} alt={tamil ? `வெளியீட்டு ஆவணத்தின் ${page}ஆம் பக்கம்` : tr('Detailed export page {page}', { page })}/>
  </div>:<p role="status">{tamil ? 'விவர முன்னோட்டம் கிடைக்கவில்லை. பதிவிறக்கிய PDF-ஐச் சரிபார்க்கவும்.' : tr(error || 'Rendering details…')}</p>;
}

const TAMIL_NOTES = {
  'Possibly blank or faint. Check for pale marks before removing.': 'பக்கம் வெறுமையாகவோ மங்கலாகவோ இருக்கலாம். நீக்கும் முன் வெளிர்ந்த குறிகள் உள்ளனவா எனச் சரிபார்க்கவும்.',
  'Limited contrast in the preview. Check that faint numbers remain readable.': 'முன்னோட்டத்தில் ஒளி–இருள் வேறுபாடு குறைவாக உள்ளது. மங்கலான எண்களும் படிக்கப்படுகிறதா எனச் சரிபார்க்கவும்.',
  'Unusual page dimensions. Check paper size and margins.': 'பக்க அளவு வழக்கத்திற்கு மாறாக உள்ளது. காகித அளவையும் ஓரங்களையும் சரிபார்க்கவும்.',
  'Check orientation. Landscape or rotated content may be intentional.': 'பக்கத்தின் திசையைச் சரிபார்க்கவும். அகலப் பக்கமாகவோ சுழற்றப்பட்டதாகவோ இருப்பது வேண்டுமென்றே இருக்கலாம்.',
  'No selectable text detected. This may be a scan or outlined lettering.': 'தேர்ந்தெடுக்கக்கூடிய உரை இல்லை. இது ஸ்கேன் செய்யப்பட்ட பக்கமாகவோ வரைகோடாக்கப்பட்ட எழுத்தாகவோ இருக்கலாம்.',
  'Large embedded image detected. Inspect fine details before downsampling.': 'பெரிய படம் உட்பொதிக்கப்பட்டுள்ளது. பட அளவைக் குறைக்கும் முன் நுண் விவரங்களைச் சரிபார்க்கவும்.',
};

function tamilNote(note) {
  if (note.startsWith('Possible visual duplicate of ')) {
    return `இதேபோன்ற காட்சி உள்ள மற்றொரு பக்கம் இருக்கலாம் (${note.slice('Possible visual duplicate of '.length)}). இரு மூலப் பக்கங்களையும் ஒப்பிடவும்.`;
  }
  return TAMIL_NOTES[note] || 'இந்தப் பக்கத்தைப் பதிவிறக்கிய PDF-இல் நேரடியாகச் சரிபார்க்கவும்.';
}

function tamilAdvice(advice) {
  if (advice === 'Review this page before compression.') return 'சுருக்கும் முன் இந்தப் பக்கத்தைச் சரிபார்க்கவும்.';
  if (advice === 'Prefer light compression to retain text.') return 'உரையைத் தக்கவைக்க Light சுருக்க முறையைத் தேர்ந்தெடுக்கவும்.';
  if (advice === 'Try image compression and compare small print.') return 'படச் சுருக்கத்தை முயன்று சிறிய எழுத்துகளை ஒப்பிட்டுப் பார்க்கவும்.';
  return 'தரத்தைக் குறைக்கும் முன் ஸ்கேன் தெளிவாக உள்ளதா எனச் சரிபார்க்கவும்.';
}

function tamilReviewError(message) {
  if (/password rejected/i.test(message)) return 'கடவுச்சொல் ஏற்கப்படவில்லை. ஆவணக் கடவுச்சொல்லைச் சரிபார்க்கவும்.';
  if (/password protected/i.test(message)) return 'கடவுச்சொல் பாதுகாப்புள்ள ஆவணம். அனுமதி உள்ளபோது சரியான கடவுச்சொல்லுடன் மட்டும் திறக்கவும்.';
  if (/missing pdf header|unreadable|malformed|unsupported/i.test(message)) return 'PDF-ஐப் படிக்க முடியவில்லை அல்லது அதன் வடிவம் ஆதரிக்கப்படவில்லை. மூலக் கோப்பிலிருந்து மீண்டும் ஏற்றுமதி செய்து முயலவும்.';
  if (/32 mb/i.test(message)) return 'ஒரே நேரத்தில் மொத்தம் 32 MB வரை உள்ள PDF கோப்புகளை மட்டுமே சரிபார்க்கலாம்.';
  return 'PDF-ஐச் சரிபார்க்க முடியவில்லை. கோப்பு திறக்கக்கூடியதா எனப் பார்த்து மீண்டும் முயலவும்.';
}

export function PdfReview({files,standalone=false,output=false,marksheet=false,tamil=false}) {
  const tr = useCopy();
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
    setProgress(tamil ? 'PDF திறக்கப்படுகிறது…' : tr('Opening PDF…'));
    setReports([]);
    setError('');
    setExpanded('');
    setPassword('');
    try {
      const result=await inspectPdfs(files,{signal,password:credential,onProgress:label=>{
        if(!signal.aborted) setProgress(tamil
          ? `${label.replace(/^File (\d+), page (\d+)$/, 'கோப்பு $1, பக்கம் $2').replace(/^page (\d+)$/, 'பக்கம் $1')} சரிபார்க்கப்படுகிறது…`
          : tr('Checking {target}…', { target: translatePdfMessage(label, tr) }));
      }});
      if(!signal.aborted) setReports(result);
    } catch(err) {
      if(!signal.aborted) setError(tamil ? tamilReviewError(err.message || '') : translatePdfMessage(err.message || '', tr));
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
        : tr(output?'Check the exported copy':files.length>1?'Compare pages across files':'Page review')}
    </h3>
    {!standalone && !output && <SignatureNotice tamil={tamil}/>}
    {(signed || reports.some(r=>r.signature)) && (
      <p role="alert">
        {tamil
          ? 'டிஜிட்டல் கையொப்பம் அல்லது கையொப்பப் புலம் இருக்கலாம். இது செல்லுபடியை உறுதிப்படுத்தாது. மூலக் கோப்பைப் பாதுகாக்கவும்.'
          : tr('Possible digital signature or empty signature field. This does not verify validity. Preserve the original.')}
      </p>
    )}
    {marksheet && <p>{tamil ? 'மதிப்பெண்கள், தசம எண்கள், பதிவு எண் மற்றும் முத்திரையை முழு அளவில் சரிபார்க்கவும். தெளிவில்லை எனில் KB இலக்கை உயர்த்தவும் அல்லது Light சுருக்க முறையைப் பயன்படுத்தவும்.' : tr('Check every grade, decimal, roll number and seal at full size. If unclear, raise the KB target or use light compression.')}</p>}
    {standalone && locked && <label className="block">{tamil ? 'ஆவணக் கடவுச்சொல் (அனுமதி உள்ளபோது மட்டும்)' : tr('Document password (authorized access only)')}
      <input type="password" autoComplete="off" value={password} onChange={e=>setPassword(e.target.value)} className="block min-h-11 max-w-full rounded-lg border bg-transparent px-3"/>
    </label>}
    <div role="status">{progress || error}</div>
    {output && (
      <p>
        {tamil
          ? 'வெளியீட்டு PDF-இன் 2× முன்னோட்டத்தில் சிறிய எழுத்துகளைச் சரிபார்க்கப் பக்கத்தைப் பெரிதாக்கி உருட்டிப் பாருங்கள்.'
          : tr('Enlarge a page to inspect a 2× rendering of the exported bytes. Scroll to check small text.')}
      </p>
    )}
    {progress?<button type="button" className="min-h-11 underline" onClick={stop}>{tamil ? 'சரிபார்ப்பை ரத்துசெய்' : tr('Cancel review')}</button>:
      <button type="button" onClick={()=>review(password)} className="min-h-11 rounded-xl bg-indigo-700 px-4 font-semibold text-white">
        {tamil
          ? locked && standalone ? 'திறந்து சரிபார்க்கவும்' : reports.length ? 'மீண்டும் சரிபார்க்கவும்' : 'பக்கங்களைச் சரிபார்க்கவும்'
          : tr(locked && standalone?'Open and check':reports.length?'Check again':'Check pages')}
      </button>}
    {reports.length>0 && <>
      <p>
        {tamil
          ? 'காட்சிச் சரிபார்ப்புகள் மதிப்பீடுகள் மட்டுமே. மிகச் சிறிய எழுத்துகள் அல்லது வேறுபாடுகள் விடுபடலாம். எந்தப் பக்கமும் தானாக நீக்கப்படாது.'
          : tr('Visual checks are estimates. Small marks, fine differences and very large images may be missed. No page is removed automatically.')}
      </p>
      {reports.length<files.length && <p>{tamil ? 'சில கோப்புகள் மட்டுமே சரிபார்க்கப்பட்டன. மீதமுள்ள கோப்புகளைத் தனித்தனியாகச் சரிபார்க்கவும்.' : tr('Partial review. Check remaining files separately.')}</p>}
      {reports.map(r=><section className="space-y-2" key={r.number}>
        <h4 className="font-semibold">{tamil ? `கோப்பு ${r.number} · ${r.size.toLocaleString('ta-IN')} பைட்டுகள் (${(r.size/1024).toFixed(2)} KB) ${r.count ? `· ${r.count} பக்கங்கள்` : ''}` : tr('File {number} · {bytes} bytes ({kb} KB){pages}', { number: r.number, bytes: r.size.toLocaleString('en-US'), kb: (r.size/1024).toFixed(2), pages: r.count ? ` · ${tr('{count} pages', { count: r.count })}` : '' })}</h4>
        {r.error && <p role="alert">{tamil ? tamilReviewError(r.error) : translatePdfMessage(r.error, tr)}</p>}
        {r.incomplete && <p>{tamil ? 'கோப்பின் இறுதி குறியீடு இல்லை. ஆவணம் முழுமையற்றதாக இருக்கலாம்.' : tr('Missing end marker. The document may be incomplete.')}</p>}
        {r.protected && !r.error && <p>{tamil ? 'பாதுகாக்கப்பட்ட ஆவணம் சரிபார்ப்புக்காகத் திறக்கப்பட்டது.' : tr('Protected document opened for review.')}</p>}
        {r.count>r.pages.length && <p>{tamil ? `சில பக்கங்கள் மட்டுமே சரிபார்க்கப்பட்டன. ${r.pages.length} பக்கங்கள் பார்க்கப்பட்டன.` : tr('Partial review. Only {count} pages checked.', { count: r.pages.length })}</p>}
        {r.pages.map((p,index)=><div key={p.label} className="grid min-w-0 gap-3 border-t py-3 sm:grid-cols-[8rem_1fr]">
          <button type="button" aria-expanded={expanded===p.label} onClick={()=>setExpanded(expanded===p.label?'':p.label)} className={expanded===p.label?'sm:col-span-2':''}>
            <img className="mx-auto max-h-[60vh] max-w-full" src={p.preview} alt={tamil ? `பக்கம் ${index+1} முன்னோட்டம்` : tr('Preview {label}', { label: translatePdfMessage(p.label, tr) })}/>
            <span className="underline">{tamil ? expanded===p.label?'சிறிதாக்கு முன்னோட்டம்':'பெரிதாக்கிப் பார் முன்னோட்டம்' : tr(expanded===p.label?'Reduce preview':'Enlarge preview')}</span>
          </button>
          {output && expanded===p.label && <DetailPreview file={files[r.number-1]} page={index+1} tamil={tamil}/>}
          <div className="space-y-1 break-words">
            <strong>{tamil ? `பக்கம் ${index+1}` : translatePdfMessage(p.label, tr)} · {p.width} × {p.height} pt</strong>
            <p>{tamil ? p.text?'உரை உள்ளது':'படமாக மட்டும் உள்ள உள்ளடக்கம் உள்ளதா எனச் சரிபார்க்கவும்' : tr(p.text?'Text detected':'Check for image-only content')} · {tamil ? 'சுழற்சி' : tr('Rotation')} {p.rotation}°</p>
            <ul className="list-inside list-disc">{p.notes.map(note=><li key={note}>{tamil ? tamilNote(note) : translatePdfMessage(note, tr)}</li>)}</ul>
            <p>{tamil ? tamilAdvice(p.advice) : translatePdfMessage(p.advice, tr)}</p>
          </div>
        </div>)}
      </section>)}
    </>}
  </section>;
}
