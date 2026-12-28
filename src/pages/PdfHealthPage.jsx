import {useState} from 'react';
import {SeoHead} from '../components/SeoHead.jsx';
import {ToolWorkspace,WorkspaceBadge} from '../components/ToolWorkspace.jsx';
import {FileDropZone} from '../components/FileDropZone.jsx';
import {DiscoveryLink} from '../components/DiscoveryLink.jsx';
import {PdfReview} from '../components/PdfReview.jsx';
import {useCopy} from '../locales/useCopy.js';

export default function PdfHealthPage() {
  const tr = useCopy();
  const [files,setFiles]=useState([]);
  return <div className="tool-page space-y-6" data-workspace="document">
    <SeoHead path="/pdf-health-checker" noindex title={tr('PDF Health Checker | Formzilo')}
      description={tr('Review PDF pages locally for possible blanks, duplicates, unusual sizes, text, signature indicators and compression opportunities.')}/>
    <header className="workspace-intro">
      <WorkspaceBadge category="document">{tr('Browser-local review')}</WorkspaceBadge>
      <h1 className="mt-3 font-bold">{tr('PDF Health Checker')}</h1>
      <p>{tr('Inspect pages before you merge, compress or submit a document. Your original stays unchanged. No file or password upload.')}</p>
    </header>
    <ToolWorkspace category="document">
      <FileDropZone label="Select a PDF to check" accept=".pdf,application/pdf" hint="32 MB maximum · reviews the first 60 pages" onFiles={incoming=>setFiles(incoming.slice(0,1))}/>
      {!!files.length && <button type="button" className="min-h-11 underline" onClick={()=>setFiles([])}>{tr('Clear document')}</button>}
      <PdfReview files={files} standalone/>
    </ToolWorkspace>
    <section className="space-y-2">
      <h2>{tr('What to check before submitting')}</h2>
      <p>{tr('Compare suspected duplicates by reading dates and page numbers. A pale stamp may look like a blank page. Keep a separate copy of any signed document and use a signature validator for authenticity.')}</p>
      <p>{tr('For scans, inspect small text after compression. For digital documents, preserve selectable text whenever possible.')}</p>
      <div className="flex flex-wrap gap-4 underline"><DiscoveryLink to="/pdf-compressor">{tr('Compress PDF')}</DiscoveryLink><DiscoveryLink to="/pdf-tools">{tr('Organize pages')}</DiscoveryLink><DiscoveryLink to="/pdf-merger">{tr('Merge PDFs')}</DiscoveryLink></div>
    </section>
  </div>;
}
