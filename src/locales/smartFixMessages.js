const FIELD_LABELS = {
  subject: 'Document type',
  format: 'Required format',
  minKB: 'Minimum KB',
  maxKB: 'Maximum KB',
  width: 'Width (px)',
  height: 'Height (px)',
  ratio: 'Aspect ratio (W:H)',
  dpi: 'DPI',
  background: 'Background',
  pageRule: 'Page limit',
  pages: 'PDF pages',
};

const UNIT_WORDS = {
  exact: 'exact',
  min: 'min',
  max: 'max',
  white: 'white',
  transparent: 'transparent',
  photograph: 'photograph',
  signature: 'signature',
};

export function translateSmartFixMessage(message, tr) {
  if (typeof message !== 'string' || !message) return message || '';

  let match = message.match(/^Conflicting (\w+) values\. Enter the intended value\.$/);
  if (match) return tr('Conflicting {field} values. Enter the intended value.', { field: tr(FIELD_LABELS[match[1]] || match[1]) });

  match = message.match(/^Unclear size “(.+)”\. Specify a minimum, maximum or both\.$/);
  if (match) return tr('Unclear size “{size}”. Specify a minimum, maximum or both.', { size: match[1] });

  match = message.match(/^Enter a valid (\w+) value\.$/);
  if (match) return tr('Enter a valid {field} value.', { field: tr(FIELD_LABELS[match[1]] || match[1]) });

  match = message.match(/^Resize to (\d+) × (\d+) px\.$/);
  if (match) return tr('Resize to {width} × {height} px.', { width: match[1], height: match[2] });

  match = message.match(/^Convert to ([A-Z0-9]+)\.$/);
  if (match) return tr('Convert to {format}.', { format: match[1] });

  match = message.match(/^Set density metadata to (\d+) DPI\.$/);
  if (match) return tr('Set density metadata to {dpi} DPI.', { dpi: match[1] });

  match = message.match(/^Resolve (\w+) before continuing\.$/);
  if (match) return tr('Resolve {field} before continuing.', { field: tr(FIELD_LABELS[match[1]] || match[1]) });

  match = message.match(/^Re-encoding can remove metadata and animation\.( Transparent pixels become white\.)?$/);
  if (match) {
    return match[1]
      ? tr('Re-encoding can remove metadata and animation. Transparent pixels become white.')
      : tr('Re-encoding can remove metadata and animation.');
  }

  return tr(message);
}

export function translateSmartFixRow(row, tr) {
  const translateName = (name) => {
    let m = name.match(/^Format · (.+)$/);
    if (m) return tr('Format · {format}', { format: m[1] });
    m = name.match(/^Minimum ([\d.]+) KB$/);
    if (m) return tr('Minimum {size} KB', { size: m[1] });
    m = name.match(/^Maximum ([\d.]+) KB$/);
    if (m) return tr('Maximum {size} KB', { size: m[1] });
    m = name.match(/^(width|height)(?: · (\d+) px)?$/);
    if (m) {
      const label = tr(m[1] === 'width' ? 'Width' : 'Height');
      return m[2] ? `${label} · ${m[2]} px` : label;
    }
    m = name.match(/^Ratio · (.+)$/);
    if (m) return tr('Ratio · {ratio}', { ratio: m[1] });
    m = name.match(/^DPI · (\d+)$/);
    if (m) return tr('DPI · {dpi}', { dpi: m[1] });
    m = name.match(/^Background · (.+)$/);
    if (m) return tr('Background · {background}', { background: tr(UNIT_WORDS[m[1]] || m[1]) });
    m = name.match(/^Content · (.+)$/);
    if (m) return tr('Content · {subject}', { subject: tr(UNIT_WORDS[m[1]] || m[1]) });
    m = name.match(/^Pages · (\w+) (\d+)$/);
    if (m) return tr('Pages · {rule} {count}', { rule: tr(UNIT_WORDS[m[1]] || m[1]), count: m[2] });
    return tr(name);
  };

  const translateValue = (value) => {
    if (typeof value !== 'string') return value;
    const m = value.match(/^([\d,]+) bytes \(([\d.]+) KB\)$/);
    if (m) return tr('{bytes} bytes ({kb} KB)', { bytes: m[1], kb: m[2] });
    const bg = value.match(/^(Light|Dark) corners(, uneven)?$/);
    if (bg) {
      const base = bg[1] === 'Light' ? 'Light corners' : 'Dark corners';
      return bg[2] ? tr(`${base}, uneven`) : tr(base);
    }
    return tr(value);
  };

  return {
    ...row,
    name: translateName(row.name),
    original: translateValue(row.original),
    final: translateValue(row.final),
    statusLabel: tr(row.status),
    originalStatusLabel: tr(row.originalStatus),
    explanation: translateSmartFixMessage(row.explanation, tr),
  };
}
