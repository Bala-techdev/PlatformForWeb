/**
 * Formzilo DataLab Safe XML & YAML Engines.
 * Uses browser DOMParser (no external entity execution) and pure-JS YAML parsing (no eval).
 */

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function serializeXmlNode(node, depth = 0) {
  const pad = '  '.repeat(depth);
  if (node.nodeType === 3) {
    const txt = node.nodeValue.trim();
    return txt ? `${pad}${escapeXml(txt)}` : '';
  }
  if (node.nodeType === 8) {
    return `${pad}<!--${node.nodeValue}-->`;
  }
  if (node.nodeType !== 1) return '';

  const attrs = Array.from(node.attributes || [])
    .map((a) => ` ${a.name}="${escapeXml(a.value)}"`)
    .join('');

  const children = Array.from(node.childNodes || []).filter(
    (c) => c.nodeType !== 3 || c.nodeValue.trim() !== ''
  );

  if (children.length === 0) {
    return `${pad}<${node.tagName}${attrs} />`;
  }
  if (children.length === 1 && children[0].nodeType === 3) {
    return `${pad}<${node.tagName}${attrs}>${escapeXml(children[0].nodeValue.trim())}</${node.tagName}>`;
  }

  const inner = children.map((c) => serializeXmlNode(c, depth + 1)).filter(Boolean).join('\n');
  return `${pad}<${node.tagName}${attrs}>\n${inner}\n${pad}</${node.tagName}>`;
}

export function parseXmlSafe(xmlText) {
  const src = String(xmlText || '').trim();
  if (!src) return { valid: false, doc: null, error: 'XML input is empty.' };
  if (src.length > 1000000) {
    return { valid: false, doc: null, error: 'XML input exceeds the 1,000,000-character safety limit.' };
  }
  if (/<!(?:DOCTYPE|ENTITY)\b/i.test(src)) {
    return {
      valid: false,
      doc: null,
      error: 'XML DOCTYPE and ENTITY declarations are blocked for safety (prevents entity expansion / XXE).',
    };
  }
  if (typeof DOMParser === 'undefined') {
    return { valid: false, doc: null, error: 'DOMParser is unavailable in this environment.' };
  }
  const doc = new DOMParser().parseFromString(src, 'application/xml');
  const errNode = doc.querySelector('parsererror');
  if (errNode) {
    return { valid: false, doc: null, error: errNode.textContent?.trim() || 'Invalid XML syntax.' };
  }
  return { valid: true, doc, error: '' };
}

export function formatXmlText(xmlText) {
  const parsed = parseXmlSafe(xmlText);
  if (!parsed.valid) return parsed;
  const formatted = serializeXmlNode(parsed.doc.documentElement, 0);
  return { valid: true, output: formatted, error: '' };
}

function xmlElementToJson(el) {
  const obj = {};
  if (el.attributes && el.attributes.length > 0) {
    obj['@attributes'] = {};
    for (const a of el.attributes) {
      obj['@attributes'][a.name] = a.value;
    }
  }
  const childElements = Array.from(el.children || []);
  const textContent = Array.from(el.childNodes || [])
    .filter((n) => n.nodeType === 3)
    .map((n) => n.nodeValue.trim())
    .join(' ')
    .trim();

  if (childElements.length === 0) {
    if (Object.keys(obj).length === 0) return textContent;
    if (textContent) obj['#text'] = textContent;
    return obj;
  }

  for (const child of childElements) {
    const val = xmlElementToJson(child);
    if (Object.prototype.hasOwnProperty.call(obj, child.tagName)) {
      if (!Array.isArray(obj[child.tagName])) obj[child.tagName] = [obj[child.tagName]];
      obj[child.tagName].push(val);
    } else {
      obj[child.tagName] = val;
    }
  }
  if (textContent) obj['#text'] = textContent;
  return obj;
}

export function xmlToJsonObject(xmlText) {
  const parsed = parseXmlSafe(xmlText);
  if (!parsed.valid) return { valid: false, value: null, error: parsed.error };
  const root = parsed.doc.documentElement;
  return { valid: true, value: { [root.tagName]: xmlElementToJson(root) }, error: '' };
}

function buildXmlFromValue(tag, val, depth = 0) {
  const safeTag = String(tag || 'item').replace(/[^A-Za-z0-9_.-]/g, '_') || 'item';
  const pad = '  '.repeat(depth);
  if (val === null || val === undefined) return `${pad}<${safeTag} />`;
  if (Array.isArray(val)) {
    return val.map((item) => buildXmlFromValue(safeTag, item, depth)).join('\n');
  }
  if (typeof val !== 'object') {
    return `${pad}<${safeTag}>${escapeXml(val)}</${safeTag}>`;
  }
  const attrsObj = val['@attributes'] && typeof val['@attributes'] === 'object' ? val['@attributes'] : {};
  const attrs = Object.entries(attrsObj)
    .map(([k, v]) => ` ${k.replace(/[^A-Za-z0-9_.-]/g, '_')}="${escapeXml(v)}"`)
    .join('');
  const keys = Object.keys(val).filter((k) => k !== '@attributes' && k !== '#text');
  if (keys.length === 0) {
    const txt = val['#text'];
    return txt !== undefined
      ? `${pad}<${safeTag}${attrs}>${escapeXml(txt)}</${safeTag}>`
      : `${pad}<${safeTag}${attrs} />`;
  }
  const children = keys.map((k) => buildXmlFromValue(k, val[k], depth + 1)).join('\n');
  return `${pad}<${safeTag}${attrs}>\n${children}\n${pad}</${safeTag}>`;
}

export function jsonToXmlText(jsonValue, defaultRoot = 'root') {
  if (jsonValue && typeof jsonValue === 'object' && !Array.isArray(jsonValue)) {
    const keys = Object.keys(jsonValue);
    if (keys.length === 1) {
      return buildXmlFromValue(keys[0], jsonValue[keys[0]], 0);
    }
  }
  return buildXmlFromValue(defaultRoot, jsonValue, 0);
}

// --- Safe Pure-JS YAML Subset Parser & Serializer ---

function parseYamlScalar(raw) {
  const s = raw.trim();
  if (s === '' || s === 'null' || s === '~') return null;
  if (s === 'true' || s === 'True' || s === 'TRUE') return true;
  if (s === 'false' || s === 'False' || s === 'FALSE') return false;
  if (/^['"].*['"]$/.test(s)) {
    return s.slice(1, -1).replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\'/g, "'");
  }
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if (s.startsWith('[') && s.endsWith(']')) {
    const inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map((item) => parseYamlScalar(item));
  }
  return s;
}

export function parseYamlSafe(yamlText) {
  const src = String(yamlText || '');
  if (!src.trim()) return { valid: false, value: null, error: 'YAML input is empty.' };
  if (/!!js\//i.test(src)) {
    return { valid: false, value: null, error: 'Unsafe YAML !!js/ tags are blocked for security.' };
  }

  try {
    const rawLines = src.split(/\r?\n/);
    const lines = [];
    rawLines.forEach((raw, idx) => {
      const noComment = raw.replace(/\s+#.*$/, '');
      if (!noComment.trim() || noComment.trim().startsWith('#')) return;
      if (noComment.includes('\t')) {
        throw new Error(`Line ${idx + 1}: Tabs are not allowed for YAML indentation.`);
      }
      const indent = noComment.match(/^ */)[0].length;
      lines.push({ indent, text: noComment.trim(), lineNo: idx + 1 });
    });

    if (lines.length === 0) return { valid: false, value: null, error: 'YAML contains no data.' };

    let pos = 0;
    function parseBlock(minIndent) {
      if (pos >= lines.length) return null;
      const isSeq = lines[pos].text.startsWith('- ') || lines[pos].text === '-';
      if (isSeq) {
        const arr = [];
        while (pos < lines.length && lines[pos].indent === minIndent && (lines[pos].text.startsWith('- ') || lines[pos].text === '-')) {
          const rest = lines[pos].text.slice(1).trim();
          pos += 1;
          if (!rest) {
            if (pos < lines.length && lines[pos].indent > minIndent) {
              arr.push(parseBlock(lines[pos].indent));
            } else {
              arr.push(null);
            }
          } else if (rest.includes(': ') || rest.endsWith(':')) {
            const colonIdx = rest.indexOf(':');
            const k = rest.slice(0, colonIdx).trim();
            const v = rest.slice(colonIdx + 1).trim();
            const itemObj = { [k]: v ? parseYamlScalar(v) : null };
            if (!v && pos < lines.length && lines[pos].indent > minIndent) {
              itemObj[k] = parseBlock(lines[pos].indent);
            }
            if (pos < lines.length && lines[pos].indent > minIndent && !lines[pos].text.startsWith('-')) {
              Object.assign(itemObj, parseBlock(lines[pos].indent));
            }
            arr.push(itemObj);
          } else {
            arr.push(parseYamlScalar(rest));
          }
        }
        return arr;
      }

      const obj = {};
      while (pos < lines.length && lines[pos].indent === minIndent && !lines[pos].text.startsWith('- ')) {
        const { text, lineNo } = lines[pos];
        const colonIdx = text.indexOf(':');
        if (colonIdx === -1) {
          throw new Error(`Line ${lineNo}: Expected "key: value" mapping.`);
        }
        const key = text.slice(0, colonIdx).trim().replace(/^['"]|['"]$/g, '');
        const valRaw = text.slice(colonIdx + 1).trim();
        pos += 1;
        if (valRaw) {
          obj[key] = parseYamlScalar(valRaw);
        } else if (pos < lines.length && lines[pos].indent > minIndent) {
          obj[key] = parseBlock(lines[pos].indent);
        } else {
          obj[key] = null;
        }
      }
      return obj;
    }

    const value = parseBlock(lines[0].indent);
    return { valid: true, value, error: '' };
  } catch (err) {
    return { valid: false, value: null, error: err?.message || 'Invalid YAML syntax.' };
  }
}

export function stringifyYamlSafe(value, depth = 0) {
  const pad = '  '.repeat(depth);
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  if (typeof value === 'string') {
    if (/[:#\n"']|^\s|\s$/.test(value) || value === '' || /^(true|false|null)$/i.test(value)) {
      return JSON.stringify(value);
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return value
      .map((item) => {
        if (item && typeof item === 'object') {
          const nested = stringifyYamlSafe(item, depth + 1);
          const firstLineCut = nested.replace(new RegExp(`^${'  '.repeat(depth + 1)}`), '');
          return `${pad}- ${firstLineCut}`;
        }
        return `${pad}- ${stringifyYamlSafe(item, depth + 1)}`;
      })
      .join('\n');
  }
  const entries = Object.entries(value);
  if (entries.length === 0) return '{}';
  return entries
    .map(([k, v]) => {
      if (v && typeof v === 'object' && ((Array.isArray(v) && v.length > 0) || (!Array.isArray(v) && Object.keys(v).length > 0))) {
        return `${pad}${k}:\n${stringifyYamlSafe(v, depth + 1)}`;
      }
      return `${pad}${k}: ${stringifyYamlSafe(v, depth + 1)}`;
    })
    .join('\n');
}
