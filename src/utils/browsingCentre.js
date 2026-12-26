/**
 * Formzilo V3 Level 17 — Browsing Centre Mode (17A).
 * Designed for internet cafes, printing centres, and document preparation operators.
 * Keeps customer files strictly in-memory per session, stores operator preferences only,
 * and never introduces payments, subscriptions, or backend services.
 */
import { clearToolHistory } from '../data/featureRegistry.js';
import { loadJsPdf } from './wordToPdf.js';

export * from './operatorPreferences.js';

export function createCustomerSession(counter = 1) {
  return {
    sessionId: `cust-${Date.now()}-${counter}`,
    sessionNumber: counter,
    startedAtIso: new Date().toISOString(),
    customerNote: '',
    objectUrls: [],
  };
}

/**
 * Terminates a customer session: revokes all tracked object URLs, wipes sensitive
 * in-memory state, and clears recent tool history so the next customer sees a clean slate.
 */
export function clearCustomerSessionData({
  objectUrls = [],
  clearRecentTools = true,
  revokeFn = typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function' ? URL.revokeObjectURL : null,
} = {}) {
  let revokedCount = 0;
  for (const url of Array.isArray(objectUrls) ? objectUrls : []) {
    if (typeof url === 'string' && url.startsWith('blob:') && revokeFn) {
      try {
        revokeFn(url);
        revokedCount += 1;
      } catch {
        // Ignore already-revoked URLs
      }
    }
  }
  if (clearRecentTools) {
    clearToolHistory();
  }
  return { ok: true, revokedCount, clearedRecentTools: Boolean(clearRecentTools) };
}

/**
 * Calculates itemized service bill for browsing centre counter use.
 */
export function calculateServiceBill(items = [], discount = 0) {
  const lines = (Array.isArray(items) ? items : [])
    .map((item) => {
      const qty = Math.max(0, Math.floor(Number(item.qty) || 0));
      const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
      const lineTotal = Math.round(qty * unitPrice * 100) / 100;
      return {
        id: String(item.id || ''),
        label: String(item.label || 'Service'),
        qty,
        unitPrice,
        lineTotal,
      };
    })
    .filter((l) => l.qty > 0);

  const subtotal = Math.round(lines.reduce((s, l) => s + l.lineTotal, 0) * 100) / 100;
  const safeDiscount = Math.max(0, Math.min(subtotal, Number(discount) || 0));
  const total = Math.round((subtotal - safeDiscount) * 100) / 100;

  return { lines, subtotal, discount: safeDiscount, total };
}

/**
 * Generates an optional local counter receipt PDF (no payments or backend involved).
 */
export async function exportOperatorReceiptPdf({
  centreName = 'Document & Print Centre',
  sessionNumber = 1,
  bill = { lines: [], subtotal: 0, discount: 0, total: 0 },
  currency = 'INR',
} = {}) {
  const { jsPDF } = await loadJsPdf();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a5', compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  let y = 44;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(String(centreName || 'Document Centre').slice(0, 48), pageW / 2, y, { align: 'center' });
  y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Local Service Receipt  |  Session #${sessionNumber}  |  ${new Date().toLocaleDateString()}`, pageW / 2, y, { align: 'center' });
  y += 20;
  doc.line(32, y, pageW - 32, y);
  y += 18;

  for (const line of bill.lines || []) {
    doc.text(`${line.label} (x${line.qty})`, 36, y);
    doc.text(`${currency} ${line.lineTotal.toFixed(2)}`, pageW - 36, y, { align: 'right' });
    y += 16;
  }

  y += 8;
  doc.line(32, y, pageW - 32, y);
  y += 18;
  if (bill.discount > 0) {
    doc.text('Discount', 36, y);
    doc.text(`-${currency} ${bill.discount.toFixed(2)}`, pageW - 36, y, { align: 'right' });
    y += 16;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Total Payable', 36, y);
  doc.text(`${currency} ${Number(bill.total || 0).toFixed(2)}`, pageW - 36, y, { align: 'right' });
  y += 28;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Generated locally in browser. No customer files or payment records are stored.', pageW / 2, y, { align: 'center' });

  return new Uint8Array(doc.output('arraybuffer'));
}
