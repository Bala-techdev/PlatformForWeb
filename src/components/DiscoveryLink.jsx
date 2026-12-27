import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { LanguageContext, withLangPrefix } from '../context/LanguageContext.jsx';

// Keep crawlable links and native back/open-in-new-tab behaviour.
export function DiscoveryLink({ to, ...props }) {
  const language = useContext(LanguageContext)?.language || 'en';
  const local = typeof to === 'string' && /^\/(?!\/)/.test(to);
  const explicitLocale = typeof to === 'string' && /^\/(?:ta|hi)(?=\/|$)/.test(to);
  return <Link {...props} to={local && !explicitLocale ? withLangPrefix(to, language) : to} />;
}
