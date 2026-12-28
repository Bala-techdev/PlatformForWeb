export function translateImageMessage(message, tr) {
  if (typeof message !== 'string' || !message) return message || '';
  let match = message.match(/^Verified at ([\d.]+) KB \(within ([\d.]+)–([\d.]+) KB\)\.$/);
  if (match) return tr('Verified at {actual} KB (within {min}–{max} KB).', { actual: match[1], min: match[2], max: match[3] });
  match = message.match(/^Even at maximum JPEG quality, output is ([\d.]+) KB \(below the ([\d.]+) KB minimum\)\. Increase dimensions or photo detail\.$/);
  if (match) return tr('Even at maximum JPEG quality, output is {actual} KB (below the {min} KB minimum). Increase dimensions or photo detail.', { actual: match[1], min: match[2] });
  match = message.match(/^Even at lowest JPEG quality, output is ([\d.]+) KB \(exceeds the ([\d.]+) KB limit\)\. Reduce pixel dimensions\.$/);
  if (match) return tr('Even at lowest JPEG quality, output is {actual} KB (exceeds the {max} KB limit). Reduce pixel dimensions.', { actual: match[1], max: match[2] });
  match = message.match(/^"(.+)" is empty \(0 bytes\)\.$/);
  if (match) return tr('"{name}" is empty (0 bytes).', { name: match[1] });
  match = message.match(/^Unable to read file header for "(.+)"\.$/);
  if (match) return tr('Unable to read file header for "{name}".', { name: match[1] });
  match = message.match(/^"(.+)" does not match a supported JPEG, PNG, WebP, GIF, BMP, HEIC, AVIF, or PDF file signature\.$/);
  if (match) return tr('"{name}" does not match a supported JPEG, PNG, WebP, GIF, BMP, HEIC, AVIF, or PDF file signature.', { name: match[1] });
  match = message.match(/^"(.+)" exceeds the (\d+) MB browser memory safety limit\.$/);
  if (match) return tr('"{name}" exceeds the {size} MB browser memory safety limit.', { name: match[1], size: match[2] });
  match = message.match(/^Extension "\.(.+)" differs from detected ([A-Z0-9]+) content; using detected format\.$/);
  if (match) return tr('Extension ".{extension}" differs from detected {format} content; using detected format.', { extension: match[1], format: match[2] });
  match = message.match(/^Unable to decode HEIC\/HEIF image locally in this browser \((.*)\)\. Try exporting as JPG or PNG first\.$/);
  if (match) return tr('Unable to decode HEIC/HEIF image locally in this browser ({detail}). Try exporting as JPG or PNG first.', { detail: match[1] });
  return tr(message);
}
