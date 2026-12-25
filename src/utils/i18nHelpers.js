/**
 * Formzilo V3 Level 20 — Multilingual Experience helpers (en / ta / hi).
 * Preserves active language state, locale formatting, script-ratio gating,
 * and human-review markers for official examination terminology.
 */
import { LOCALE_INDEXING, LOCALE_INDEX_ALLOWLIST } from '../config/siteConfig.js';

export const SUPPORTED_LOCALES = ['en', 'ta', 'hi'];

const BCP47_MAP = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
};

export function toBcp47Locale(language = 'en') {
  return BCP47_MAP[language] || 'en-IN';
}

export function formatLocaleNumber(value, language = 'en', options = {}) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  try {
    return new Intl.NumberFormat(toBcp47Locale(language), options).format(num);
  } catch {
    return String(num);
  }
}

export function formatLocaleDate(dateInput, language = 'en', options = { dateStyle: 'medium' }) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(toBcp47Locale(language), {
      timeZone: 'UTC',
      ...options,
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatLocaleBytes(bytes, language = 'en') {
  const b = Math.max(0, Number(bytes) || 0);
  if (b < 1024) return `${formatLocaleNumber(b, language)} B`;
  if (b < 1024 * 1024) return `${formatLocaleNumber(b / 1024, language, { maximumFractionDigits: 1 })} KB`;
  return `${formatLocaleNumber(b / (1024 * 1024), language, { maximumFractionDigits: 2 })} MB`;
}

/**
 * Counts target-script characters (Tamil U+0B80-U+0BFF / Devanagari U+0900-U+097F)
 * relative to total letter characters to prevent indexing untranslated English pages.
 */
export function getScriptCharRatio(text, language = 'en') {
  const raw = String(text || '');
  if (!raw.trim()) return 0;
  if (language === 'en') {
    const latin = (raw.match(/[A-Za-z]/g) || []).length;
    const letters = (raw.match(/\p{L}/gu) || []).length;
    return letters > 0 ? latin / letters : 0;
  }
  const scriptRe = language === 'ta' ? /[\u0B80-\u0BFF]/g : /[\u0900-\u097F]/g;
  const targetChars = (raw.match(scriptRe) || []).length;
  const letters = (raw.match(/\p{L}/gu) || []).length;
  return letters > 0 ? Math.round((targetChars / letters) * 1000) / 1000 : 0;
}

/**
 * Strict gate: never allow a translated route to be treated as indexable if
 * its body copy is mostly English or if locale indexing is disabled.
 */
export function isLocaleEligibleForIndexing(language, route, bodyText = '', minScriptRatio = 0.25) {
  if (language === 'en') return true;
  if (!SUPPORTED_LOCALES.includes(language)) return false;
  const allowlisted = LOCALE_INDEX_ALLOWLIST.includes(route);
  if (!LOCALE_INDEXING[language] && !allowlisted) return false;
  return getScriptCharRatio(bodyText, language) >= minScriptRatio;
}

/**
 * Shared localized UI feedback, validation, download guidance, and exam disclaimers.
 * TODO(human-review): Native Tamil and Hindi speakers should review official examination
 * terminology before expanding LOCALE_INDEXING flags.
 */
export const LOCALE_ACTION_MESSAGES = {
  en: {
    processing: 'Processing locally in your browser...',
    downloadReady: 'Ready to download. Inspect the file at full zoom before submitting.',
    invalidFile: 'Unsupported or corrupted file. Select a valid image or PDF.',
    sizeWarning: 'Check the exact KB limit in your active official notification before upload.',
    examDisclaimer: 'Starter format only — always confirm rules in the current official notification.',
    selectFileLabel: 'Select file from device',
    clearSessionLabel: 'Clear files and reset workspace',
    reviewRequired: false,
  },
  ta: {
    processing: 'உங்கள் உலாவியில் உள்ளூர் முறையில் செயலாக்கப்படுகிறது...',
    downloadReady: 'பதிவிறக்கத் தயார். பதிவேற்றுவதற்கு முன் கோப்பை பெரிதாக்கி சரிபார்க்கவும்.',
    invalidFile: 'ஆதரிக்கப்படாத அல்லது சிதைந்த கோப்பு. சரியான படம் அல்லது PDF ஐத் தேர்ந்தெடுக்கவும்.',
    sizeWarning: 'பதிவேற்றுவதற்கு முன் நடப்பு அதிகாரப்பூர்வ அறிவிப்பில் உள்ள KB வரம்பைச் சரிபார்க்கவும்.',
    examDisclaimer: 'தொடக்க வடிவம் மட்டுமே — நடப்பு அதிகாரப்பூர்வ அறிவிப்பில் விதிகளை உறுதிப்படுத்தவும்.',
    selectFileLabel: 'சாதனத்திலிருந்து கோப்பைத் தேர்ந்தெடுக்கவும்',
    clearSessionLabel: 'கோப்புகளை அழித்து பணித்தளத்தை மீட்டமைக்கவும்',
    reviewRequired: true,
  },
  hi: {
    processing: 'आपके ब्राउज़र में स्थानीय रूप से प्रोसेस हो रहा है...',
    downloadReady: 'डाउनलोड के लिए तैयार। अपलोड करने से पहले फ़ाइल को ज़ूम करके जाँच लें।',
    invalidFile: 'असमर्थित या खराब फ़ाइल। कृपया सही छवि या PDF चुनें।',
    sizeWarning: 'अपलोड करने से पहले नवीनतम आधिकारिक अधिसूचना में KB सीमा की पुष्टि करें।',
    examDisclaimer: 'केवल प्रारंभिक प्रारूप — नवीनतम आधिकारिक अधिसूचना में नियमों की पुष्टि अवश्य करें।',
    selectFileLabel: 'डिवाइस से फ़ाइल चुनें',
    clearSessionLabel: 'फ़ाइलें हटाएँ और कार्यक्षेत्र रीसेट करें',
    reviewRequired: true,
  },
};

export function getLocaleMessages(language = 'en') {
  return LOCALE_ACTION_MESSAGES[language] || LOCALE_ACTION_MESSAGES.en;
}
