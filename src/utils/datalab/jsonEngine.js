import { serializeCsv } from './csvEngine.js';

/**
 * Formzilo DataLab JSON Workspace Engine:
 * Format, minify, validate with location, query JSONPath subset, diff,
 * JSON -> TypeScript interfaces, JSON Schema Draft-07 subset validation, JSON <-> CSV.
 */

export function parseJsonWithLocation(text) {
  try {
    const value = JSON.parse(String(text || ''));
    return { valid: true, value, error: '', line: null, column: null };
  } catch (err) {
    const msg = err?.message || 'Invalid JSON syntax.';
    const posMatch = msg.match(/position\s+(\d+)/i);
    let line = null;
    let column = null;
    if (posMatch) {
      const pos = Number(posMatch[1]);
      const slice = String(text || '').slice(0, pos);
      const lines = slice.split('\n');
      line = lines.length;
      column = lines[lines.length - 1].length + 1;
    }
    return { valid: false, value: null, error: msg, line, column };
  }
}

export function formatJsonText(text, spaces = 2) {
  const parsed = parseJsonWithLocation(text);
  if (!parsed.valid) return parsed;
  return { ...parsed, output: JSON.stringify(parsed.value, null, spaces) };
}

export function minifyJsonText(text) {
  const parsed = parseJsonWithLocation(text);
  if (!parsed.valid) return parsed;
  return { ...parsed, output: JSON.stringify(parsed.value) };
}

export function queryJsonPath(data, pathExpr) {
  const clean = String(pathExpr || '').trim().replace(/^\$\.?/, '');
  if (!clean) return { found: true, result: data };
  const tokens = [];
  const re = /([^.[\]]+)|\[(\d+|"[^"]+"|'[^']+')\]/g;
  let m;
  while ((m = re.exec(clean)) !== null) {
    const raw = m[1] ?? m[2].replace(/^['"]|['"]$/g, '');
    tokens.push(raw);
  }
  let curr = data;
  for (const tok of tokens) {
    if (curr === null || curr === undefined) return { found: false, result: undefined };
    if (Array.isArray(curr) && /^\d+$/.test(tok)) {
      curr = curr[Number(tok)];
    } else if (typeof curr === 'object' && Object.prototype.hasOwnProperty.call(curr, tok)) {
      curr = curr[tok];
    } else {
      return { found: false, result: undefined };
    }
  }
  return { found: true, result: curr };
}

export function diffJsonValues(a, b, basePath = '$') {
  const diffs = [];
  if (a === b) return diffs;
  if (
    typeof a !== typeof b ||
    a === null ||
    b === null ||
    Array.isArray(a) !== Array.isArray(b) ||
    typeof a !== 'object'
  ) {
    diffs.push({ path: basePath, type: 'changed', before: a, after: b });
    return diffs;
  }
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const childPath = Array.isArray(a) ? `${basePath}[${key}]` : `${basePath}.${key}`;
    if (!Object.prototype.hasOwnProperty.call(a, key)) {
      diffs.push({ path: childPath, type: 'added', before: undefined, after: b[key] });
    } else if (!Object.prototype.hasOwnProperty.call(b, key)) {
      diffs.push({ path: childPath, type: 'removed', before: a[key], after: undefined });
    } else {
      diffs.push(...diffJsonValues(a[key], b[key], childPath));
    }
  }
  return diffs;
}

export function jsonToTypeScript(value, rootName = 'Root') {
  const interfaces = [];
  const seen = new Set();

  function inferType(val, name) {
    if (val === null) return 'null';
    if (Array.isArray(val)) {
      if (val.length === 0) return 'unknown[]';
      const itemTypes = Array.from(new Set(val.slice(0, 10).map((v) => inferType(v, `${name}Item`))));
      return itemTypes.length === 1 ? `${itemTypes[0]}[]` : `(${itemTypes.join(' | ')})[]`;
    }
    if (typeof val === 'object') {
      const safeName = name.replace(/[^A-Za-z0-9_]/g, '') || 'Item';
      if (!seen.has(safeName)) {
        seen.add(safeName);
        const lines = Object.entries(val).map(([k, v]) => {
          const propKey = /^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? k : JSON.stringify(k);
          const childName = `${safeName}${k.charAt(0).toUpperCase()}${k.slice(1)}`;
          return `  ${propKey}: ${inferType(v, childName)};`;
        });
        interfaces.push(`export interface ${safeName} {\n${lines.join('\n')}\n}`);
      }
      return safeName;
    }
    return typeof val;
  }

  const rootType = inferType(value, rootName);
  if (interfaces.length === 0) {
    return `export type ${rootName} = ${rootType};`;
  }
  return interfaces.reverse().join('\n\n');
}

/**
 * Validates JSON against a supported JSON Schema Draft-07 subset:
 * type, required, properties, enum, minimum, maximum, minLength, maxLength,
 * pattern, items, additionalProperties.
 */
export function validateJsonSchemaSubset(data, schema, path = '$') {
  const errors = [];
  if (!schema || typeof schema !== 'object') return errors;

  if (schema.type) {
    const actual = Array.isArray(data) ? 'array' : data === null ? 'null' : typeof data;
    const expectedList = Array.isArray(schema.type) ? schema.type : [schema.type];
    const ok = expectedList.some((t) =>
      t === 'integer' ? typeof data === 'number' && Number.isInteger(data) : actual === t
    );
    if (!ok) {
      errors.push(`${path}: expected type ${expectedList.join(' | ')}, got ${actual}`);
      return errors;
    }
  }

  if (Array.isArray(schema.enum) && !schema.enum.some((e) => JSON.stringify(e) === JSON.stringify(data))) {
    errors.push(`${path}: value must be one of ${JSON.stringify(schema.enum)}`);
  }

  if (typeof data === 'number') {
    if (typeof schema.minimum === 'number' && data < schema.minimum) {
      errors.push(`${path}: ${data} < minimum ${schema.minimum}`);
    }
    if (typeof schema.maximum === 'number' && data > schema.maximum) {
      errors.push(`${path}: ${data} > maximum ${schema.maximum}`);
    }
  }

  if (typeof data === 'string') {
    if (typeof schema.minLength === 'number' && data.length < schema.minLength) {
      errors.push(`${path}: length ${data.length} < minLength ${schema.minLength}`);
    }
    if (typeof schema.maxLength === 'number' && data.length > schema.maxLength) {
      errors.push(`${path}: length ${data.length} > maxLength ${schema.maxLength}`);
    }
    if (typeof schema.pattern === 'string' && schema.pattern.length <= 200) {
      try {
        if (!new RegExp(schema.pattern).test(data)) {
          errors.push(`${path}: does not match pattern ${schema.pattern}`);
        }
      } catch {
        errors.push(`${path}: invalid schema regex pattern`);
      }
    }
  }

  if (Array.isArray(data) && schema.items) {
    data.forEach((item, idx) => {
      errors.push(...validateJsonSchemaSubset(item, schema.items, `${path}[${idx}]`));
    });
  }

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    if (Array.isArray(schema.required)) {
      for (const req of schema.required) {
        if (!Object.prototype.hasOwnProperty.call(data, req)) {
          errors.push(`${path}: missing required property "${req}"`);
        }
      }
    }
    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
          errors.push(...validateJsonSchemaSubset(data[key], propSchema, `${path}.${key}`));
        }
      }
      if (schema.additionalProperties === false) {
        for (const key of Object.keys(data)) {
          if (!Object.prototype.hasOwnProperty.call(schema.properties, key)) {
            errors.push(`${path}: unexpected additional property "${key}"`);
          }
        }
      }
    }
  }

  return errors;
}

export function jsonArrayToCsvString(value) {
  if (!Array.isArray(value) || value.length === 0 || typeof value[0] !== 'object' || value[0] === null) {
    throw new Error('JSON must be a non-empty array of objects to export as CSV.');
  }
  const headers = Array.from(
    value.reduce((set, row) => {
      if (row && typeof row === 'object') Object.keys(row).forEach((k) => set.add(k));
      return set;
    }, new Set())
  );
  const rows = [
    headers,
    ...value.map((obj) =>
      headers.map((h) => {
        const v = obj?.[h];
        if (v === null || v === undefined) return '';
        return typeof v === 'object' ? JSON.stringify(v) : String(v);
      })
    ),
  ];
  return serializeCsv(rows, ',');
}
