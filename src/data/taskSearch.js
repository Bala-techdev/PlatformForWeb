// Aliases point only to registered routes. Never persist the user's query.
const aliases = {
  '/pdf-compressor': ['shrink pdf', 'reduce pdf size', 'pdf too large', 'pdf kam karo', 'pdf அளவு குறைக்க', 'पीडीएफ छोटा करें', 'pdf छोटा करें'],
  '/custom-kb-resizer': ['resize image', 'shrink photo', 'photo size', 'photo too large', 'படம் அளவு குறைக்க', 'புகைப்படம்', 'फोटो का साइज', 'फोटो छोटा करें'],
  '/signature-cleaner': ['signature rejected', 'clean signature', 'கையொப்பம்', 'हस्ताक्षर', 'sign rejected'],
  '/photo-checker': ['photo rejected', 'check photo', 'फोटो जांच', 'படம் சரிபார்க்க'],
  '/tamil-ocr': ['tamil image to text', 'தமிழ் படம் எழுத்து', 'படத்திலிருந்து தமிழ் உரை', 'தமிழ் ஓசிஆர்'],
  '/hindi-ocr': ['hindi image to text', 'हिंदी ओसीआर', 'फोटो से टेक्स्ट', 'चित्र से पाठ'],
  '/image-to-text': ['extract text from photo', 'scan text'],
  '/attendance-calculator': ['calculate attendance', 'attendance percentage', 'வருகை', 'வருகைப்பதிவு', 'उपस्थिति', 'हाजिरी'],
  '/tnpsc-photo-resizer': ['prepare tnpsc documents', 'tnpsc விண்ணப்பம்', 'டிஎன்பிஎஸ்சி'],
  '/text-to-excel': ['whatsapp text to excel', 'whatsapp to spreadsheet', 'வாட்ஸ்அப் எக்செல்', 'व्हाट्सएप एक्सेल'],
  '/resume-maker': ['cv maker', 'build cv', 'சுயவிவரம்', 'बायोडाटा', 'रिज्यूमे'],
  '/exam-kits': ['exam preparation', 'தேர்வு', 'परीक्षा'],
  '/pdf-merger': ['join pdf', 'combine pdf', 'pdf இணைக்க', 'पीडीएफ जोड़ें'],
  '/typing-test': ['typing speed'],
  '/tamil-typing-test': ['தமிழ் தட்டச்சு'],
  '/hindi-typing-test': ['हिंदी टाइपिंग'],
  '/education-loan-emi-calculator': ['student loan', 'finance', 'கல்விக் கடன்', 'शिक्षा ऋण'],
};

export function normalizeSearch(text) {
  return String(text ?? '').normalize('NFKC').toLowerCase()
    .replace(/[०-९௦-௯]/g, digit => digit.charCodeAt(0) - (digit >= '௦' ? 3046 : 2406))
    .replace(/पीडीएफ|பிடிஎஃப்/g, 'pdf').replace(/केबी|கேபி|kilobytes?/g, 'kb')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
}

export function taskTarget(q) {
  if (q === 'pdf' || q === 'pdf tools') return ['/pdf-tools'];
  if (q === 'calculators') return ['/calculators'];
  if (q === 'student tools') return ['/student-tools'];
  if (q === 'document tools') return ['/document-tools'];
  const kb = Number(q.match(/\b(\d{1,5}) *kb\b/)?.[1]);
  if (/tnpsc/.test(q) && /signature|கையொப்ப/.test(q)) return ['/tnpsc-signature-resizer'];
  if (/tnpsc/.test(q) && /document|prepare|photo|விண்ணப்ப/.test(q)) return ['/tnpsc-photo-resizer'];
  if (/whatsapp|வாட்ஸ்அப்|व्हाट्सएप/.test(q) && /excel|sheet|எக்செல்|एक्सेल/.test(q)) return ['/text-to-excel'];
  if (/ocr|image|photo|பட|உரை|फोटो|चित्र|टेक्स्ट/.test(q) && /ocr|text|உரை|எழுத்த|ஓசிஆர்|पाठ|टेक्स्ट|ओसीआर/.test(q)) {
    if (/tamil|தமிழ/.test(q)) return ['/tamil-ocr'];
    if (/hindi|हिंदी|हिन्दी|चित्र|फोटो/.test(q)) return ['/hindi-ocr'];
  }
  if (/\bpdf\b/.test(q)) {
    if (/merge|combine|join|இணை|जोड़/.test(q)) return ['/pdf-merger'];
    if (kb === 50 || kb === 100) return ['/compress-pdf-to-' + kb + 'kb'];
    if (kb || /compress|reduce|shrink|large|kam|छोट|कम|குறை/.test(q)) {
      return ['/pdf-compressor', [200,500,1024,2048].includes(kb) ? '?target=' + kb : ''];
    }
  }
  if (/signature|கையொப்ப|हस्ताक्षर/.test(q) && /reject|clean|invalid|நிராக|अस्वीकृत/.test(q)) return ['/signature-cleaner'];
  if (/attendance|வருகை|उपस्थिति|हाजिरी/.test(q)) return ['/attendance-calculator'];
  if (/image|photo|jpg|படம்|फोटो/.test(q) && (kb || /resize|reduce|shrink|குறை|छोट|कम/.test(q))) {
    return ['/custom-kb-resizer', kb && kb <= 10000 ? '?maxKB=' + kb : ''];
  }
  return [];
}

// A single edit or adjacent transposition. Numbers and short acronyms stay exact.
function near(a, b) {
  if (a.length < 5 || !/^[a-z]+$/.test(a) || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.length > b.length
    ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

export function indexFeature(item) {
  const title = normalizeSearch(item.title);
  const primary = normalizeSearch([title, item.route].join(' ')).split(' ');
  const terms = normalizeSearch([title, item.route, ...(item.searchKeywords || []),
    ...(aliases[item.route] || [])].join(' '));
  return { title, primary, terms, words: terms.split(' '), full: terms + ' ' + normalizeSearch(item.shortDescription) };
}

export function matchScore(index, q, tokens) {
  if (index.title === q) return 120;
  const task = q.replace(/^convert /, '');
  if (task && index.title.startsWith(task + ' ')) return 90;
  if (index.title.includes(q)) return 80;
  if (index.terms.includes(q)) return 65;
  if (index.full.includes(q)) return 55;
  if (!tokens.length || tokens.length > 12) return 0;
  if (tokens.every(token => index.primary.some(word => word.startsWith(token) || near(token, word)))) return 54 - Math.min(10, index.primary.length / 2);
  let score = 40;
  for (const token of tokens) {
    if (index.terms.includes(token)) continue;
    if (index.full.includes(token)) score -= 2;
    else if (index.words.some(word => near(token, word))) score -= 5;
    else return 0;
  }
  return Math.max(1, score);
}
