import {useEffect, useState} from 'react';
import {sampleImage} from '../utils/imageReview.js';
import {triggerBlobDownload} from '../utils/download.js';
import { useCopy } from '../locales/useCopy.js';

export function LocalImage({blob,alt,backgroundColor}) {
  const [url,setUrl] = useState('');
  useEffect(()=>{
    const src = URL.createObjectURL(blob);
    setUrl(src);
    return ()=>URL.revokeObjectURL(src);
  },[blob]);
  return <img className="h-32 w-full object-contain" style={{backgroundColor}} src={url || undefined} alt={alt}/>;
}

function Sample({url,label}) {
  const tr = useCopy();
  const [stats,setStats] = useState(null);
  useEffect(()=>{
    let active = true;
    sampleImage(url).then(value=>{if(active) setStats(value);}).catch(()=>{if(active) setStats(null);});
    return ()=>{ active = false; };
  },[url]);
  return <figure>
    <img src={url} alt={label} className="h-32 w-full rounded-lg bg-white object-contain"/>
    <figcaption>{label}
      {stats && <span className="block">
        {tr('Detail')} {stats.sharpness} · {tr('Brightness')} {stats.meanBrightness}/255.
        {stats.sharpness<45 && ` ${tr('Possible blur or low detail.')}`}
        {stats.meanBrightness<85 && ` ${tr('Dark exposure.')}`}
        {stats.meanBrightness>220 && ` ${tr('Bright exposure.')}`}
        {stats.shadowRisk && ` ${tr('Uneven border or shadow.')}`}
        {stats.alpha && ` ${tr('Transparent pixels appear white in JPG.')}`}
      </span>}
    </figcaption>
  </figure>;
}

export function ImageReview({source,output,aspect,prefix}) {
  const tr = useCopy();
  return <div className="space-y-2 text-xs leading-relaxed">
    <div className="grid grid-cols-2 gap-3">
      <Sample key={source.previewUrl} url={source.previewUrl} label={tr('Original')}/>
      {output && <Sample key={output.previewUrl} url={output.previewUrl} label={tr('Processed')}/>}
    </div>
    <p>{tr('Crop ratio {ratio} : 1. Leave clear space around the subject. Sampled detail and lighting are guides. Cropping and resizing affect both scores.', { ratio: aspect.toFixed(2) })}</p>
    {output && <p>{output.blob.size} bytes · {output.width} × {output.height} px
      {output.dpi && ' · '+(output.width*25.4/output.dpi).toFixed(1)+' × '+(output.height*25.4/output.dpi).toFixed(1)+' mm at '+output.dpi+' DPI'}
    </p>}
    {output?.alternatives?.length>0 && <details>
        <summary className="cursor-pointer py-3 font-semibold">{tr('Other JPEG qualities within range ({count})', { count: output.alternatives.length })}</summary>
      <div className="grid gap-2 sm:grid-cols-3">{output.alternatives.map(({quality,blob})=>
        <button key={blob.size} type="button" className="rounded-xl border p-2" onClick={()=>triggerBlobDownload(blob,prefix+'-q'+quality+'.jpg')}>
          <LocalImage blob={blob} alt={tr('Quality {quality}%', { quality })}/>
          {tr('Download {quality}% · {bytes} bytes', { quality, bytes: blob.size })}
        </button>)}</div>
    </details>}
  </div>;
}
