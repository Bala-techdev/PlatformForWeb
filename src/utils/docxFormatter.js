import { loadDocxLib } from './pdfToWord.js';
import { loadMammoth } from './wordToPdf.js';

let jsZipPromise = null;

async function loadJsZip() {
  if (!jsZipPromise) {
    jsZipPromise = import('jszip').then((m) => m.default || m);
  }
  return jsZipPromise;
}

const ALIGN_MAP = {
  left: 'left',
  center: 'center',
  right: 'right',
  justify: 'both',
};

function ptToTwips(pt) {
  return Math.round(Number(pt) * 20);
}

function inToTwips(inches) {
  return Math.round(Number(inches) * 1440);
}

function ptToHalfPoints(pt) {
  return Math.round(Number(pt) * 2);
}

async function readBlobAsArrayBuffer(blob) {
  if (typeof blob?.arrayBuffer === 'function') {
    return blob.arrayBuffer();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('Failed to read blob.'));
    reader.readAsArrayBuffer(blob);
  });
}

function getOrCreateChild(doc, parent, tagName) {
  const existing = Array.from(parent.childNodes).find((n) => n.nodeName === tagName);
  if (existing) return existing;
  const el = doc.createElementNS(parent.namespaceURI, tagName);
  parent.insertBefore(el, parent.firstChild);
  return el;
}

/**
 * Format an existing .docx ArrayBuffer in-place using JSZip + XML DOM manipulation
 * so existing images, media, and structure are preserved.
 * Falls back to fresh docx generation if XML lacks standard w:body.
 */
export async function formatDocxInPlace(docxArrayBuffer, options = {}) {
  const {
    alignment = 'justify',
    fontFamily = 'Times New Roman',
    fontSizePt = 12,
    lineSpacing = 1.5,
    spaceAfterPt = 8,
    firstLineIndentIn = 0.5,
    marginIn = 1,
    pageNumbers = false,
    cleanExtraSpaces = true,
    cleanBlankLines = true,
  } = options;

  const JSZip = await loadJsZip();
  const zip = await JSZip.loadAsync(docxArrayBuffer);
  const docXmlFile = zip.file('word/document.xml');

  if (!docXmlFile) {
    // Fallback to mammoth + docx regeneration
    const mammoth = await loadMammoth();
    const mammothInput =
      typeof Buffer !== 'undefined'
        ? { buffer: Buffer.from(docxArrayBuffer), arrayBuffer: docxArrayBuffer }
        : { arrayBuffer: docxArrayBuffer };
    const { value: rawText } = await mammoth.extractRawText(mammothInput);
    return generateFormattedDocxFromText(rawText, options);
  }

  const xmlText = await docXmlFile.async('string');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
  const body = xmlDoc.getElementsByTagName('w:body')[0];

  if (!body) {
    const mammoth = await loadMammoth();
    const mammothInput =
      typeof Buffer !== 'undefined'
        ? { buffer: Buffer.from(docxArrayBuffer), arrayBuffer: docxArrayBuffer }
        : { arrayBuffer: docxArrayBuffer };
    const { value: rawText } = await mammoth.extractRawText(mammothInput);
    return generateFormattedDocxFromText(rawText, options);
  }

  const wNs = body.namespaceURI;
  const paragraphs = Array.from(xmlDoc.getElementsByTagName('w:p'));
  let blankRemoved = 0;
  let spacesCleaned = 0;

  for (const p of paragraphs) {
    // Clean text runs inside paragraph
    const textNodes = Array.from(p.getElementsByTagName('w:t'));
    let combinedText = '';
    for (const tNode of textNodes) {
      let val = tNode.textContent || '';
      if (cleanExtraSpaces) {
        const cleaned = val.replace(/[ \t]{2,}/g, ' ');
        if (cleaned !== val) {
          spacesCleaned += 1;
          val = cleaned;
          tNode.textContent = val;
          tNode.setAttribute('xml:space', 'preserve');
        }
      }
      combinedText += val;
    }

    const hasMedia =
      p.getElementsByTagName('w:drawing').length > 0 ||
      p.getElementsByTagName('w:pict').length > 0 ||
      p.getElementsByTagName('w:br').length > 0;

    if (cleanBlankLines && !hasMedia && !combinedText.trim() && p.parentNode === body) {
      body.removeChild(p);
      blankRemoved += 1;
      continue;
    }

    // Apply paragraph properties: alignment, spacing, first-line indent
    const pPr = getOrCreateChild(xmlDoc, p, 'w:pPr');

    const jc = getOrCreateChild(xmlDoc, pPr, 'w:jc');
    jc.setAttribute('w:val', ALIGN_MAP[alignment] || 'left');

    const spacing = getOrCreateChild(xmlDoc, pPr, 'w:spacing');
    spacing.setAttribute('w:line', String(Math.round(Number(lineSpacing) * 240)));
    spacing.setAttribute('w:lineRule', 'auto');
    spacing.setAttribute('w:after', String(ptToTwips(spaceAfterPt)));

    const ind = getOrCreateChild(xmlDoc, pPr, 'w:ind');
    if (Number(firstLineIndentIn) > 0 && p.getElementsByTagName('w:numPr').length === 0) {
      ind.setAttribute('w:firstLine', String(inToTwips(firstLineIndentIn)));
    } else {
      ind.removeAttribute('w:firstLine');
    }

    // Apply run font family & size (preserving bold/italic/underline!)
    const runs = Array.from(p.getElementsByTagName('w:r'));
    for (const r of runs) {
      const rPr = getOrCreateChild(xmlDoc, r, 'w:rPr');
      const rFonts = getOrCreateChild(xmlDoc, rPr, 'w:rFonts');
      rFonts.setAttribute('w:ascii', fontFamily);
      rFonts.setAttribute('w:hAnsi', fontFamily);
      rFonts.setAttribute('w:cs', fontFamily);

      const sz = getOrCreateChild(xmlDoc, rPr, 'w:sz');
      sz.setAttribute('w:val', String(ptToHalfPoints(fontSizePt)));
      const szCs = getOrCreateChild(xmlDoc, rPr, 'w:szCs');
      szCs.setAttribute('w:val', String(ptToHalfPoints(fontSizePt)));
    }
  }

  // Apply page margins on w:sectPr
  const sectPr =
    Array.from(body.childNodes).find((n) => n.nodeName === 'w:sectPr') ||
    (() => {
      const el = xmlDoc.createElementNS(wNs, 'w:sectPr');
      body.appendChild(el);
      return el;
    })();

  const pgMar = getOrCreateChild(xmlDoc, sectPr, 'w:pgMar');
  const marginTwips = String(inToTwips(marginIn));
  pgMar.setAttribute('w:top', marginTwips);
  pgMar.setAttribute('w:right', marginTwips);
  pgMar.setAttribute('w:bottom', marginTwips);
  pgMar.setAttribute('w:left', marginTwips);

  // Add simple footer page numbers if requested and not already present
  if (pageNumbers) {
    const existingFooters = Array.from(sectPr.getElementsByTagName('w:footerReference'));
    if (existingFooters.length === 0) {
      const relsPath = 'word/_rels/document.xml.rels';
      const relsFile = zip.file(relsPath);
      const rId = 'rIdFormziloFooter1';
      if (relsFile) {
        const relsXml = await relsFile.async('string');
        if (!relsXml.includes(rId)) {
          const updatedRels = relsXml.replace(
            '</Relationships>',
            `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer_examsnap.xml"/></Relationships>`
          );
          zip.file(relsPath, updatedRels);
        }
      }

      const contentTypesFile = zip.file('[Content_Types].xml');
      if (contentTypesFile) {
        const ctXml = await contentTypesFile.async('string');
        if (!ctXml.includes('/word/footer_examsnap.xml')) {
          zip.file(
            '[Content_Types].xml',
            ctXml.replace(
              '</Types>',
              '<Override PartName="/word/footer_examsnap.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>'
            )
          );
        }
      }

      zip.file(
        'word/footer_examsnap.xml',
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr><w:jc w:val="center"/></w:pPr>
    <w:r><w:fldChar w:fldCharType="begin"/></w:r>
    <w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>
    <w:r><w:fldChar w:fldCharType="separate"/></w:r>
    <w:r><w:t>1</w:t></w:r>
    <w:r><w:fldChar w:fldCharType="end"/></w:r>
  </w:p>
</w:ftr>`
      );

      const footerRef = xmlDoc.createElementNS(wNs, 'w:footerReference');
      footerRef.setAttribute('w:type', 'default');
      footerRef.setAttribute('r:id', rId);
      sectPr.insertBefore(footerRef, sectPr.firstChild);
    }
  }

  const serializer = new XMLSerializer();
  const updatedXml = serializer.serializeToString(xmlDoc);
  zip.file('word/document.xml', updatedXml);

  const blob = await zip.generateAsync({ type: 'blob' });
  const mammoth = await loadMammoth();
  const buf = await readBlobAsArrayBuffer(blob);
  const mammothInput =
    typeof Buffer !== 'undefined'
      ? { buffer: Buffer.from(buf), arrayBuffer: buf }
      : { arrayBuffer: buf };
  const { value: afterText } = await mammoth.extractRawText(mammothInput);

  return {
    blob,
    afterText,
    method: 'xml-in-place',
    stats: { blankRemoved, spacesCleaned },
  };
}

/**
 * Generate a fresh formatted .docx Blob from pasted plain text using `docx`.
 */
export async function generateFormattedDocxFromText(rawText, options = {}) {
  const {
    alignment = 'justify',
    fontFamily = 'Times New Roman',
    fontSizePt = 12,
    lineSpacing = 1.5,
    spaceAfterPt = 8,
    firstLineIndentIn = 0.5,
    marginIn = 1,
    pageNumbers = false,
    cleanExtraSpaces = true,
    cleanBlankLines = true,
  } = options;

  const { AlignmentType, Document, Footer, Packer, PageNumber, Paragraph, TextRun } =
    await loadDocxLib();

  const docxAlignMap = {
    left: AlignmentType.LEFT,
    center: AlignmentType.CENTER,
    right: AlignmentType.RIGHT,
    justify: AlignmentType.JUSTIFIED,
  };

  let lines = String(rawText || '').split(/\r?\n/);
  let blankRemoved = 0;
  let spacesCleaned = 0;

  if (cleanExtraSpaces) {
    lines = lines.map((line) => {
      const cleaned = line.trim().replace(/\s{2,}/g, ' ');
      if (cleaned !== line) spacesCleaned += 1;
      return cleaned;
    });
  }
  if (cleanBlankLines) {
    const before = lines.length;
    lines = lines.filter((l) => l.trim().length > 0);
    blankRemoved = before - lines.length;
  }

  const paragraphs = lines.map(
    (line) =>
      new Paragraph({
        alignment: docxAlignMap[alignment] || AlignmentType.LEFT,
        spacing: {
          line: Math.round(Number(lineSpacing) * 240),
          after: ptToTwips(spaceAfterPt),
        },
        indent:
          Number(firstLineIndentIn) > 0
            ? { firstLine: inToTwips(firstLineIndentIn) }
            : undefined,
        children: [
          new TextRun({
            text: line,
            font: fontFamily,
            size: ptToHalfPoints(fontSizePt),
          }),
        ],
      })
  );

  if (paragraphs.length === 0) {
    paragraphs.push(new Paragraph({ children: [new TextRun('')] }));
  }

  const marginTwips = inToTwips(marginIn);
  const doc = new Document({
    creator: 'Formzilo',
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: marginTwips,
              right: marginTwips,
              bottom: marginTwips,
              left: marginTwips,
            },
          },
        },
        footers: pageNumbers
          ? {
              default: new Footer({
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        children: [PageNumber.CURRENT],
                        font: fontFamily,
                        size: 20,
                      }),
                    ],
                  }),
                ],
              }),
            }
          : undefined,
        children: paragraphs,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  return {
    blob,
    afterText: lines.join('\n\n'),
    method: 'docx-generated',
    stats: { blankRemoved, spacesCleaned },
  };
}
