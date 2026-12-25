import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  DEFAULT_OPERATOR_PREFS,
  SHARED_DEVICE_LIMITATIONS_NOTE,
  calculateServiceBill,
  clearCustomerSessionData,
  createCustomerSession,
  exportOperatorReceiptPdf,
  loadOperatorPreferences,
  saveOperatorPreferences,
} from '../utils/browsingCentre.js';
import { getRecentRoutes, recordFeatureUsage } from '../data/featureRegistry.js';

describe('Level 17: Browsing Centre Mode', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('isolates customer sessions, revokes object URLs, and clears recent tool lists', () => {
    recordFeatureUsage('/tnpsc-photo-resizer');
    expect(getRecentRoutes()).toContain('/tnpsc-photo-resizer');

    const revokeSpy = vi.fn();
    const s1 = createCustomerSession(1);
    expect(s1.sessionNumber).toBe(1);

    const cleared = clearCustomerSessionData({
      objectUrls: ['blob:https://formzilo.in/123', 'blob:https://formzilo.in/456', 'https://ignored.example/x'],
      clearRecentTools: true,
      revokeFn: revokeSpy,
    });
    expect(cleared.ok).toBe(true);
    expect(cleared.revokedCount).toBe(2);
    expect(revokeSpy).toHaveBeenCalledTimes(2);
    expect(getRecentRoutes()).toEqual([]);
  });

  it('persists operator preferences only without storing customer history', () => {
    expect(DEFAULT_OPERATOR_PREFS.noCustomerHistoryByDefault).toBe(true);
    const saved = saveOperatorPreferences({
      centreName: 'Balaji Print & Form Centre',
      autoClearMinutes: 15,
      noCustomerHistoryByDefault: true,
      currencySymbol: '₹',
      serviceRates: [{ id: 'exam-kit', label: 'Exam Kit', unitPrice: 45 }],
    });
    expect(saved.ok).toBe(true);
    const loaded = loadOperatorPreferences();
    expect(loaded.centreName).toBe('Balaji Print & Form Centre');
    expect(loaded.autoClearMinutes).toBe(15);
    expect(JSON.stringify(loaded)).not.toContain('customer');
    expect(SHARED_DEVICE_LIMITATIONS_NOTE.toLowerCase()).toContain('download');
    expect(SHARED_DEVICE_LIMITATIONS_NOTE.toLowerCase()).toContain('print');
  });

  it('calculates itemized service bills and generates local counter receipt PDFs', async () => {
    const bill = calculateServiceBill(
      [
        { id: 'exam-kit', label: 'Exam Photo & Signature Prep', unitPrice: 30, qty: 2 },
        { id: 'print-bw', label: 'B&W Printout', unitPrice: 3, qty: 5 },
        { id: 'unused', label: 'Unused', unitPrice: 50, qty: 0 },
      ],
      5
    );
    expect(bill.lines.length).toBe(2);
    expect(bill.subtotal).toBe(75);
    expect(bill.total).toBe(70);

    const receiptPdf = await exportOperatorReceiptPdf({
      centreName: 'Balaji Print Centre',
      sessionNumber: 4,
      bill,
    });
    expect(receiptPdf.byteLength).toBeGreaterThan(500);
    expect(new TextDecoder().decode(receiptPdf.slice(0, 5))).toBe('%PDF-');
  });
});
