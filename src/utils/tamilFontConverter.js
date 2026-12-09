import {
  BAMINI_CONSONANTS,
  BAMINI_POSTFIX_SIGNS,
  BAMINI_PREFIX_SIGNS,
  BAMINI_PULLI,
  BAMINI_SPECIAL_SYLLABLES,
  BAMINI_VOWELS,
  TAMIL_CONSONANTS,
} from '../data/tamilFonts/bamini.js';
import {
  TAM_CONSONANTS,
  TAM_POSTFIX_SIGNS,
  TAM_PREFIX_SIGNS,
  TAM_VOWELS,
} from '../data/tamilFonts/tam.js';

const PREFIX_SET = new Set(['\u0BC6', '\u0BC7', '\u0BC8']); // ெ, ே, ை

function invertMap(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (!out[v]) out[v] = k;
  }
  return out;
}

const REV_BAMINI_VOWELS = invertMap(BAMINI_VOWELS);
const REV_BAMINI_CONSONANTS = invertMap(BAMINI_CONSONANTS);
const REV_BAMINI_PULLI = invertMap(BAMINI_PULLI);
const REV_BAMINI_SPECIAL = invertMap(BAMINI_SPECIAL_SYLLABLES);

/**
 * Convert Tamil Unicode -> Bamini legacy 8-bit text.
 * Handles prefix vowel reordering (ெ, ே, ை -> left of consonant),
 * ொ/ோ/ௌ decomposition, pulli (;), and grantha characters.
 */
export function unicodeToBamini(input) {
  let text = String(input || '');
  // Normalize compound vowel signs ொ (0BCA), ோ (0BCB), ௌ (0BCC)
  text = text
    .replace(/\u0BCA/g, '\u0BC6\u0BBE')
    .replace(/\u0BCB/g, '\u0BC7\u0BBE')
    .replace(/\u0BCC/g, '\u0BC6\u0BB3');

  // Replace special syllables & pulli first (longest keys first)
  const specialKeys = [
    ...Object.keys(BAMINI_SPECIAL_SYLLABLES),
    ...Object.keys(BAMINI_PULLI),
  ].sort((a, b) => b.length - a.length);

  let out = '';
  let i = 0;
  while (i < text.length) {
    // Check 3-char ksha + sign or 2-char special syllable
    let matchedSpecial = false;
    for (const sk of specialKeys) {
      if (text.startsWith(sk, i)) {
        out += BAMINI_SPECIAL_SYLLABLES[sk] || BAMINI_PULLI[sk];
        i += sk.length;
        matchedSpecial = true;
        break;
      }
    }
    if (matchedSpecial) continue;

    // Check consonant + prefix vowel (ெ/ே/ை) -> reorder prefix BEFORE consonant
    let matchedConsonant = '';
    for (const c of [...TAMIL_CONSONANTS].sort((a, b) => b.length - a.length)) {
      if (text.startsWith(c, i)) {
        matchedConsonant = c;
        break;
      }
    }

    if (matchedConsonant) {
      const nextChar = text[i + matchedConsonant.length];
      if (PREFIX_SET.has(nextChar)) {
        out += BAMINI_PREFIX_SIGNS[nextChar] + BAMINI_CONSONANTS[matchedConsonant];
        i += matchedConsonant.length + 1;
        continue;
      }
      if (BAMINI_POSTFIX_SIGNS[nextChar]) {
        out += BAMINI_CONSONANTS[matchedConsonant] + BAMINI_POSTFIX_SIGNS[nextChar];
        i += matchedConsonant.length + 1;
        continue;
      }
      out += BAMINI_CONSONANTS[matchedConsonant];
      i += matchedConsonant.length;
      continue;
    }

    const ch = text[i];
    if (BAMINI_VOWELS[ch]) {
      out += BAMINI_VOWELS[ch];
      i += 1;
      continue;
    }
    if (BAMINI_POSTFIX_SIGNS[ch]) {
      out += BAMINI_POSTFIX_SIGNS[ch];
      i += 1;
      continue;
    }
    out += ch;
    i += 1;
  }

  return out;
}

/**
 * Convert Bamini 8-bit text -> Tamil Unicode.
 * Handles visual-left prefix signs (b, n, i -> ெ, ே, ை moved AFTER consonant),
 * pulli (;), special ligatures, and compound ொ/ோ/ௌ reconstruction.
 */
export function baminiToUnicode(input) {
  const text = String(input || '');
  const specialTokens = [
    ...Object.keys(REV_BAMINI_PULLI),
    ...Object.keys(REV_BAMINI_SPECIAL),
  ].sort((a, b) => b.length - a.length);

  let out = '';
  let i = 0;

  while (i < text.length) {
    // 1. Check visual-left prefix sign (b=ெ, n=ே, i=ை) followed by consonant
    const prefixChar = text[i];
    const unicodePrefix =
      prefixChar === 'b'
        ? '\u0BC6'
        : prefixChar === 'n'
          ? '\u0BC7'
          : prefixChar === 'i'
            ? '\u0BC8'
            : null;

    if (unicodePrefix && i + 1 < text.length) {
      const nextCons = REV_BAMINI_CONSONANTS[text[i + 1]];
      if (nextCons) {
        // Check if followed by 'h' (ா) for ொ / ோ
        if ((unicodePrefix === '\u0BC6' || unicodePrefix === '\u0BC7') && text[i + 2] === 'h') {
          out += nextCons + (unicodePrefix === '\u0BC6' ? '\u0BCA' : '\u0BCB');
          i += 3;
          continue;
        }
        // Check if ெ + cons + s (ள) for ௌ
        if (unicodePrefix === '\u0BC6' && text[i + 2] === 's') {
          out += nextCons + '\u0BCC';
          i += 3;
          continue;
        }
        out += nextCons + unicodePrefix;
        i += 2;
        continue;
      }
    }

    // 2. Check special syllables & pulli tokens (longest first)
    let matched = false;
    for (const tok of specialTokens) {
      if (text.startsWith(tok, i)) {
        out += REV_BAMINI_PULLI[tok] || REV_BAMINI_SPECIAL[tok];
        i += tok.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    // 3. Check single consonant or vowel
    const ch = text[i];
    if (REV_BAMINI_CONSONANTS[ch]) {
      const base = REV_BAMINI_CONSONANTS[ch];
      const post = text[i + 1];
      if (post === 'h') {
        out += base + '\u0BBE';
        i += 2;
        continue;
      }
      if (post === 'p') {
        out += base + '\u0BBF';
        i += 2;
        continue;
      }
      if (post === 'P') {
        out += base + '\u0BC0';
        i += 2;
        continue;
      }
      out += base;
      i += 1;
      continue;
    }

    if (text.startsWith('xs', i)) {
      out += 'ஔ';
      i += 2;
      continue;
    }
    if (REV_BAMINI_VOWELS[ch]) {
      out += REV_BAMINI_VOWELS[ch];
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

/**
 * Convert Tamil Unicode <-> TAM/TAB/Shree-Tam/Vanavil legacy high-byte encodings.
 */
export function unicodeToTam(input) {
  let text = String(input || '')
    .replace(/\u0BCA/g, '\u0BC6\u0BBE')
    .replace(/\u0BCB/g, '\u0BC7\u0BBE')
    .replace(/\u0BCC/g, '\u0BC6\u0BB3');

  let out = '';
  let i = 0;
  const consSorted = Object.keys(TAM_CONSONANTS).sort((a, b) => b.length - a.length);

  while (i < text.length) {
    let cons = '';
    for (const c of consSorted) {
      if (text.startsWith(c, i)) {
        cons = c;
        break;
      }
    }
    if (cons) {
      const next = text[i + cons.length];
      if (TAM_PREFIX_SIGNS[next]) {
        out += TAM_PREFIX_SIGNS[next] + TAM_CONSONANTS[cons];
        i += cons.length + 1;
        continue;
      }
      if (TAM_POSTFIX_SIGNS[next]) {
        out += TAM_CONSONANTS[cons] + TAM_POSTFIX_SIGNS[next];
        i += cons.length + 1;
        continue;
      }
      out += TAM_CONSONANTS[cons];
      i += cons.length;
      continue;
    }

    const ch = text[i];
    out += TAM_VOWELS[ch] || TAM_POSTFIX_SIGNS[ch] || ch;
    i += 1;
  }
  return out;
}

export function tamToUnicode(input) {
  const text = String(input || '');
  const revVowels = invertMap(TAM_VOWELS);
  const revCons = invertMap(TAM_CONSONANTS);
  const revPrefix = invertMap(TAM_PREFIX_SIGNS);
  const revPost = invertMap(TAM_POSTFIX_SIGNS);

  let out = '';
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (revPrefix[ch] && revCons[text[i + 1]]) {
      const uPre = revPrefix[ch];
      const uCons = revCons[text[i + 1]];
      if ((uPre === '\u0BC6' || uPre === '\u0BC7') && revPost[text[i + 2]] === '\u0BBE') {
        out += uCons + (uPre === '\u0BC6' ? '\u0BCA' : '\u0BCB');
        i += 3;
        continue;
      }
      out += uCons + uPre;
      i += 2;
      continue;
    }
    out += revCons[ch] || revVowels[ch] || revPost[ch] || ch;
    i += 1;
  }
  return out;
}

/**
 * Deterministic phonetic Tamil transliteration ("vanakkam" -> "வணக்கம்", "thamizh" -> "தமிழ்").
 */
const PHONETIC_CONSONANTS = [
  ['ksh', 'க்ஷ'],
  ['ng', 'ங'],
  ['nj', 'ஞ'],
  ['th', 'த'],
  ['dh', 'த'],
  ['nh', 'ந'],
  ['sh', 'ஷ'],
  ['zh', 'ழ'],
  ['ch', 'ச'],
  ['k', 'க'],
  ['g', 'க'],
  ['s', 'ச'],
  ['c', 'ச'],
  ['t', 'ட'],
  ['d', 'ட'],
  ['N', 'ண'],
  ['n', 'ன'],
  ['p', 'ப'],
  ['b', 'ப'],
  ['m', 'ம'],
  ['y', 'ய'],
  ['r', 'ர'],
  ['R', 'ற'],
  ['l', 'ல'],
  ['L', 'ள'],
  ['v', 'வ'],
  ['w', 'வ'],
  ['j', 'ஜ'],
  ['h', 'ஹ'],
];

const PHONETIC_VOWELS_STANDALONE = [
  ['aa', 'ஆ'],
  ['ee', 'ஈ'],
  ['ii', 'ஈ'],
  ['oo', 'ஊ'],
  ['uu', 'ஊ'],
  ['ai', 'ஐ'],
  ['au', 'ஔ'],
  ['a', 'அ'],
  ['i', 'இ'],
  ['u', 'உ'],
  ['E', 'ஏ'],
  ['e', 'எ'],
  ['O', 'ஓ'],
  ['o', 'ஒ'],
];

const PHONETIC_VOWEL_SIGNS = [
  ['aa', 'ா'],
  ['ee', 'ீ'],
  ['ii', 'ீ'],
  ['oo', 'ூ'],
  ['uu', 'ூ'],
  ['ai', 'ை'],
  ['au', 'ௌ'],
  ['a', ''],
  ['i', 'ி'],
  ['u', 'ு'],
  ['E', 'ே'],
  ['e', 'ெ'],
  ['O', 'ோ'],
  ['o', 'ொ'],
];

const PHONETIC_COMMON_WORDS = {
  vanakkam: 'வணக்கம்',
  nandri: 'நன்றி',
  thamizh: 'தமிழ்',
  tamil: 'தமிழ்',
};

export function transliteratePhoneticTamil(input) {
  const raw = String(input || '');
  const text = raw.replace(/\b[a-zA-Z]+\b/g, (word) => PHONETIC_COMMON_WORDS[word.toLowerCase()] || word);
  let out = '';
  let i = 0;

  while (i < text.length) {
    // Check consonant
    let matchedCons = null;
    for (const [lat, tam] of PHONETIC_CONSONANTS) {
      if (text.startsWith(lat, i)) {
        matchedCons = { lat, tam };
        break;
      }
    }

    if (matchedCons) {
      i += matchedCons.lat.length;
      // Check following vowel sign
      let matchedVowel = null;
      for (const [vLat, vSign] of PHONETIC_VOWEL_SIGNS) {
        if (text.startsWith(vLat, i)) {
          matchedVowel = { vLat, vSign };
          break;
        }
      }
      if (matchedVowel) {
        out += matchedCons.tam + matchedVowel.vSign;
        i += matchedVowel.vLat.length;
      } else {
        // Double consonant or word-end consonant -> add pulli (்)
        out += matchedCons.tam + '\u0BCD';
      }
      continue;
    }

    // Check standalone vowel
    let matchedStandalone = null;
    for (const [vLat, vChar] of PHONETIC_VOWELS_STANDALONE) {
      if (text.startsWith(vLat, i)) {
        matchedStandalone = { vLat, vChar };
        break;
      }
    }
    if (matchedStandalone) {
      out += matchedStandalone.vChar;
      i += matchedStandalone.vLat.length;
      continue;
    }

    out += text[i];
    i += 1;
  }

  return out;
}

export const TAMIL99_KEYS = [
  { key: 'a', tamil: 'அ / ா' },
  { key: 'q', tamil: 'ஆ / ா' },
  { key: 's', tamil: 'இ / ி' },
  { key: 'w', tamil: 'ஈ / ீ' },
  { key: 'd', tamil: 'உ / ு' },
  { key: 'e', tamil: 'ஊ / ூ' },
  { key: 'g', tamil: 'எ / ெ' },
  { key: 't', tamil: 'ஏ / ே' },
  { key: 'r', tamil: 'ஐ / ை' },
  { key: 'c', tamil: 'ஒ / ொ' },
  { key: 'x', tamil: 'ஓ / ோ' },
  { key: 'z', tamil: 'ஔ / ௌ' },
  { key: 'f', tamil: '் (Pulli)' },
  { key: 'h', tamil: 'க' },
  { key: 'j', tamil: 'ப' },
  { key: 'k', tamil: 'ம' },
  { key: 'l', tamil: 'த' },
  { key: ';', tamil: 'ந' },
  { key: 'n', tamil: 'ல' },
  { key: 'm', tamil: 'ர' },
  { key: 'v', tamil: 'வ' },
  { key: 'o', tamil: 'ண' },
  { key: 'p', tamil: 'ன' },
  { key: 'y', tamil: 'ள' },
  { key: 'u', tamil: 'ற' },
  { key: 'i', tamil: 'ழ' },
];
