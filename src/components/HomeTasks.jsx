import { useCopy } from '../locales/useCopy.js';
import { trackTool } from '../utils/analytics.js';
import { useEffect, useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import { FEATURE_BY_ROUTE, clearToolHistory, getRecentRoutes, getFavouriteRoutes, toggleFavouriteRoute } from '../data/featureRegistry.js';
import { loadRecentHistory } from '../utils/historyStore.js';
import { stripLangPrefix } from '../context/LanguageContext.jsx';
import { Button } from './ui/index.jsx';

const workflows = [
  ['Prepare an exam application', [
    ['/exam-checklist', 'Check documents'], ['/photo-checker', 'Check photo'], ['/signature-cleaner', 'Clean signature'],
  ]],
  ['Build an application PDF', [
    ['/document-scanner', 'Scan pages'], ['/pdf-merger', 'Merge PDFs'], ['/pdf-compressor', 'Compress PDF'],
  ]],
  ['Apply for a job', [
    ['/resume-maker', 'Create résumé'], ['/word-to-pdf', 'Convert Word to PDF'], ['/sign-pdf', 'Sign PDF'],
  ]],
  ['Organise files and data', [
    ['/flow', 'Batch files in Flow'], ['/text-to-excel', 'Text to Excel'], ['/datalab', 'Explore DataLab'],
  ]],
];

export function HomeTasks() {
  const tr = useCopy();
  return (
    <section aria-labelledby="tasks-heading" className="home-tasks">
      <h2 id="tasks-heading">{tr("Recommended workflows")}</h2>
      {workflows.map(([name, steps]) => (
        <div key={tr(name)} className="task-row">
          <h3>{tr(name)}</h3>
          <ol>
            {steps.map(([path, text], i) => (
              <li key={path}>
                {i > 0 && <ArrowRight aria-hidden="true" size={15} />}
                <Link to={FEATURE_BY_ROUTE.get(path).route}>{tr(text)}</Link>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <p>
        <Link to="/exam-kits">{tr("Exam kits")}</Link> {tr("include starter presets. Check the current official notice before submitting.")}{' '}<Link to="/how-we-verify">{tr("How we verify rules")}</Link>
      </p>
    </section>
  );
}

function readSettings() {
  return loadRecentHistory().filter(item => {
    if (typeof item?.path !== 'string' || typeof item.label !== 'string') return false;
    const path = stripLangPrefix(item.path.split(/[?#]/)[0].replace(/\/$/, ''));
    return FEATURE_BY_ROUTE.has(path) && (!item.meta || typeof item.meta === 'string');
  });
}

export function HomeActivity() {
  const tr = useCopy();
  const [recent, setRecent] = useState([]);
  const [saved, setSaved] = useState([]);
  const [settings, setSettings] = useState([]);
  useEffect(() => {
    const refresh = () => {
      setRecent(getRecentRoutes());
      setSaved(getFavouriteRoutes());
      setSettings(readSettings());
    };
    refresh();
    window.addEventListener('formzilo:activity-cleared', refresh);
    return () => window.removeEventListener('formzilo:activity-cleared', refresh);
  }, []);
  if (!recent.length && !saved.length && !settings.length) return null;
  const tools = [...new Set([...saved, ...recent.slice(0, 6)])];
  return (
    <section className="home-tasks" aria-labelledby="activity-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="activity-heading">{tr("Continue where you left off")}</h2>
        {(recent.length > 0 || settings.length > 0) && (
          <Button variant="secondary" onClick={() => {
            clearToolHistory();
            setRecent(getRecentRoutes());
            setSettings(readSettings());
          }}>{tr("Clear local history")}</Button>
        )}
      </div>
      <p>{tr("Reopen a tool or review recent settings in this browser. Files must be selected again. Clearing history keeps favourites.")}</p>
      {settings.length > 0 && <div className="task-row">
        <h3>{tr("Recent settings")}</h3>
        <div className="flex flex-wrap gap-3">{settings.map(item => (
          <Link key={item.path} to={item.path}>{tr.route(item.path, item.label)}{item.meta && ' (' + item.meta + ')'}</Link>
        ))}</div>
      </div>}
      {['Favourites', 'Recent tools'].map((name, i) => {
        const paths = tools.filter(path => saved.includes(path) === (i === 0));
        return paths.length > 0 && <div key={tr(name)} className="task-row">
          <h3>{tr(name)}</h3>
          <ul>{paths.map(path => {
            const item = FEATURE_BY_ROUTE.get(path);
            const active = saved.includes(path);
            return <li key={path}>
              <button type="button" aria-pressed={active} aria-label={tr('Favourite {title}', { title: tr.route(item.route, item.title) })}
                onClick={() => {
                  const next = toggleFavouriteRoute(path);
                  setSaved(next);
                  if (next.includes(path)) trackTool('favourite_added', path);
                }}>
                <Star size={18} fill={active ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
              <Link to={item.href || path}>{tr.route(item.route, item.title)}</Link>
            </li>;
          })}</ul>
        </div>;
      })}
    </section>
  );
}
