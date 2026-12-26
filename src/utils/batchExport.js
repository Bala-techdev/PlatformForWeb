import { readBinaryBytes } from './validation.js';
import { sanitizeFilename } from './download.js';

export function deduplicateFilename(filename, usedNames) {
  const safe = sanitizeFilename(filename, 'output-file');
  if (!usedNames.has(safe.toLowerCase())) {
    usedNames.add(safe.toLowerCase());
    return safe;
  }
  const dot = safe.lastIndexOf('.');
  const stem = dot > 0 ? safe.slice(0, dot) : safe;
  const ext = dot > 0 ? safe.slice(dot) : '';
  let counter = 2;
  let candidate = `${stem}-${counter}${ext}`;
  while (usedNames.has(candidate.toLowerCase())) {
    counter += 1;
    candidate = `${stem}-${counter}${ext}`;
  }
  usedNames.add(candidate.toLowerCase());
  return candidate;
}

// A single allocator owns every final path, after format-specific normalization.
export async function createOutputZip() {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const usedNames = new Set();
  return {
    add(filename, data) {
      if (!data || data.byteLength === 0) throw new Error('Cannot export an empty file.');
      const name = deduplicateFilename(filename, usedNames);
      zip.file(name, data);
      return name;
    },
    async finish(options = {}) {
      if (!usedNames.size) throw new Error('No completed output files available to package into ZIP.');
      return zip.generateAsync({ ...options, type: 'blob' });
    },
  };
}

export async function buildOutputZip(outputs) {
  const zip = await createOutputZip();
  for (const item of outputs) {
    if (item?.blob instanceof Blob) {
      zip.add(item.filename || 'file', await readBinaryBytes(item.blob));
    }
  }
  return zip.finish({ compression: 'DEFLATE', compressionOptions: { level: 6 } });
}
