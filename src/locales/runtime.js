import { formatLocaleDate, formatLocaleNumber, toBcp47Locale } from '../utils/i18nHelpers.js';
import english from '../data/translations.json?locale=en';

const loaders = import.meta.glob('./{en,ta,hi}/*.json', { import: 'default' });
const legacy = {
  en: async () => ({ default: english }),
  ta: () => import('../data/translations.json?locale=ta'),
  hi: () => import('../data/translations.json?locale=hi'),
};
const loaded = new Map();
const pending = new Map();
function load(key, loader) {
  if (!pending.has(key)) {
    pending.set(key, loader().then(data => loaded.set(key, data)).catch(error => {
      pending.delete(key);
      throw error;
    }));
  }
  return pending.get(key);
}

export function isDirectory(path) {
  return /^\/(?:ta\/|hi\/)?(?:all-tools\/?)?$/.test(path) || /^\/(ta|hi)$/.test(path);
}

export async function prepare(language, directory) {
  const namespaces = directory ? ['common', 'catalog', 'home'] : ['common', 'catalog'];
  await Promise.all([
    load(language, async () => (await legacy[language]()).default),
    ...namespaces.map(name => {
      const key = './' + language + '/' + name + '.json';
      return load(key, loaders[key]);
    }),
  ]);
}

export function getMessages(language, directory) {
  const t = loaded.get(language);
  if (!t || !loaded.has('./' + language + '/common.json') || !loaded.has('./' + language + '/catalog.json') || (directory && !loaded.has('./' + language + '/home.json'))) return null;
  return { t, ...createCopy(language, {
    ...loaded.get('./' + language + '/common.json'),
    ...loaded.get('./' + language + '/catalog.json'),
    ...(directory && loaded.get('./' + language + '/home.json')),
  }) };
}

// English source strings double as safe fallbacks. Never interpolate HTML.
export function createCopy(language, messages) {
  const plural = new Intl.PluralRules(toBcp47Locale(language));
  const has = key => Object.hasOwn(messages, key);
  const number = (value, options) => formatLocaleNumber(value, language, options);
  function tr(key, vars = {}) {
    if (typeof key !== 'string') return key;
    const choice = vars.count == null ? key : key + '.' + plural.select(vars.count);
    const value = has(choice) ? messages[choice] : has(key) ? messages[key] : key;
    return value.replace(/\{(\w+)\}/g, (raw, name) =>
      Object.hasOwn(vars, name) ? (typeof vars[name] === 'number' ? number(vars[name]) : vars[name]) : raw);
  }
  const pathOf = route => typeof route === 'string'
    ? route.split(/[?#]/)[0].replace(/^\/(ta|hi)(?=\/|$)/, '').replace(/\/$/, '') : '';
  tr.route = (route, label) => {
    const path = pathOf(route);
    return language !== 'en' && has(path) ? messages[path] : tr(label);
  };
  tr.hint = (item, description = item.shortDescription) => {
    const key = 'hint:' + pathOf(item.route);
    return language !== 'en' && has(key) ? messages[key] : description;
  };
  return { tr, has, number, date: (value, options) => formatLocaleDate(value, language, options) };
}
