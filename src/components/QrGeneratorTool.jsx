import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, QrCode, RotateCcw } from 'lucide-react';
import { EverydayUtilitiesPanel } from './EverydayUtilitiesPanel.jsx';
import { DocumentPrivacyBanner, DocumentToolErrorBoundary, ToolErrorAlert } from './DocumentToolShell.jsx';
import {
  buildQrPayload,
  exportQrPdf,
  generateQrSvgString,
  getQrContrastRatio,
  isValidUpiId,
  upiAmount,
  renderQrToCanvas,
} from '../utils/qrGeneratorEngine.js';
import { triggerBlobDownload } from '../utils/download.js';

const QR_TYPES = [
  { id: 'url', label: 'URL / Text' },
  { id: 'upi', label: 'UPI Payment' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'vcard', label: 'vCard Contact' },
  { id: 'tel', label: 'Phone' },
  { id: 'sms', label: 'SMS' },
  { id: 'mailto', label: 'Email' },
];

export function QrGeneratorTool({ defaultType = 'url' }) {
  const [qrType, setQrType] = useState(defaultType);
  const [fields, setFields] = useState({
    text: 'https://formzilo.in',
    upiId: 'merchant@okaxis',
    payeeName: 'Student Store',
    amount: '',
    note: '',
    ssid: 'StudyRoomWiFi',
    password: '',
    encryption: 'WPA',
    hidden: false,
    phone: '+919876543210',
    message: '',
    email: 'hello@example.com',
    subject: '',
    body: '',
    fullName: 'Aarav Sharma',
    org: '',
    url: '',
  });

  const [size, setSize] = useState(300);
  const [ecl, setEcl] = useState('M');
  const [margin, setMargin] = useState(2);
  const [darkColor, setDarkColor] = useState('#0f172a');
  const [lightColor, setLightColor] = useState('#ffffff');
  const [logoDataUrl, setLogoDataUrl] = useState('');
  const [error, setError] = useState('');

  const canvasRef = useRef(null);

  useEffect(() => {
    setQrType(defaultType);
  }, [defaultType]);

  const payload = useMemo(() => buildQrPayload(qrType, fields), [qrType, fields]);
  const contrastRatio = useMemo(() => getQrContrastRatio(darkColor, lightColor), [darkColor, lightColor]);
  const upiInvalid = qrType === 'upi' && !isValidUpiId(fields.upiId);

  const amountInvalid = qrType === 'upi' && upiAmount(fields.amount) === null;
  const wifiInvalid = qrType === 'wifi' && (!fields.ssid.trim() || (fields.encryption !== 'nopass' && !fields.password));
  const job = useMemo(() => ({
    payload: wifiInvalid ? '' : payload,
    options: { darkColor, lightColor, errorCorrectionLevel: ecl, margin: Number(margin), size: Number(size) || 300, logoDataUrl },
  }), [payload, wifiInvalid, darkColor, lightColor, ecl, margin, size, logoDataUrl]);
  const [rendered, setRendered] = useState(null);
  const ready = rendered === job;

  useEffect(() => {
    let active = true;
    setRendered(null);
    setError('');
    const canvas = canvasRef.current;
    canvas.width = canvas.height = 0;
    if (!job.payload) return;
    // Slow logo decoding must not overwrite a newer or cleared code.
    const next = document.createElement('canvas');
    renderQrToCanvas(next, job.payload, job.options).then(output => {
      if (!active || !output) return;
      canvas.width = next.width;
      canvas.height = next.height;
      canvas.getContext('2d').drawImage(next, 0, 0);
      setRendered(job);
    }).catch(err => {
      if (active) setError(err instanceof Error ? err.message : 'Unable to generate QR code.');
    });
    return () => { active = false; };
  }, [job]);

  const handleDownloadPng = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      if (blob) triggerBlobDownload(blob, `formzilo-${qrType}-qr.png`);
    }, 'image/png');
  };

  const handleDownloadSvg = async () => {
    const svg = await generateQrSvgString(payload, {
      darkColor,
      lightColor,
      errorCorrectionLevel: ecl,
      margin: Number(margin),
      size: Number(size) || 300,
    });
    triggerBlobDownload(new Blob([svg], { type: 'image/svg+xml' }), `formzilo-${qrType}-qr.svg`);
  };

  const handleDownloadPdf = async () => {
    if (!canvasRef.current) return;
    const bytes = await exportQrPdf(canvasRef.current, `${qrType.toUpperCase()} QR Code`);
    triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), `formzilo-${qrType}-qr.pdf`);
  };

  const setField = (k, v) => setFields((prev) => ({ ...prev, [k]: v }));

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />

        {/* Type Selector */}
        <div className="flex flex-wrap gap-2">
          {QR_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setQrType(t.id)}
              className={`min-h-[42px] rounded-xl border px-3 text-xs font-semibold ${
                qrType === t.id
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Form */}
          <div className="space-y-4">
            {qrType === 'url' ? (
              <div>
                <label htmlFor="qr-text" className="block text-xs font-semibold">URL or Plain Text</label>
                <textarea
                  id="qr-text"
                  rows={3}
                  value={fields.text}
                  onChange={(e) => setField('text', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            ) : null}

            {qrType === 'upi' ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                  <strong>Note:</strong> Formzilo only encodes a standard <code>upi://pay</code> QR locally. No payment is processed by us.
                </div>
                <input
                  type="text"
                  placeholder="UPI ID (e.g. name@okaxis)"
                  aria-label="UPI ID"
                  value={fields.upiId}
                  onChange={(e) => setField('upiId', e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                {upiInvalid ? (
                  <p className="text-xs font-semibold text-rose-600">
                    Enter a valid UPI ID format (example: name@bank).
                  </p>
                ) : null}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Payee Name"
                    aria-label="Payee Name"
                    value={fields.payeeName}
                    onChange={(e) => setField('payeeName', e.target.value)}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text" inputMode="decimal"
                    placeholder="Amount INR (optional)"
                    aria-label="Amount INR"
                    value={fields.amount}
                    onChange={(e) => setField('amount', e.target.value)}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Transaction Note (optional)"
                  aria-label="Transaction Note"
                  value={fields.note}
                  onChange={(e) => setField('note', e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            ) : null}

            {qrType === 'wifi' ? (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="WiFi Name (SSID)"
                  aria-label="WiFi SSID"
                  value={fields.ssid}
                  onChange={(e) => setField('ssid', e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <select
                    aria-label="WiFi Security"
                    value={fields.encryption}
                    onChange={(e) => setField('encryption', e.target.value)}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="WPA">WPA / WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">No Password</option>
                  </select>
                  <input
                    type="text"
                    placeholder="WiFi Password"
                    aria-label="WiFi Password"
                    value={fields.password}
                    onChange={(e) => setField('password', e.target.value)}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
            ) : null}

            {qrType === 'whatsapp' || qrType === 'tel' || qrType === 'sms' ? (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Phone Number (with country code e.g. +919876543210)"
                  value={fields.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                {qrType !== 'tel' ? (
                  <textarea
                    rows={2}
                    placeholder="Pre-filled message (optional)"
                    value={fields.message}
                    onChange={(e) => setField('message', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                ) : null}
              </div>
            ) : null}

            {qrType === 'mailto' ? (
              <div className="space-y-3">
                <input
                  type="email"
                  placeholder="Recipient Email"
                  value={fields.email}
                  onChange={(e) => setField('email', e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  placeholder="Subject"
                  value={fields.subject}
                  onChange={(e) => setField('subject', e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            ) : null}

            {qrType === 'vcard' ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={fields.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  placeholder="Phone"
                  value={fields.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={fields.email}
                  onChange={(e) => setField('email', e.target.value)}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  placeholder="Organization"
                  value={fields.org}
                  onChange={(e) => setField('org', e.target.value)}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            ) : null}

            {/* Style & Error Correction Options */}
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/40">
              <div>
                <label htmlFor="qr-ecl" className="block text-xs font-semibold">Error Correction</label>
                <select
                  id="qr-ecl"
                  value={ecl}
                  onChange={(e) => setEcl(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="L">L (7%)</option>
                  <option value="M">M (15% Default)</option>
                  <option value="Q">Q (25%)</option>
                  <option value="H">H (30% Best for Logo)</option>
                </select>
              </div>
              <div>
                <label htmlFor="qr-size" className="block text-xs font-semibold">Size ({size}px)</label>
                <input
                  id="qr-size"
                  type="range"
                  min={180}
                  max={512}
                  step={16}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="mt-3 w-full"
                />
              </div>
              <div>
                <label htmlFor="qr-fg" className="block text-xs font-semibold">Foreground</label>
                <input
                  id="qr-fg"
                  type="color"
                  value={darkColor}
                  onChange={(e) => setDarkColor(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 p-1"
                />
              </div>
              <div>
                <label htmlFor="qr-bg" className="block text-xs font-semibold">Background</label>
                <input
                  id="qr-bg"
                  type="color"
                  value={lightColor}
                  onChange={(e) => setLightColor(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 p-1"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold">Optional Center Logo (use Error Correction H)</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const r = new FileReader();
                    r.onload = () => setLogoDataUrl(String(r.result || ''));
                    r.readAsDataURL(f);
                  }}
                  className="mt-1 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Right Preview + Contrast Check + Downloads */}
          <div className="flex flex-col items-center justify-center space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
            {amountInvalid && <p role="alert">Use a positive INR amount with at most two decimal places, or leave it blank.</p>}
            {wifiInvalid && <p role="status">Enter the network name and password, or choose No Password for an open network.</p>}
            <canvas hidden={!ready} ref={canvasRef} className="max-w-full rounded-xl bg-white p-2 shadow-sm" />

            {contrastRatio < 3.5 ? (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-600">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Low contrast ({contrastRatio}:1) — scanners may fail! Use darker foreground / lighter background.
              </p>
            ) : (
              <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                Contrast {contrastRatio}:1 • Tip: Always test-scan with your phone camera before printing.
              </p>
            )}

            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                disabled={!ready} onClick={handleDownloadPng}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" /> PNG
              </button>
              <button
                type="button"
                disabled={!ready} onClick={handleDownloadSvg}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" /> SVG
              </button>
              <button
                type="button"
                disabled={!ready} onClick={handleDownloadPdf}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Download className="h-4 w-4" aria-hidden="true" /> PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoDataUrl('');
                  setDarkColor('#0f172a');
                  setLightColor('#ffffff');
                  setFields((prev) => ({
                    ...prev,
                    password: '',
                    upiId: '',
                    payeeName: '',
                    amount: '',
                    note: '',
                  }));
                }}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Clear Sensitive Data &amp; Reset
              </button>
            </div>
          </div>
        </div>

        <ToolErrorAlert error={error} />
      </div>

      <EverydayUtilitiesPanel
        qrType={qrType}
        fields={fields}
        qrCanvasRef={ready ? canvasRef : null}
        darkColor={darkColor}
        lightColor={lightColor}
        ecl={ecl}
        margin={margin}
        size={size}
        hasLogo={Boolean(logoDataUrl)}
      />
    </DocumentToolErrorBoundary>
  );
}
