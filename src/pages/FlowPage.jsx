import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { Breadcrumbs } from '../components/ui/index.jsx';
import { FlowWorkspace } from '../components/flow/FlowWorkspace.jsx';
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
        </header>

        <FlowWorkspace initialTab={initialTab} />

        <AdSlot label="Advertisement" />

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
