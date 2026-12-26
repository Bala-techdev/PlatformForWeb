import { useActiveWork } from '../hooks/useActiveWork.js';
import { SendFile } from '../components/flow/SendFile.jsx';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { takeFile } from '../utils/smartFix/handoff.js';
import { SeoHead } from '../components/SeoHead.jsx';
import { DiscoveryLink } from '../components/DiscoveryLink.jsx';
import { ToolWorkspace, WorkspaceBadge } from '../components/ToolWorkspace.jsx';
import { FileDropZone } from '../components/FileDropZone.jsx';
import { ProcessingProgressBar, ToolErrorAlert, DocumentToolErrorBoundary } from '../components/DocumentToolShell.jsx';
import { Breadcrumbs, Button, DataTable } from '../components/ui/index.jsx';
import { DownloadButton } from '../components/ui/ToolControls.jsx';
import { createLocalWorkspace, runLocalTask } from '../utils/localTask.js';
import { emptyRequirements, formats, parseRequirements } from '../utils/smartFix/requirements.js';
import { reportFor, planFix } from '../utils/smartFix/report.js';
import { inspectFile, fixFile } from '../utils/smartFix/process.js';
import './SmartFix.css';

const fields = [
  ['subject','Document type',['photograph','signature']],
  ['format','Required format',formats],
  ['minKB','Minimum KB'], ['maxKB','Maximum KB'],
  ['width','Width (px)'], ['height','Height (px)'], ['ratio','Aspect ratio (W:H)'],
  ['dpi','DPI'], ['background','Background',['white','transparent']],
  ['pageRule','Page limit',['exact','min','max']], ['pages','PDF pages'],
];

function Preview({ file, label }) {
  return <figure>
    <figcaption>{label}</figcaption>
    {file ? <img src={file.preview} alt={label + (file.pages ? ' PDF first page' : ' image')} /> :
      <p>Check a copy to compare it here.</p>}
    {file && <p>{file.format.toUpperCase()} · {file.size.toLocaleString('en-US')} bytes · {file.pages
      ? 'Page 1 of ' + file.pages : file.width + ' × ' + file.height + ' px'}</p>}
  </figure>;
}

function Workspace() {
  const [workspace] = useState(createLocalWorkspace);
  const [file, setFile] = useState(null);
  const [source, setSource] = useState(null);
  const [final, setFinal] = useState(null);
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState(emptyRequirements);
  const [warnings, setWarnings] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [confirmed, setConfirmed] = useState(false);
  const [clean, setClean] = useState(false);
  const [busy, setBusy] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  useActiveWork(
    'smart-fix',
    Boolean(busy || file || source || final || description.trim()),
    busy ? 'processing' : 'retained-result'
  );
  useEffect(() => workspace.reset, [workspace]);

  function invalidate() {
    workspace.cancel('task');
    if (final) workspace.release(final.preview);
    setFinal(null);
    setBusy('');
    setConfirmed(false);
    setError('');
  }

  async function run(label, process, publish) {
    const controller = workspace.begin('task');
    setProgress(0);
    setBusy(label);
    const result = await runLocalTask(process, { signal: controller.signal, onProgress: setProgress });
    workspace.finish('task', controller);
    if (controller.signal.aborted) return;
    setBusy('');
    if (result.status !== 'done') {
      setError(result.error);
      return;
    }
    const data = result.output;
    publish({ ...data, preview: data.preview || workspace.preview(data.file) });
  }

  function cancel() {
    invalidate();
    setError('Cancelled. No new copy was kept.');
  }

  function select(next) {
    workspace.reset();
    invalidate();
    setFile(next);
    setSource(null);
    if (next) run('Inspecting file', args => inspectFile(next, args), setSource);
  }

  const transfer = useLocation().state?.transfer;
  useEffect(() => {
    if (!transfer) return;
    // Delay consumption until after StrictMode's initial effect cleanup.
    const timer = setTimeout(() => {
      const incoming = takeFile(transfer, 'smart-fix');
      if (incoming) select(incoming);
    }, 0);
    return () => clearTimeout(timer);
  }, [transfer]);

  function parse(text) {
    invalidate();
    const parsed = text.trim() ? parseRequirements(text) : { values: emptyRequirements, warnings: [], conflicts: [] };
    setDescription(text);
    setRequirements(parsed.values);
    setWarnings(parsed.warnings);
    setConflicts(parsed.conflicts);
    setClean(false);
  }

  function edit(key,value) {
    invalidate();
    setRequirements({ ...requirements, [key]: value });
    if (value) setConflicts(conflicts.filter(name => name !== key));
    if (key === 'background' || key === 'subject') setClean(false);
  }

  const plan = source && planFix(source, requirements, clean);
  const rows = source && reportFor(requirements, source, final);
  const blocked = conflicts.length > 0 || plan?.errors.length > 0;
  const review = plan?.change || warnings.length > 0;
  function apply() {
    if (!source || busy || blocked || (review && !confirmed)) return;
    invalidate();
    run('Preparing and checking copy', args => fixFile(source, requirements, { clean, confirmed }, args), setFinal);
  }

  return <div className="sf space-y-5">
    <section className="workspace-panel">
      <h2>1. Choose a file</h2>
      <FileDropZone accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.webp,.png,.pdf"
        onFiles={files => select(files[0])} compact={Boolean(source)}
        label={source ? 'Replace file' : 'Drop a file, paste or browse'}
        hint="JPEG, PNG, WebP or PDF · 12 MB limit" />
      <p>Local limits apply before processing. Images up to 6 megapixels and 4096 px per side. PDFs up to 20 pages, subject to a rendering memory limit.</p>
      {file && <div className="flex flex-wrap items-center gap-3">
        <strong>{file.name}</strong>
        {!source && !busy && <Button onClick={() => select(file)}>Retry inspection</Button>}
        <Button variant="secondary" onClick={() => select(null)}>Remove file</Button>
      </div>}
      {source?.warning && <p role="status">{source.warning}</p>}
      {source && <div className="sf-summary">
        <span>{source.format.toUpperCase()} · {source.size.toLocaleString('en-US')} bytes · {source.pages
          ? source.pages + ' page(s)' : source.width + ' × ' + source.height + ' px'}</span>
        <a href="#sf-report">Review checks ↓</a>
      </div>}
      {!source && busy && <ProcessingProgressBar progress={progress} statusText={busy} onCancel={cancel} />}
      {!source && <ToolErrorAlert error={error} />}
    </section>

    <section className="workspace-panel">
      <h2>2. Review the requirements</h2>
      <fieldset disabled={Boolean(busy)}>
        <label htmlFor="sf-request">Describe the issue or paste the portal instructions in English</label>
        <textarea id="sf-request" rows={3} maxLength={1500} value={description}
          placeholder="Photograph must be JPG and 200 x 230 pixels. File must be between 20 KB and 50 KB."
          onChange={event => parse(event.target.value)} />
        <p>Editing the text replaces the fields below. Only listed checks are applied. Blank means unspecified. 1 MB = 1024 KB. One KB = 1024 bytes.</p>
        {warnings.length > 0 && <ul className="sf-warn">{warnings.map(note => <li key={note}>{note}</li>)}</ul>}
        <div className="sf-fields">
          {fields.map(([key,label,options]) => {
            const props = { id: 'sf-' + key, value: requirements[key], onChange: event => edit(key,event.target.value) };
            return <label key={key} htmlFor={props.id}>{label}
              {options ? <select {...props}>
                {key !== 'pageRule' && <option value="">Unspecified</option>}
                {options.map(value => <option key={value} value={value}>{value.toUpperCase()}</option>)}
              </select> : <input {...props} type={key === 'ratio' ? 'text' : 'number'} min="0" step="any" />}
            </label>;
          })}
        </div>
        {requirements.subject === 'signature' && requirements.background &&
          <label className="sf-check"><input type="checkbox" checked={clean} onChange={event => {
            invalidate(); setClean(event.target.checked);
          }} /> Clean signature pixels to the selected background</label>}
        <Button variant="secondary" onClick={() => parse('')}>Clear requirements</Button>
      </fieldset>
    </section>

    {source && <section className="workspace-panel" id="sf-report" tabIndex={-1}>
      <h2>3. Check and compare</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Preview file={source} label="Original" /><Preview file={final} label="Final" />
      </div>
      <DataTable label="File validation report">
        <thead><tr>{['Requirement','Original value','Final value','Status','Explanation'].map(h =>
          <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={row.name}>
          <th scope="row">{row.name}</th><td>{row.original}{final && <small> ({row.originalStatus})</small>}</td>
          <td>{row.final}</td><td><strong data-status={row.status}>{row.status}</strong></td><td>{row.explanation}</td>
        </tr>)}</tbody>
      </DataTable>
      <p>Status describes the {final ? 'final file' : 'original file'}. Unknown means missing information or a check that needs human review.</p>
      <h3>Recommended next steps</h3>
      <ul className="list-disc pl-5">{plan.notes.map(note => <li key={note}>{note}</li>)}</ul>
      {blocked && <ToolErrorAlert error={[...plan.errors, ...conflicts.map(key => 'Resolve ' + key + ' before continuing.')].join(' ')} />}
      {review && !blocked && !busy && <label className="sf-check">
        <input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
        I reviewed the fields and limitations and approve the proposed changes to a copy.
      </label>}
      <ToolErrorAlert error={error} />
      {busy && <ProcessingProgressBar progress={progress} statusText={busy} onCancel={cancel} />}
      {!busy && <div className="flex flex-wrap gap-3">
        <Button disabled={blocked || (review && !confirmed)} onClick={apply}>
          {final || error ? 'Retry' : plan.change ? 'Apply fixes and check' : 'Check unchanged copy'}
        </Button>
        {final && <DownloadButton blob={final.file} filename={final.file.name}>
          {final.failed ? 'Download non-matching copy' : 'Download checked copy'}
        </DownloadButton>}
        {final && <SendFile file={final.file} to="flow" />}
      </div>}
      {final && <p role="status" className={final.failed ? 'sf-warn' : ''}>{final.failed
        ? 'One or more requirements failed. Review the report and adjust the settings before submission.'
        : 'Copy reopened and checked. Review warnings, unknowns and readability before submitting.'}</p>}
    </section>}
  </div>;
}

export default function SmartFixPage() {
  return <div className="tool-page space-y-6" data-workspace="document">
    <SeoHead path="/smart-fix" noindex title="Smart Fix — Check and Fix Images & PDFs | Formzilo"
      description="Inspect a file locally, extract editable size and format requirements, preview changes and check the actual exported copy." />
    <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'All tools', to: '/all-tools' }, { label: 'Smart Fix' }]} />
    <header className="workspace-intro">
      <WorkspaceBadge category="document">Local file check</WorkspaceBadge>
      <h1 className="mt-3 font-bold">Formzilo Smart Fix</h1>
      <p className="mt-3 max-w-2xl">Check an image or PDF against your requirements. Your files and instructions stay in this browser. A match cannot guarantee portal acceptance.</p>
    </header>
    <ToolWorkspace category="document"><DocumentToolErrorBoundary><Workspace /></DocumentToolErrorBoundary></ToolWorkspace>
    <section className="sf-help">
      <h2>When you need another tool</h2>
      <p>Smart Fix uses local text rules. It cannot verify identity, decide official requirements, count faces, replace a photograph’s background or remove PDF pages.</p>
      <div className="flex flex-wrap gap-4">{[['/flow','Flow workspace'],['/photo-checker','Photo checker'],['/signature-cleaner','Signature cleaner'],['/pdf-compressor','PDF page controls'],['/image-to-pdf','Image to PDF']].map(([path,label]) =>
        <DiscoveryLink key={path} to={path}>{label}</DiscoveryLink>)}</div>
    </section>
  </div>;
}
