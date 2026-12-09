/**
 * Bamini <-> Tamil Unicode mapping tables.
 * Status: NEEDS VERIFICATION against a trusted Bamini converter / desktop Bamini font.
 */

export const BAMINI_META = {
  id: 'bamini',
  name: 'Bamini',
  source: 'Standard Tamil Bamini 8-bit ASCII keymap (community specification)',
  lastVerified: '2026-12-08',
  verificationStatus: 'needs-verification',
};

export const TAMIL_CONSONANTS = [
  'க', 'ங', 'ச', 'ஞ', 'ட', 'ண', 'த', 'ந', 'ப', 'ம',
  'ய', 'ர', 'ல', 'வ', 'ழ', 'ள', 'ற', 'ன', 'ஜ', 'ஷ',
  'ஸ', 'ஹ', 'க்ஷ',
];

export const BAMINI_VOWELS = {
  அ: 'm',
  ஆ: 'M',
  இ: ',',
  ஈ: '<',
  உ: 'c',
  ஊ: 'C',
  எ: 'v',
  ஏ: 'V',
  ஐ: 'I',
  ஒ: 'x',
  ஓ: 'X',
  ஔ: 'xs',
  ஃ: '/',
};

// Base consonant (அ-ended) in Bamini
export const BAMINI_CONSONANTS = {
  க: 'f',
  ங: 'q',
  ச: 'r',
  ஞ: 'Q',
  ட: 'l',
  ண: 'z',
  த: 'j',
  ந: 'e',
  ப: 'g',
  ம: 'k',
  ய: 'a',
  ர: 'u',
  ல: 'y',
  வ: 't',
  ழ: 'o',
  ள: 's',
  ற: 'w',
  ன: 'd',
  ஜ: '[',
  ஷ: '\\',
  ஸ: ']',
  ஹ: '`',
  க்ஷ: 'B',
};

// Pulli (்) forms in Bamini
export const BAMINI_PULLI = {
  க்: 'f;',
  ங்: 'q;',
  ச்: 'r;',
  ஞ்: 'Q;',
  ட்: 'l;',
  ண்: 'z;',
  த்: 'j;',
  ந்: 'e;',
  ப்: 'g;',
  ம்: 'k;',
  ய்: 'a;',
  ர்: 'u;',
  ல்: 'y;',
  வ்: 't;',
  ழ்: 'o;',
  ள்: 's;',
  ற்: 'w;',
  ன்: 'd;',
  ஜ்: '[;',
  ஷ்: '\\;',
  ஸ்: '];',
  ஹ்: '`;',
  க்ஷ்: 'B;',
};

// Special ligature / vowel-sign combinations in Bamini
export const BAMINI_SPECIAL_SYLLABLES = {
  கி: 'fp',
  கீ: 'fP',
  கு: 'F',
  கூ: '$',
  சி: 'rp',
  சீ: 'rP',
  சு: 'R',
  சூ: '^',
  டி: 'b',
  டீ: 'B',
  டு: 'L',
  டூ: '&',
  ணி: 'zp',
  ணீ: 'zP',
  ணு: 'Z',
  ணூ: 'Z}',
  தி: 'jp',
  தீ: 'jP',
  து: 'J',
  தூ: 'J}',
  நி: 'ep',
  நீ: 'eP',
  நு: 'E',
  நூ: 'E}',
  பி: 'gp',
  பீ: 'gP',
  பு: 'G',
  பூ: 'G+',
  மி: 'kp',
  மீ: 'kP',
  மு: 'K',
  மூ: '%',
  யி: 'ap',
  யீ: 'aP',
  யு: 'A',
  யூ: 'A+',
  ரி: 'up',
  ரீ: 'uP',
  ரு: 'U',
  ரூ: '#',
  லி: 'yp',
  லீ: 'yP',
  லு: 'Y',
  லூ: 'Y}',
  வி: 'tp',
  வீ: 'tP',
  வு: 'T',
  வூ: 'T+',
  ழி: 'op',
  ழீ: 'oP',
  ழு: 'O',
  ழூ: '*',
  ளி: 'sp',
  ளீ: 'sP',
  ளு: 'S',
  ளூ: 'S}',
  றி: 'wp',
  றீ: 'wP',
  று: 'W',
  றூ: 'W}',
  னி: 'dp',
  னீ: 'dP',
  னு: 'D',
  னூ: 'D}',
  ஸ்ரீ: '_',
};

export const BAMINI_PREFIX_SIGNS = {
  '\u0BC6': 'b', // ெ
  '\u0BC7': 'n', // ே
  '\u0BC8': 'i', // ை
};

export const BAMINI_POSTFIX_SIGNS = {
  '\u0BBE': 'h', // ா
  '\u0BBF': 'p', // ி
  '\u0BC0': 'P', // ீ
  '\u0BC1': 'c', // ு fallback
  '\u0BC2': 'C', // ூ fallback
};
