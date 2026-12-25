import { DiscoveryLink } from '../components/DiscoveryLink.jsx';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { Breadcrumbs } from '../components/ui/index.jsx';
import { FlowWorkspace } from '../components/flow/FlowWorkspace.jsx';
import { PageVisualGuide } from '../components/PageVisualDiagrams.jsx';
import { SITE_ORIGIN } from '../config/siteConfig.js';

const FLOW_FAQS = [
  {
    q: 'Are my files uploaded to a server when using Formzilo Flow?',
    a: 'No. Every image resize, crop, format conversion, PDF merge, split, rotation, and ZIP archive build runs locally inside your web browser memory. Temporary ObjectURLs are revoked automatically when cleared or when you leave the workspace.',
  },
  {
    q: 'How does Formzilo Flow detect unsupported or renamed files?',
    a: 'Formzilo Flow inspects the actual leading magic bytes of each file rather than trusting its filename extension or browser MIME type alone, catching empty files, mismatches, and unsupported binaries safely.',
  },
  {
    q: 'Does GIF conversion preserve animation?',
    a: 'No. Because browser HTML5 Canvas decodes raster frames into a static bitmap, GIF inputs are exported as a static first frame in WebP, JPEG, or PNG, and the workspace warns you before download.',
  },
  {
    q: 'Can I batch convert multiple images and download them as a ZIP?',
    a: 'Yes. Drop multiple images into the workspace, choose your preset or custom dimensions and output format, run the Batch Queue (capped at 2 concurrent workers to protect mobile memory), and click Download ZIP.',
  },
  {
    q: 'What happens if I upload a password-protected or corrupted PDF?',
    a: 'Formzilo Flow inspects the PDF structure first and reports a clear error if the file is encrypted or corrupted instead of silently producing an empty output.',
  },
  {
    q: 'Can Flow process password-protected PDFs?',
    a: 'No—encrypted PDFs cannot be merged, split, or compressed directly without unlocking first. If you own the PDF and know its password (such as an e-Aadhaar file), unlock it locally using Formzilo’s Unlock PDF tool first, then drop the unlocked copy into Flow.',
  },
  {
    q: 'What happens if one file fails in a batch?',
    a: 'Errors are isolated per item. A corrupted or unsupported file shows an inline status message and is skipped safely while the remaining valid files in your batch continue processing and export cleanly into the ZIP.',
  },
  {
    q: 'Does Flow preserve filenames in the ZIP?',
    a: 'Yes. Flow keeps your sanitized original base filenames and appends clean suffixes when needed to avoid collisions inside the downloaded ZIP archive.',
  },
];

export default function FlowPage({ initialTab = 'image', canonicalPath = '/flow' }) {
  const titleMap = {
    '/flow': 'Formzilo Flow — Browser File Workspace | Formzilo',
    '/flow/image-workspace': 'Formzilo Flow Image Workspace | Formzilo',
    '/flow/pdf-workspace': 'Formzilo Flow PDF Workspace | Formzilo',
    '/flow/batch-processing': 'Formzilo Flow Batch File Processor | Formzilo',
  };
  const h1Map = {
    '/flow': 'Formzilo Flow — Drop. Process. Transform. Download.',
    '/flow/image-workspace': 'Formzilo Flow — Image Resize, Crop & Format Workspace',
    '/flow/pdf-workspace': 'Formzilo Flow — Browser-Local PDF Workspace',
    '/flow/batch-processing': 'Formzilo Flow — Batch File Processing & ZIP Export',
  };

  const title = titleMap[canonicalPath] || titleMap['/flow'];
  const h1 = h1Map[canonicalPath] || h1Map['/flow'];
  const description =
    'Universal 100% browser-local file workspace for images and PDFs. Resize, crop, convert, merge, split, rotate, batch-process, and download ZIPs privately.';

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Formzilo Flow',
      url: `${SITE_ORIGIN}${canonicalPath}`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Formzilo Flow', item: `${SITE_ORIGIN}${canonicalPath}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FLOW_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ];

  return (
    <>
      <SeoHead title={title} description={description} path={canonicalPath} structuredData={structuredData} />
      <div className="space-y-8">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Formzilo Flow' },
          ]}
        />

        <header className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Formzilo Flow &bull; Browser-Local File Workspace
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {h1}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Process images and PDFs in a single unified workspace without uploading personal files to remote servers. Formzilo Flow inspects magic-byte signatures, recommends supported workflows automatically, and runs transformations directly on your device.
          </p>
          <DiscoveryLink to="/smart-fix" className="smart-fix-entry">Check portal requirements with Smart Fix</DiscoveryLink>
        </header>

        <div className="my-5 py-2">
          <FlowWorkspace initialTab={initialTab} />
        </div>

        <AdSlot label="Advertisement" />

        {/* 3-Step Quick Workflow */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3-Step Quick Workflow
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Step 1
              </p>
              <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                Drop Mixed Images &amp; PDFs
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Add JPEG, PNG, WebP, GIF, BMP, HEIC, AVIF, or PDF files together. Flow checks magic bytes locally and routes each file to the right engine.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Step 2
              </p>
              <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                Configure Dimensions, Quality, or PDF Mode
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Lock aspect ratios, crop or rotate, choose JPEG/PNG/WebP output, or select Light lossless vs. Strong target-KB PDF compression.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Step 3
              </p>
              <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                Batch Export Individually or as a ZIP
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Inspect before/after file sizes side by side, download finished files one by one, or bundle the entire batch into one clean ZIP archive.
              </p>
            </div>
          </div>
        </section>

        {/* Supported File Formats & Limits Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Supported File Formats &amp; Limits
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            All files are validated by binary magic bytes inside your browser memory—no uploads ever occur.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-200">
                  <th className="px-3 py-2.5 font-semibold">Format</th>
                  <th className="px-3 py-2.5 font-semibold">Extensions</th>
                  <th className="px-3 py-2.5 font-semibold">Max File Size</th>
                  <th className="px-3 py-2.5 font-semibold">Validation</th>
                  <th className="px-3 py-2.5 font-semibold">Output Options</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                <tr>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white">JPEG</td>
                  <td className="px-3 py-2.5">.jpg, .jpeg</td>
                  <td className="px-3 py-2.5">50 MB</td>
                  <td className="px-3 py-2.5">Magic bytes (FF D8 FF)</td>
                  <td className="px-3 py-2.5">JPG, PNG, WebP, or ZIP</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white">PNG</td>
                  <td className="px-3 py-2.5">.png</td>
                  <td className="px-3 py-2.5">50 MB</td>
                  <td className="px-3 py-2.5">Magic bytes (89 50 4E 47)</td>
                  <td className="px-3 py-2.5">PNG, JPG (white fill), WebP, or ZIP</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white">WebP</td>
                  <td className="px-3 py-2.5">.webp</td>
                  <td className="px-3 py-2.5">50 MB</td>
                  <td className="px-3 py-2.5">RIFF / WEBP header</td>
                  <td className="px-3 py-2.5">JPG, PNG, WebP, or ZIP</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white">GIF</td>
                  <td className="px-3 py-2.5">.gif</td>
                  <td className="px-3 py-2.5">50 MB</td>
                  <td className="px-3 py-2.5">GIF87a / GIF89a header</td>
                  <td className="px-3 py-2.5">Static first frame (JPG, PNG, WebP)</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white">BMP</td>
                  <td className="px-3 py-2.5">.bmp</td>
                  <td className="px-3 py-2.5">50 MB</td>
                  <td className="px-3 py-2.5">BM bitmap signature</td>
                  <td className="px-3 py-2.5">JPG, PNG, WebP, or ZIP</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white">HEIC / HEIF</td>
                  <td className="px-3 py-2.5">.heic, .heif</td>
                  <td className="px-3 py-2.5">50 MB</td>
                  <td className="px-3 py-2.5">ISOBMFF ftyp brand</td>
                  <td className="px-3 py-2.5">JPG, PNG, WebP (via local decoder)</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white">AVIF</td>
                  <td className="px-3 py-2.5">.avif</td>
                  <td className="px-3 py-2.5">50 MB</td>
                  <td className="px-3 py-2.5">ISOBMFF avif brand</td>
                  <td className="px-3 py-2.5">JPG, PNG, WebP (browser-supported)</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white">PDF</td>
                  <td className="px-3 py-2.5">.pdf</td>
                  <td className="px-3 py-2.5">100 MB</td>
                  <td className="px-3 py-2.5">%PDF- header &amp; lock check</td>
                  <td className="px-3 py-2.5">Merge, split, rotate, Light/Strong compress</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            When to Use Flow vs. a Single Tool
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
              <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-200">Choose Formzilo Flow When:</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <li>You have a mixed folder of iPhone HEIC photos, WebP screenshots, and PDF certificates.</li>
                <li>You want to batch-convert 10–30 files at once and download one organized ZIP archive.</li>
                <li>You need quick crop, rotation, and Light/Strong PDF compression in a single tab.</li>
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Choose a Dedicated Single Tool When:</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <li>You need one exam photo with exact min/max KB binary search or a Name &amp; Date strip (<Link to="/custom-kb-resizer" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">Custom KB Resizer</Link>).</li>
                <li>You need an exam-specific preset for TNPSC, UPSC, SSC, or IBPS (<Link to="/exam-kits" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">Exam Kits</Link>).</li>
                <li>You need to remove grey paper shadows from a handwritten signature (<Link to="/signature-cleaner" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">Signature Cleaner</Link>).</li>
              </ul>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white">Worked Batch Example (20 TNPSC Photos + 3 PDF Certificates):</strong>{' '}
            Drop all 20 candidate portrait photos and 3 scanned marksheet PDFs into Flow. Magic-byte detection routes the 20 images to the Canvas queue (convert to JPG at 85% quality, uniform aspect ratio) and routes the 3 PDFs to the PDF queue (Light compression or merge). Export the converted images as a single ZIP with preserved filenames—all inside local browser RAM.
          </div>
        </section>

        <PageVisualGuide
          visualGuide={{
            type: 'flow-queue-workflow',
            title: 'How Formzilo Flow Routes Mixed Batches Locally',
            subtitle: 'Magic-byte inspection validates real file headers, separates images from PDFs, and processes queues with a 2-worker memory cap.',
          }}
        />

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            How Formzilo Flow Works &amp; Honest Capabilities
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Instead of opening five separate single-purpose converter pages, Formzilo Flow lets you drop mixed batches of images (JPEG, PNG, WebP, GIF, BMP, HEIC, AVIF) and PDFs into one queue. For images, you can lock aspect ratios to avoid stretching, apply social or document dimension presets, rotate or flip, crop by percentage, adjust compression quality, and compare original vs output byte sizes side by side.
          </p>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            For PDFs, Flow reuses Formzilo&apos;s `pdf-lib` and `pdfjs-dist` engines to merge multiple PDFs, extract specific page ranges, rotate or delete individual pages, and run either Light lossless compression (preserving selectable text) or Strong rasterized compression for strict portal KB limits. Batch queues cap concurrent workers to keep mobile browsers responsive, and completed files can be saved individually or bundled into one ZIP archive with sanitized unique filenames.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Link to="/datalab" className="hover:underline">Open Formzilo DataLab &rarr;</Link>
            <Link to="/all-tools" className="hover:underline">Browse All Tools &rarr;</Link>
            <Link to="/how-it-works-privacy" className="hover:underline">How Browser-Local Privacy Works &rarr;</Link>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FLOW_FAQS.map((item) => (
              <details key={item.q} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                  {item.q}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
