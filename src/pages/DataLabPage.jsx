import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { Breadcrumbs } from '../components/ui/index.jsx';
import { DataLabWorkspace } from '../components/datalab/DataLabWorkspace.jsx';
import { SITE_ORIGIN } from '../config/siteConfig.js';

const DATALAB_FAQS = [
  {
    q: 'Are my CSV, JSON, XML, YAML, or SQL datasets uploaded to Formzilo servers?',
    a: 'No. All parsing, cleaning, JSON Schema checks, SQL formatting, regex testing, and SVG chart rendering execute locally inside your browser without uploading data or saving private datasets to external servers.',
  },
  {
    q: 'How does Formzilo DataLab handle quoted commas and embedded newlines in CSV files?',
    a: 'DataLab uses an RFC-4180 compliant character-by-character parser that preserves commas and line breaks inside quoted fields and unescapes doubled quotes (""), preventing silent column shifts.',
  },
  {
    q: 'Which JSON Schema features are supported?',
    a: 'The validator checks a clearly scoped Draft-07 subset: type, required, properties, enum, minimum, maximum, minLength, maxLength, pattern, items, and additionalProperties.',
  },
  {
    q: 'Does the SQL validator connect to a database or execute queries?',
    a: 'No. SQL tools run 100% client-side to format, minify, syntax-highlight, and check balanced quotes/parentheses and starting keywords across ANSI, PostgreSQL, MySQL, and SQLite dialects without executing queries.',
  },
  {
    q: 'How are charts generated in DataLab?',
    a: 'Bar, Line, and Pie charts are rendered directly as local SVG elements from the category and numeric columns you select in your active dataset, skipping empty or non-numeric cells transparently.',
  },
];

export default function DataLabPage() {
  const title = 'Formzilo DataLab — Clean, Transform & Dev Tools | Formzilo';
  const description =
    'Browser-local data and developer workspace for CSV/TSV cleaning, JSON formatting & diff, XML/YAML conversion, SQL formatting, regex testing, and SVG charts.';

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Formzilo DataLab',
      url: `${SITE_ORIGIN}/datalab`,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Formzilo DataLab', item: `${SITE_ORIGIN}/datalab` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: DATALAB_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ];

  return (
    <>
      <SeoHead title={title} description={description} path="/datalab" structuredData={structuredData} />
      <div className="space-y-8">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Formzilo DataLab' },
          ]}
        />

        <header className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Formzilo DataLab &bull; Clean. Explore. Transform. Export.
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Formzilo DataLab — Privacy-First Data &amp; Developer Workspace
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Clean messy CSV and TSV spreadsheets, validate and diff JSON payloads, convert XML and YAML safely, format SQL queries, test regular expressions, and visualize numeric columns with local SVG charts — all without sending private data over the network.
          </p>
        </header>

        <DataLabWorkspace />

        <AdSlot label="Advertisement" />

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Built for Analysts, Developers, Students &amp; Researchers Worldwide
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Many online formatters and CSV cleaners upload sensitive exports, API responses, or configuration files to third-party servers. Formzilo DataLab keeps every transformation inside your own browser tab: our RFC-4180 CSV/TSV engine handles quoted commas, escaped quotes, and multi-line cells cleanly while supporting deduplication, empty row/column removal, find-and-replace, sorting, filtering, email validation, dataset merging, and ZIP splitting.
          </p>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            For developers, DataLab provides a JSON tree explorer with key search, JSONPath queries, structural diff, TypeScript interface generation, and Draft-07 subset validation, alongside browser `DOMParser` XML tools, safe pure-JS YAML parsing (blocking unsafe `!!js/` tags), React-span SQL highlighting, regex testing with safety caps, and safe Markdown previews that never use raw HTML injection.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Link to="/flow" className="hover:underline">Open Formzilo Flow &rarr;</Link>
            <Link to="/all-tools" className="hover:underline">Browse All Tools &rarr;</Link>
            <Link to="/how-it-works-privacy" className="hover:underline">How Browser-Local Privacy Works &rarr;</Link>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {DATALAB_FAQS.map((item) => (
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
