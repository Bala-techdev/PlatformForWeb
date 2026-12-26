import { useMemo, useState } from 'react';
import { Award, Barcode, Calculator, QrCode, ShieldAlert, Wifi } from 'lucide-react';
import {
  calculateFileSizeConversions,
  convertUnit,
  decodeQrFromImageSource,
  exportBulkCertificatesPdf,
  exportGuestWifiCardPdf,
  exportPrintableIdSheetPdf,
  generateCode39Svg,
  identifyFileFormatFromBytes,
  inspectDecodedQrContent,
  summarizeUpiDetails,
  verifyQrSettings,
} from '../utils/everydayUtilities.js';
import { triggerBlobDownload } from '../utils/download.js';

export function EverydayUtilitiesPanel({ qrType, fields, qrCanvasRef, darkColor, lightColor, ecl, margin, size, hasLogo }) {
  const [tab, setTab] = useState('qr');
  const [decodedInfo, setDecodedInfo] = useState(null);
  const [decodeMsg, setDecodeMsg] = useState('');

  // Barcode
  const [barcodeValue, setBarcodeValue] = useState('FORMZILO-2026');
  const barcode = useMemo(() => generateCode39Svg(barcodeValue), [barcodeValue]);

  // Bulk certificates & ID card
  const [certNames, setCertNames] = useState('Aarav Sharma\nPriya Dharshini');
  const [idOrg, setIdOrg] = useState('Campus Club');
  const [idName, setIdName] = useState('Aarav Sharma');
  const [idNumber, setIdNumber] = useState('ID-001');

  // File identifier & unit converter
  const [fileInfo, setFileInfo] = useState(null);
  const [sizeVal, setSizeVal] = useState(500);
  const [sizeUnit, setSizeUnit] = useState('KB');
  const [unitVal, setUnitVal] = useState(3.5);
  const [fromUnit, setFromUnit] = useState('cm');
  const [toUnit, setToUnit] = useState('in');

  const readability = useMemo(
    () => verifyQrSettings({ darkColor, lightColor, errorCorrectionLevel: ecl, margin, size, hasLogo }),
    [darkColor, lightColor, ecl, margin, size, hasLogo]
  );
  const upiSummary = useMemo(() => summarizeUpiDetails(fields), [fields]);
  const sizeConv = useMemo(() => calculateFileSizeConversions(sizeVal, sizeUnit), [sizeVal, sizeUnit]);
  const unitOut = useMemo(() => {
    try {
      return convertUnit(unitVal, 'length', fromUnit, toUnit);
    } catch {
      return '—';
    }
  }, [unitVal, fromUnit, toUnit]);

  const handleDecodeQrImage = async (file) => {
    if (!file) return;
    setDecodedInfo(null);
    setDecodeMsg('Inspecting image locally...');
    const res = await decodeQrFromImageSource(file);
    if (!res.ok) {
      setDecodeMsg(res.error);
      return;
    }
    setDecodeMsg(`Decoded ${res.values.length} QR code(s) locally — links are never opened automatically.`);
    setDecodedInfo(inspectDecodedQrContent(res.values[0]));
  };

  const handleIdentifyFile = async (file) => {
    if (!file) return;
    const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
    setFileInfo({ name: file.name, bytes: file.size, ...identifyFileFormatFromBytes(head) });
  };

  return (
    <section
      aria-labelledby="level16-utilities-heading"
      className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4 sm:p-6"
    >
      <h2 id="level16-utilities-heading" className="text-base font-bold text-slate-900 dark:text-white">
        QR Verification &amp; Complementary Local Utilities
      </h2>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Everyday utility tabs">
        {[
          { id: 'qr', label: 'QR Verify & Wi-Fi Card', icon: QrCode },
          { id: 'print', label: 'Barcode, Certs & IDs', icon: Barcode },
          { id: 'files', label: 'File Format & Units', icon: Calculator },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              tab === id
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'qr' ? (
        <div className="grid gap-4 lg:grid-cols-2 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
            <p className="font-bold text-slate-900 dark:text-white">Readability Check (Contrast {readability.contrastRatio}:1)</p>
            {readability.warnings.length > 0 ? (
              <ul className="space-y-1 text-amber-700 dark:text-amber-300 list-disc pl-4">
                {readability.warnings.map((w, idx) => <li key={idx}>{w}</li>)}
              </ul>
            ) : (
              <p className="text-emerald-700 dark:text-emerald-300">Settings look scan-friendly. {readability.note}</p>
            )}

            {qrType === 'upi' ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                <strong>Confirm UPI Details:</strong> {upiSummary.upiId} &middot; {upiSummary.payeeName} &middot; {upiSummary.amountText}
              </div>
            ) : null}

            {qrType === 'wifi' ? (
              <button disabled={!qrCanvasRef}
                type="button"
                onClick={async () => {
                  if (!qrCanvasRef?.current) return;
                  const bytes = await exportGuestWifiCardPdf({
                    ssid: fields.ssid,
                    password: fields.encryption === 'nopass' ? '' : fields.password,
                    encryption: fields.encryption,
                    qrCanvas: qrCanvasRef?.current,
                  });
                  triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), 'guest-wifi-card.pdf');
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
              >
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                Download Printable Guest Wi-Fi Card
              </button>
            ) : null}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
            <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
              Decode QR From Image (Never Auto-Opens Links)
            </p>
            <input type="file" accept="image/*" onChange={(e) => handleDecodeQrImage(e.target.files?.[0])} className="text-xs" />
            {decodeMsg ? <p className="text-[11px] text-slate-600 dark:text-slate-300">{decodeMsg}</p> : null}
            {decodedInfo ? (
              <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-[11px] dark:border-slate-700 dark:bg-slate-900 space-y-1">
                <p className="font-semibold break-all">{decodedInfo.summary}</p>
                {decodedInfo.warning ? <p className="text-amber-700 dark:text-amber-300">{decodedInfo.warning}</p> : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {tab === 'print' ? (
        <div className="grid gap-4 lg:grid-cols-2 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
            <p className="font-bold text-slate-900 dark:text-white">Code 39 Barcode Generator</p>
            <input
              type="text"
              value={barcodeValue}
              onChange={(e) => setBarcodeValue(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-950"
            />
            {barcode.ok ? (
              <div className="space-y-2">
                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-2" aria-label="Barcode preview">
                  <span className="text-[11px] font-mono text-slate-700">Ready: *{barcode.value}* (SVG)</span>
                </div>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(new Blob([barcode.svg], { type: 'image/svg+xml' }), `barcode-${barcode.value}.svg`)}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white"
                >
                  Download Barcode SVG
                </button>
              </div>
            ) : (
              <p className="text-rose-600">{barcode.error}</p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
            <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
              Bulk Certificates &amp; Printable ID Sheet
            </p>
            <textarea
              rows={2}
              value={certNames}
              onChange={(e) => setCertNames(e.target.value)}
              placeholder="One recipient name per line..."
              className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <div className="grid grid-cols-3 gap-1.5">
              <input value={idOrg} onChange={(e) => setIdOrg(e.target.value)} placeholder="Org" className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
              <input value={idName} onChange={(e) => setIdName(e.target.value)} placeholder="Name" className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
              <input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="ID No" className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  const bytes = await exportBulkCertificatesPdf({ names: certNames.split(/\r?\n/) });
                  triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), 'certificates.pdf');
                }}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white"
              >
                Certificates PDF
              </button>
              <button
                type="button"
                onClick={async () => {
                  const bytes = await exportPrintableIdSheetPdf([{ org: idOrg, name: idName, idNumber }]);
                  triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), 'printable-id-sheet.pdf');
                }}
                className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white dark:bg-indigo-600"
              >
                ID Sheet PDF
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'files' ? (
        <div className="grid gap-4 lg:grid-cols-2 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
            <p className="font-bold text-slate-900 dark:text-white">Magic-Byte File Format Identifier</p>
            <input type="file" onChange={(e) => handleIdentifyFile(e.target.files?.[0])} className="text-xs" />
            {fileInfo ? (
              <p className="text-slate-700 dark:text-slate-200">
                Detected: <strong>{fileInfo.format}</strong> ({fileInfo.mime}) — {fileInfo.detail} &middot; {fileInfo.bytes} bytes
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
            <p className="font-bold text-slate-900 dark:text-white">File Size &amp; Unit Converter</p>
            <div className="flex gap-2">
              <input type="number" value={sizeVal} onChange={(e) => setSizeVal(e.target.value)} className="w-24 rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
              <select value={sizeUnit} onChange={(e) => setSizeUnit(e.target.value)} className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950">
                {['B', 'KB', 'MB', 'KiB', 'MiB'].map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
              <span className="self-center text-[11px]">{sizeConv.kibBinary} KiB / {sizeConv.mbDecimal} MB</span>
            </div>
            <div className="flex gap-2">
              <input type="number" value={unitVal} onChange={(e) => setUnitVal(e.target.value)} className="w-24 rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
              <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950">
                {['mm', 'cm', 'm', 'in', 'ft'].map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
              <span className="self-center">→</span>
              <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950">
                {['mm', 'cm', 'm', 'in', 'ft'].map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
              <span className="self-center font-semibold">{unitOut}</span>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
