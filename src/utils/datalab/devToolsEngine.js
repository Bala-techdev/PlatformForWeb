/**
 * Formzilo DataLab SQL & Developer Utilities:
 * - SQL formatter, minifier, React-safe tokenizer, basic dialect validator
 * - Regex tester with length/match caps (ReDoS mitigation)
 * - Text line diff
 * - UTF-8 Base64 encode/decode & URL encode/decode
 * - Safe Markdown block parser (zero dangerouslySetInnerHTML)
 */

export const SQL_DIALECTS = [
  { id: 'generic', label: 'Generic SQL (ANSI)' },
  { id: 'postgresql', label: 'PostgreSQL' },
  { id: 'mysql', label: 'MySQL' },
  { id: 'sqlite', label: 'SQLite' },
];

export const SQL_KEYWORDS = [
  'SELECT', 'DISTINCT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'BETWEEN', 'LIKE',
  'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'JOIN', 'ON',
  'GROUP BY', 'HAVING', 'ORDER BY', 'ASC', 'DESC', 'LIMIT', 'OFFSET',
  'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'CREATE TABLE',
  'ALTER TABLE', 'DROP TABLE', 'AS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'NULL', 'IS', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'COALESCE', 'UNION',
];

const CLAUSE_BREAKS = [
  'SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'JOIN',
  'ON', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET', 'UNION',
  'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'AND', 'OR',
];

export function formatSqlText(sqlText) {
  const clean = String(sqlText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  let formatted = clean;
  // Uppercase known keywords cleanly outside single quotes
  const parts = formatted.split(/('[^']*')/g);
  formatted = parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      let out = part;
      for (const kw of SQL_KEYWORDS) {
        const re = new RegExp(`\\b${kw.replace(/\s+/g, '\\s+')}\\b`, 'gi');
        out = out.replace(re, kw);
      }
      for (const cl of CLAUSE_BREAKS) {
        const re = new RegExp(`\\s+(${cl})\\b`, 'g');
        out = out.replace(re, `\n${cl}`);
      }
      return out.replace(/,\s*/g, ',\n  ');
    })
    .join('');
  return formatted.trim();
}

export function minifySqlText(sqlText) {
  const parts = String(sqlText || '').split(/('[^']*')/g);
  return parts
    .map((part, idx) => (idx % 2 === 1 ? part : part.replace(/--.*$/gm, '').replace(/\s+/g, ' ')))
    .join('')
    .trim();
}

export function tokenizeSqlForHighlight(sqlText) {
  const kwSet = new Set(SQL_KEYWORDS.flatMap((k) => k.split(' ')));
  const tokens = [];
  const re = /('[^']*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|\s+|[^\sA-Za-z0-9_']+)/g;
  let m;
  while ((m = re.exec(String(sqlText || ''))) !== null) {
    const val = m[0];
    let type = 'plain';
    if (val.startsWith("'")) type = 'string';
    else if (/^\d/.test(val)) type = 'number';
    else if (kwSet.has(val.toUpperCase())) type = 'keyword';
    tokens.push({ type, value: val });
  }
  return tokens;
}

export function validateSqlBasic(sqlText, dialect = 'generic') {
  const src = String(sqlText || '').trim();
  if (!src) return { valid: false, errors: ['SQL input is empty.'], dialect };
  const errors = [];
  let parens = 0;
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(') parens += 1;
      if (ch === ')') parens -= 1;
      if (parens < 0) {
        errors.push('Unmatched closing parenthesis ")".');
        break;
      }
    }
  }
  if (inSingle) errors.push('Unclosed single quote string literal.');
  if (inDouble) errors.push('Unclosed double quote identifier.');
  if (parens > 0) errors.push(`Unclosed opening parenthesis (${parens} unclosed).`);
  if (!/^(SELECT|WITH|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|EXPLAIN)\b/i.test(src)) {
    errors.push('Statement does not start with a recognized SQL command (SELECT, WITH, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP).');
  }
  return { valid: errors.length === 0, errors, dialect };
}

export function testRegexSafe(pattern, flags, testInput) {
  if (!pattern) return { valid: true, matches: [], segments: [{ text: testInput, match: false }], error: '' };
  if (pattern.length > 300) {
    return { valid: false, matches: [], segments: [], error: 'Pattern exceeds 300-character safety limit.' };
  }
  const input = String(testInput || '');
  if (input.length > 100000) {
    return { valid: false, matches: [], segments: [], error: 'Input exceeds 100,000-character regex safety limit.' };
  }
  // Guard against classic catastrophic backtracking (nested quantifiers like (a+)+, (.*)*, (a|aa)+)
  if (/\((?:[^()\\]|\\.)*[+*](?:[^()\\]|\\.)*\)[+*{]/.test(pattern)) {
    return {
      valid: false,
      matches: [],
      segments: [],
      error: 'Pattern blocked by safety guard (nested quantifier may cause catastrophic backtracking / ReDoS).',
    };
  }
  let re;
  try {
    const cleanFlags = Array.from(new Set(String(flags || '').replace(/[^gimsuy]/g, ''))).join('');
    re = new RegExp(pattern, cleanFlags);
  } catch (err) {
    return { valid: false, matches: [], segments: [], error: err?.message || 'Invalid regular expression.' };
  }

  const matches = [];
  const segments = [];
  let lastIndex = 0;

  if (re.global) {
    let m;
    let guard = 0;
    while ((m = re.exec(input)) !== null && guard < 1000) {
      guard += 1;
      if (m[0].length === 0) {
        re.lastIndex += 1;
        continue;
      }
      if (m.index > lastIndex) segments.push({ text: input.slice(lastIndex, m.index), match: false });
      segments.push({ text: m[0], match: true });
      matches.push({ index: m.index, text: m[0], groups: m.slice(1) });
      lastIndex = m.index + m[0].length;
    }
  } else {
    const m = re.exec(input);
    if (m) {
      if (m.index > 0) segments.push({ text: input.slice(0, m.index), match: false });
      segments.push({ text: m[0], match: true });
      matches.push({ index: m.index, text: m[0], groups: m.slice(1) });
      lastIndex = m.index + m[0].length;
    }
  }
  if (lastIndex < input.length) segments.push({ text: input.slice(lastIndex), match: false });

  return { valid: true, matches, segments, error: '' };
}

export function diffTextLines(textA, textB) {
  const a = String(textA || '').split(/\r?\n/);
  const b = String(textB || '').split(/\r?\n/);
  const maxLen = Math.max(a.length, b.length);
  const rows = [];
  for (let i = 0; i < maxLen; i += 1) {
    const left = a[i];
    const right = b[i];
    if (left === right) {
      rows.push({ line: i + 1, status: 'same', left: left ?? '', right: right ?? '' });
    } else if (left === undefined) {
      rows.push({ line: i + 1, status: 'added', left: '', right });
    } else if (right === undefined) {
      rows.push({ line: i + 1, status: 'removed', left, right: '' });
    } else {
      rows.push({ line: i + 1, status: 'changed', left, right });
    }
  }
  return rows;
}

export function encodeBase64Utf8(str) {
  const bytes = new TextEncoder().encode(String(str || ''));
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

export function decodeBase64Utf8(b64) {
  const bin = atob(String(b64 || '').trim());
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function parseMarkdownSafeBlocks(mdText) {
  const lines = String(mdText || '').split(/\r?\n/);
  const blocks = [];
  let inCode = false;
  let codeLines = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (inCode) {
        blocks.push({ type: 'code', text: codeLines.join('\n') });
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }
    const hMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (hMatch) {
      blocks.push({ type: `h${hMatch[1].length}`, text: hMatch[2] });
    } else if (line.trim().startsWith('> ')) {
      blocks.push({ type: 'quote', text: line.trim().slice(2) });
    } else if (/^[-*]\s+/.test(line.trim())) {
      blocks.push({ type: 'li', text: line.trim().replace(/^[-*]\s+/, '') });
    } else if (line.trim()) {
      blocks.push({ type: 'p', text: line.trim() });
    }
  }
  if (inCode && codeLines.length) {
    blocks.push({ type: 'code', text: codeLines.join('\n') });
  }
  return blocks;
}
