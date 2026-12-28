import { Link } from 'react-router-dom';
import { SampleImageExample } from './SampleImageExample.jsx';
import { SamplePdfExample } from './SamplePdfExample.jsx';
import { PageVisualGuide } from './PageVisualDiagrams.jsx';
import { AUTHOR_BIO, AUTHOR_CONFIGURED, AUTHOR_NAME } from '../data/site.js';
import { useCopy } from '../locales/useCopy.js';
import { DiscoveryLink } from './DiscoveryLink.jsx';
import { translateContent } from '../locales/translateContent.js';

function ListSection({ title, items, renderItem, ordered = false }) {
  const List = ordered ? 'ol' : 'ul';
  if (!items?.length) return null;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
      <List data-steps={ordered || undefined} className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            {renderItem ? renderItem(item) : item}
          </li>
        ))}
      </List>
    </section>
  );
}

export function PageContentSections({
  content,
  recentChanges = [],
  showRuleStatus = false,
  rulesVerified = false,
  rulesLastVerified = null,
  localize = false,
}) {
  if (!content) return null;

  const tr = useCopy();
  const tx = (value, vars) => {
    if (!localize || typeof value !== 'string') return value;
    return tr(value, vars);
  };
  const view = localize ? translateContent(content, tx) : content;
  const InternalLink = localize ? DiscoveryLink : Link;

  content = view;
  const labels = content.labels || {};
  const sampleLabels = labels.sample || null;

  return (
    <div data-seo-content className="space-y-6">
      {content.reviewNotice ? (
        <p
          role="note"
          className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
        >
          {content.reviewNotice}
        </p>
      ) : null}

      {content.intro ? (
        <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          {content.intro}
        </p>
      ) : null}

      <ListSection title={tx(labels.howToTitle || 'How to use this tool')} items={content.steps} ordered />

      <ListSection
        title={tx(labels.whyRejectedTitle || 'Why applications can be rejected')}
        items={content.whyRejected}
        renderItem={(item) => (
          <>
            <h3 className="font-semibold text-slate-900 dark:text-white">{item.reason}</h3>
            <p className="mt-1">{item.detail}</p>
          </>
        )}
      />

      <ListSection title={tx(labels.beforeUploadTitle || 'Before you upload')} items={content.beforeUpload} />

      <ListSection
        title={tx(labels.mistakesTitle || 'Common mistakes and fixes')}
        items={content.mistakes}
        renderItem={(item) => (
          <>
            <h3 className="font-semibold text-slate-900 dark:text-white">{item.mistake}</h3>
            <p className="mt-1">{item.fix}</p>
          </>
        )}
      />

      {content.deviceTips ? (
        <section className="grid gap-4 md:grid-cols-2">
          {[
            [tx(labels.phoneTipsTitle || 'Phone tips'), content.deviceTips.phone],
            [tx(labels.laptopTipsTitle || 'Laptop tips'), content.deviceTips.laptop],
          ].map(([title, tips]) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {(tips || []).map((tip) => <li key={tip}>{tip}</li>)}
              </ul>
            </div>
          ))}
        </section>
      ) : null}

      {content.visualGuide && (!showRuleStatus || rulesVerified) ? <PageVisualGuide visualGuide={content.visualGuide} /> : null}

      {content.decisionTable ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{content.decisionTable.title}</h2>
          {content.decisionTable.subtitle ? (
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{content.decisionTable.subtitle}</p>
          ) : null}
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {content.decisionTable.columns.map((col) => (
                    <th key={col} className="px-3 py-2.5 font-semibold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {content.decisionTable.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="text-slate-700 dark:text-slate-300">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={`px-3 py-2.5 ${cIdx === 0 ? 'font-semibold text-slate-900 dark:text-white' : ''}`}>
                        {cell && typeof cell === 'object' && cell.to ? (
                          <InternalLink
                            to={cell.to}
                            className="text-indigo-700 underline hover:text-indigo-800 dark:text-indigo-300 dark:hover:text-indigo-200"
                          >
                            {cell.label}
                          </InternalLink>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {Array.isArray(content.deepDiveSections) && content.deepDiveSections.length > 0
        ? content.deepDiveSections.map((sec, idx) => (
            <section
              key={`${sec.title}-${idx}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
            >
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{sec.title}</h2>
              {sec.intro ? (
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{sec.intro}</p>
              ) : null}
              {Array.isArray(sec.bullets) && sec.bullets.length > 0 ? (
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      {b}
                    </li>
                  ))}
                </ul>
              ) : null}
              {sec.templateBox ? (
                <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-sm text-slate-800 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-slate-200">
                  <p className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                    {sec.templateBox.label}
                  </p>
                  <p
                    lang={sec.templateBox.verbatimText ? 'en' : undefined}
                    className="mt-1.5 font-mono text-xs leading-relaxed sm:text-sm"
                  >
                    {sec.templateBox.verbatimText ?? sec.templateBox.text}
                  </p>
                </div>
              ) : null}
            </section>
          ))
        : null}

      {Array.isArray(content.featuredGuides) && content.featuredGuides.length > 0 ? (
        <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 shadow-sm dark:border-indigo-900/50 dark:bg-indigo-950/20 sm:p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {tx(labels.guidesTitle || 'Dedicated Step-by-Step Guides')}
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {content.featuredGuides.map((g) => (
              <InternalLink
                key={g.to}
                to={g.to}
                className="rounded-xl border border-indigo-200 bg-white p-3.5 text-sm transition-colors hover:border-indigo-400 dark:border-indigo-800 dark:bg-slate-900 dark:hover:border-indigo-600"
              >
                <span className="font-semibold text-indigo-700 dark:text-indigo-300">{g.label}</span>
                {g.description ? (
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{g.description}</p>
                ) : null}
              </InternalLink>
            ))}
          </div>
        </section>
      ) : null}

      {content.workedExample?.type === 'pdf' ? (
        <SamplePdfExample
          asset={content.workedExample.asset}
          alt={content.workedExample.alt}
          caption={content.workedExample.caption}
          labels={sampleLabels}
          targetKb={content.workedExample.targetKb || 200}
          translate={localize ? tx : undefined}
        />
      ) : content.workedExample ? (
        <SampleImageExample
          asset={content.workedExample.asset}
          translate={localize ? tx : undefined}
          alt={content.workedExample.alt}
          caption={content.workedExample.caption}
          width={content.workedExample.width}
          height={content.workedExample.height}
          fit={content.workedExample.fit}
        />
      ) : null}

      {recentChanges.length > 0 ? (
        <ListSection
          title="What changed recently"
          items={recentChanges}
          renderItem={(change) => (
            <>
              <h3 className="font-semibold text-slate-900 dark:text-white">
                {change.date} · {change.label}
              </h3>
              <p className="mt-1">{change.reason}</p>
              {change.sourceUrl ? (
                <a
                  href={change.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block font-semibold text-indigo-600 underline dark:text-indigo-400"
                >
                  Open official source
                </a>
              ) : null}
            </>
          )}
        />
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {tx(labels.faqsTitle || 'Frequently asked questions')}
        </h2>
        <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
          {content.faqs.map((faq) => (
            <details key={faq.question} className="py-3">
              <summary className="cursor-pointer font-semibold text-slate-900 dark:text-white">
                {faq.question}
              </summary>
              <p className="pt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm dark:border-slate-800 dark:bg-slate-900/70">
        {AUTHOR_CONFIGURED ? (
          <>
            <p className="font-semibold text-slate-900 dark:text-white">
              {tx(labels.authorLabel || 'Reviewed by')} {AUTHOR_NAME}
            </p>
            <p className="mt-1 text-slate-600 dark:text-slate-300">{tx(labels.authorBio || AUTHOR_BIO)}</p>
          </>
        ) : (
          <p className="font-medium text-slate-700 dark:text-slate-200">
            {tx(labels.preparedBy || 'Prepared by Bala S.')}
          </p>
        )}
        {showRuleStatus ? (
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            {rulesVerified && rulesLastVerified
              ? `Rules last verified: ${rulesLastVerified}.`
              : tx('Standard OTR baseline guide — always confirm final requirements in your active official notification.')}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-4 font-semibold">
          <InternalLink to="/how-we-verify" className="text-indigo-700 underline dark:text-indigo-300">
            {tx(labels.verifyLink || 'How we verify rules')}
          </InternalLink>
          <InternalLink to="/how-it-works-privacy" className="text-indigo-700 underline dark:text-indigo-300">
            {tx(labels.localProcessingLink || 'How local processing works')}
          </InternalLink>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
        <h2 className="text-base font-bold text-emerald-950 dark:text-emerald-200">
          {tx(labels.privacyHeading || 'Your files stay on your device')}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-emerald-950/90 dark:text-emerald-200/90">
          {tx(labels.privacyBody ||
            "Supported file operations run in your browser. To verify it yourself, open your browser's Network panel before selecting a file and check that the file contents are not sent in a request. Network requests for the site, scripts, or static assets are separate from uploading your document.")}
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
          <InternalLink to="/how-it-works-privacy" className="text-indigo-700 underline dark:text-indigo-300">
            {tx(labels.localProcessingLink || 'How local processing works')}
          </InternalLink>
          <InternalLink to="/privacy-policy" className="text-indigo-700 underline dark:text-indigo-300">
            {tx(labels.privacyPolicyLink || 'Privacy policy')}
          </InternalLink>
          <InternalLink to="/how-we-verify" className="text-indigo-700 underline dark:text-indigo-300">
            {tx(labels.verifyLink || 'How we verify rules')}
          </InternalLink>
        </div>
      </section>
    </div>
  );
}
