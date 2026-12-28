import { useCopy } from '../../locales/useCopy.js';
import { Archive, CheckCircle2, Download, Info, XCircle } from 'lucide-react';
import { triggerBlobDownload } from '../../utils/download.js';
import { Button } from './index.jsx';

export function DownloadButton({ blob, filename, archive = false, children = 'Download', className = '' }) {
  const tr = useCopy();
  const Icon = archive ? Archive : Download;
  return (
    <Button variant="success" disabled={!blob?.size} className={className}
      onClick={() => triggerBlobDownload(blob, filename)}>
      <Icon size={17} aria-hidden="true" />
      {tr(children)}
    </Button>
  );
}

export function ValidationResult({ check }) {
  const tr = useCopy();
  const isManual = check.pass === null || check.status === 'manual';
  const Icon = isManual ? Info : check.pass ? CheckCircle2 : XCircle;
  const srLabel = isManual ? 'Manual review' : check.pass ? 'Passed' : 'Needs attention';
  return (
    <div className="fz-check" data-pass={isManual ? 'manual' : check.pass}>
      <Icon size={18} aria-hidden="true" />
      <div>
        <p className="font-semibold">
          <span className="sr-only">{tr(srLabel)} </span>
          {tr(check.label)}
        </p>
        <p>{tr(check.detail)}</p>
        {!check.pass && check.fix && <p className="mt-1 font-medium">{isManual ? tr("Next step:") : tr("Fix:")} {tr(check.fix)}</p>}
      </div>
    </div>
  );
}

export function SuccessMessage({ children }) {
  const tr = useCopy();
  return (
    <div role="status" className="fz-success flex flex-wrap items-center gap-2 text-sm font-medium">
      <CheckCircle2 size={17} aria-hidden="true" />
      {tr(children)}
    </div>
  );
}

// Keep the output canvas mounted when only the original is shown.
export function BeforeAfterPreview({ mode, original, children, id, label }) {
  const tr = useCopy();
  return (
    <div id={id} role="tabpanel" aria-label={tr(label)} tabIndex={0}
      className={`fz-preview grid gap-3 ${mode === 'split' ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
      <div hidden={mode === 'after'}>{original}</div>
      <div hidden={mode === 'before'}>{tr(children)}</div>
    </div>
  );
}
