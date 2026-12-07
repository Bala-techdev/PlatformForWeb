import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function NotFoundPage() {
  const { t } = useLanguage();
  const page = t.pages.notFound;

  return (
    <>
      <SeoHead title={page.seoTitle} description={page.seoDescription} path="/404" noindex />
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">{page.heading}</h1>
        <p className="mt-2 text-sm text-slate-600">{page.description}</p>
        <Link
          to="/"
          className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          {t.common.goHome}
        </Link>
      </section>
    </>
  );
}
