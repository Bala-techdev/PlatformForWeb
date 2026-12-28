export function translatePdfMessage(message, tr) {
  if (typeof message !== 'string' || !message) return message || '';

  let m = message.match(/^Rendering page (\d+) of (\d+)\.\.\.$/);
  if (m) return tr('Rendering page {current} of {total}...', { current: m[1], total: m[2] });

  m = message.match(/^Testing scale ([\d.]+)x for (\d+) KB target\.\.\.$/);
  if (m) return tr('Testing scale {scale}x for {target} KB target...', { scale: m[1], target: m[2] });

  m = message.match(/^Running OCR on page (\d+) of (\d+)\.\.\.$/);
  if (m) return tr('Running OCR on page {current} of {total}...', { current: m[1], total: m[2] });

  m = message.match(/^Reading page (\d+) of (\d+)\.\.\.$/);
  if (m) return tr('Reading page {current} of {total}...', { current: m[1], total: m[2] });

  m = message.match(/^Extracting page (\d+) of (\d+)\.\.\.$/);
  if (m) return tr('Extracting page {current} of {total}...', { current: m[1], total: m[2] });

  m = message.match(/^Processing page (\d+) of (\d+)\.\.\.$/);
  if (m) return tr('Processing page {current} of {total}...', { current: m[1], total: m[2] });

  m = message.match(/^Stamping page (\d+) of (\d+)\.\.\.$/);
  if (m) return tr('Stamping page {current} of {total}...', { current: m[1], total: m[2] });

  m = message.match(/^Numbering page (\d+) of (\d+)\.\.\.$/);
  if (m) return tr('Numbering page {current} of {total}...', { current: m[1], total: m[2] });

  m = message.match(/^Watermarking page (\d+) of (\d+)\.\.\.$/);
  if (m) return tr('Watermarking page {current} of {total}...', { current: m[1], total: m[2] });

  m = message.match(/^Compressing (.+) \((\d+)\/(\d+)\)\.\.\.$/);
  if (m) return tr('Compressing {name} ({current}/{total})...', { name: m[1], current: m[2], total: m[3] });

  m = message.match(/^File (\d+), page (\d+)$/);
  if (m) return tr('File {file}, page {page}', { file: m[1], page: m[2] });

  m = message.match(/^page (\d+)$/);
  if (m) return tr('page {page}', { page: m[1] });

  m = message.match(/^Page (\d+)$/);
  if (m) return tr('Page {page}', { page: m[1] });

  m = message.match(/^Possible visual duplicate of (.+)\.$/);
  if (m) return tr('Possible visual duplicate of {target}.', { target: m[1].replace(/File (\d+), page (\d+)/g, (_, f, p) => tr('File {file}, page {page}', { file: f, page: p })).replace(/page (\d+)/g, (_, p) => tr('page {page}', { page: p })) });

  m = message.match(/^Output PDF is ([\d,]+) bytes, which exceeds the (\d+) KB limit\. Try fewer images or lower scale\.$/);
  if (m) return tr('Output PDF is {bytes} bytes, which exceeds the {target} KB limit. Try fewer images or lower scale.', { bytes: m[1], target: m[2] });

  m = message.match(/^Initializing OCR \((.+)\)\.\.\.$/);
  if (m) return tr('Initializing OCR ({lang})...', { lang: m[1] });

  m = message.match(/^Checking (.+)…$/);
  if (m) return tr('Checking {target}…', { target: translatePdfMessage(m[1], tr) });

  m = message.match(/^Above the (\d+) KB target: (.+)\. These files are included in the ZIP\.$/);
  if (m) return tr('Above the {target} KB target: {files}. These files are included in the ZIP.', { target: m[1], files: m[2] });

  m = message.match(/^Output exceeds the (\d+) KB target \(([\d,]+) bytes\)\. Try removing pages or increasing the target\.$/);
  if (m) return tr('Output exceeds the {target} KB target ({bytes} bytes). Try removing pages or increasing the target.', { target: m[1], bytes: m[2] });

  m = message.match(/^Invalid page range token "(.+)"\.$/);
  if (m) return tr('Invalid page range token "{token}".', { token: m[1] });

  m = message.match(/^Page (\d+) is out of range \(1-(\d+)\)\.$/);
  if (m) return tr('Page {page} is out of range (1-{total}).', { page: m[1], total: m[2] });

  m = message.match(/^Page (\d+) is too small for this layout\.$/);
  if (m) return tr('Page {page} is too small for this layout.', { page: m[1] });

  return tr(message);
}
