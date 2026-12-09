/**
 * TAM, TAB, Shree Tam, and Vanavil Avvaiyar legacy Tamil encoding metadata & core glyph maps.
 * Status: NEEDS VERIFICATION against installed legacy Tamil fonts in desktop Word/DTP apps.
 */

export const TAM_META = {
  id: 'tam',
  name: 'TAM (Monolingual)',
  source: 'Tamil Nadu Government TAM 8-bit standard draft table',
  lastVerified: '2026-12-08',
  verificationStatus: 'needs-verification',
};

export const TAB_META = {
  id: 'tab',
  name: 'TAB (Bilingual)',
  source: 'Tamil Nadu Government TAB bilingual standard draft table',
  lastVerified: '2026-12-08',
  verificationStatus: 'needs-verification',
};

export const SHREE_TAM_META = {
  id: 'shree-tam',
  name: 'Shree-Tam-0802',
  source: 'Shree Lipi Tamil 8-bit glyph map (subset)',
  lastVerified: '2026-12-08',
  verificationStatus: 'needs-verification',
};

export const VANAVIL_META = {
  id: 'vanavil',
  name: 'Vanavil Avvaiyar',
  source: 'Vanavil Avvaiyar Tamil DTP glyph map (subset)',
  lastVerified: '2026-12-08',
  verificationStatus: 'needs-verification',
};

// Shared TAM/TAB high-byte Unicode codepoints (standard TSCII/TAM/TAB style)
export const TAM_VOWELS = {
  அ: '\u00DC',
  ஆ: '\u00DD',
  இ: '\u00DE',
  ஈ: '\u00DF',
  உ: '\u00E0',
  ஊ: '\u00E1',
  எ: '\u00E2',
  ஏ: '\u00E3',
  ஐ: '\u00E4',
  ஒ: '\u00E5',
  ஓ: '\u00E6',
  ஔ: '\u00E7',
  ஃ: '\u00E8',
};

export const TAM_CONSONANTS = {
  க: '\u00E9',
  ங: '\u00EA',
  ச: '\u00EB',
  ஞ: '\u00EC',
  ட: '\u00ED',
  ண: '\u00EE',
  த: '\u00EF',
  ந: '\u00F0',
  ப: '\u00F1',
  ம: '\u00F2',
  ய: '\u00F3',
  ர: '\u00F4',
  ல: '\u00F5',
  வ: '\u00F6',
  ழ: '\u00F7',
  ள: '\u00F8',
  ற: '\u00F9',
  ன: '\u00FA',
  ஜ: '\u00FB',
  ஷ: '\u00FC',
  ஸ: '\u00FD',
  ஹ: '\u00FE',
  க்ஷ: '\u00FF',
};

export const TAM_PREFIX_SIGNS = {
  '\u0BC6': '\u00AA', // ெ
  '\u0BC7': '\u00AB', // ே
  '\u0BC8': '\u00AC', // ை
};

export const TAM_POSTFIX_SIGNS = {
  '\u0BBE': '\u00A1', // ா
  '\u0BBF': '\u00A2', // ி
  '\u0BC0': '\u00A3', // ீ
  '\u0BC1': '\u00A4', // ு
  '\u0BC2': '\u00A5', // ூ
  '\u0BCD': '\u00AE', // ்
};
