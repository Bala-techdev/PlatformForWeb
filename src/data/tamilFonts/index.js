import { BAMINI_META } from './bamini.js';
import { SHREE_TAM_META, TAB_META, TAM_META, VANAVIL_META } from './tam.js';

export const TAMIL_FONT_ENCODINGS = [
  BAMINI_META,
  TAM_META,
  TAB_META,
  SHREE_TAM_META,
  VANAVIL_META,
];

export const TAMIL_CONVERSION_TEST_SAMPLES = [
  { label: 'Greeting', unicode: 'வணக்கம்' },
  { label: 'Language', unicode: 'தமிழ்' },
  { label: 'Prefix vowel (ெ/ே/ை)', unicode: 'சென்னை கைபேசி தேநீர்' },
  { label: 'Compound (ொ/ோ)', unicode: 'கொடைக்கானல் கோவில்' },
  { label: 'Grantha & Conjuncts', unicode: 'ஜெயலலிதா ஸ்ரீ க்ஷத்திரிய' },
];
