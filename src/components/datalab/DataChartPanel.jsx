import { useMemo, useRef, useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import { triggerBlobDownload } from '../../utils/download.js';

const PIE_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#EF4444', '#84CC16'];

export function DataChartPanel({ rows = [], hasHeader = true }) {
  const headers = useMemo(() => {
    if (!rows.length) return [];
    return hasHeader ? rows[0] : rows[0].map((_, i) => `Col ${i + 1}`);
  }, [rows, hasHeader]);

  const body = useMemo(() => (hasHeader ? rows.slice(1) : rows), [rows, hasHeader]);

  const [catCol, setCatCol] = useState(0);
  const [valCol, setValCol] = useState(Math.min(1, Math.max(0, headers.length - 1)));
  const [chartType, setChartType] = useState('bar'); // 'bar' | 'line' | 'pie'
  const chartContainerRef = useRef(null);

  const exportSvg = () => {
    const svg = chartContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    triggerBlobDownload(new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' }), `datalab-${chartType}-chart.svg`);
  };

  const exportPng = () => {
    const svg = chartContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (blob) triggerBlobDownload(blob, `datalab-${chartType}-chart.png`);
      }, 'image/png');
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  };

  const series = useMemo(() => {
    const map = new Map();
    let invalidCount = 0;
    for (const r of body.slice(0, 500)) {
      const label = String(r[catCol] ?? '').trim() || '(empty)';
      const rawNum = String(r[valCol] ?? '').replace(/,/g, '').trim();
      const num = Number(rawNum);
      if (rawNum === '' || !Number.isFinite(num)) {
        invalidCount += 1;
        continue;
      }
      map.set(label, (map.get(label) || 0) + num);
    }
    const items = Array.from(map.entries())
      .slice(0, 12)
      .map(([label, value]) => ({ label, value }));
    return { items, invalidCount };
  }, [body, catCol, valCol]);

  if (!headers.length || !body.length) return null;

  const maxVal = Math.max(1, ...series.items.map((d) => Math.abs(d.value)));
  const totalVal = series.items.reduce((s, d) => s + Math.max(0, d.value), 0) || 1;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Dataset Visualization (100% Local SVG)
          </h3>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <label className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Category:</span>
            <select
              value={catCol}
              onChange={(e) => setCatCol(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {headers.map((h, i) => (
                <option key={i} value={i}>{h || `Col ${i + 1}`}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Numeric:</span>
            <select
              value={valCol}
              onChange={(e) => setValCol(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {headers.map((h, i) => (
                <option key={i} value={i}>{h || `Col ${i + 1}`}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Chart:</span>
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="bar">Bar Chart</option>
              <option value="line">Line Chart</option>
              <option value="pie">Pie Chart</option>
            </select>
          </label>
          {series.items.length > 0 ? (
            <>
              <button
                type="button"
                onClick={exportSvg}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> SVG
              </button>
              <button
                type="button"
                onClick={exportPng}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> PNG
              </button>
            </>
          ) : null}
        </div>
      </div>
      <div ref={chartContainerRef}>

      {series.invalidCount > 0 ? (
        <p className="text-xs text-amber-700 dark:text-amber-300">
          Skipped {series.invalidCount} row(s) with empty or non-numeric values in the selected numeric column.
        </p>
      ) : null}

      {series.items.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-500">
          Select a numeric column to render a chart from your dataset.
        </p>
      ) : chartType === 'bar' ? (
        <div className="overflow-x-auto">
          <svg viewBox="0 0 600 220" className="h-56 w-full min-w-[320px]" role="img" aria-label="Dataset Bar Chart">
            {series.items.map((d, idx) => {
              const barW = Math.max(16, Math.floor(520 / series.items.length) - 10);
              const x = 40 + idx * (520 / series.items.length);
              const barH = Math.max(4, Math.round((Math.abs(d.value) / maxVal) * 150));
              const y = 175 - barH;
              return (
                <g key={d.label}>
                  <rect x={x} y={y} width={barW} height={barH} rx="4" fill="#4F46E5" />
                  <text x={x + barW / 2} y={y - 5} textAnchor="middle" fontSize="10" fill="currentColor">
                    {Number(d.value.toFixed(1))}
                  </text>
                  <text x={x + barW / 2} y={195} textAnchor="middle" fontSize="10" fill="currentColor">
                    {d.label.slice(0, 10)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      ) : chartType === 'line' ? (
        <div className="overflow-x-auto">
          <svg viewBox="0 0 600 220" className="h-56 w-full min-w-[320px]" role="img" aria-label="Dataset Line Chart">
            <polyline
              fill="none"
              stroke="#4F46E5"
              strokeWidth="3"
              points={series.items
                .map((d, idx) => {
                  const x = 45 + (series.items.length > 1 ? (idx / (series.items.length - 1)) * 510 : 255);
                  const y = 175 - Math.round((Math.abs(d.value) / maxVal) * 145);
                  return `${x},${y}`;
                })
                .join(' ')}
            />
            {series.items.map((d, idx) => {
              const x = 45 + (series.items.length > 1 ? (idx / (series.items.length - 1)) * 510 : 255);
              const y = 175 - Math.round((Math.abs(d.value) / maxVal) * 145);
              return (
                <g key={d.label}>
                  <circle cx={x} cy={y} r="4.5" fill="#10B981" />
                  <text x={x} y={198} textAnchor="middle" fontSize="10" fill="currentColor">
                    {d.label.slice(0, 10)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-6">
          <svg viewBox="0 0 200 200" className="h-48 w-48" role="img" aria-label="Dataset Pie Chart">
            {(() => {
              let acc = 0;
              return series.items.map((d, idx) => {
                const frac = Math.max(0, d.value) / totalVal;
                const start = acc * 2 * Math.PI - Math.PI / 2;
                acc += frac;
                const end = acc * 2 * Math.PI - Math.PI / 2;
                const large = frac > 0.5 ? 1 : 0;
                const x1 = 100 + 80 * Math.cos(start);
                const y1 = 100 + 80 * Math.sin(start);
                const x2 = 100 + 80 * Math.cos(end);
                const y2 = 100 + 80 * Math.sin(end);
                if (frac >= 0.999) {
                  return <circle key={d.label} cx="100" cy="100" r="80" fill={PIE_COLORS[idx % PIE_COLORS.length]} />;
                }
                return (
                  <path
                    key={d.label}
                    d={`M 100 100 L ${x1} ${y1} A 80 80 0 ${large} 1 ${x2} ${y2} Z`}
                    fill={PIE_COLORS[idx % PIE_COLORS.length]}
                  />
                );
              });
            })()}
          </svg>
          <ul className="space-y-1 text-xs">
            {series.items.map((d, idx) => (
              <li key={d.label} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                <span>{d.label}: <strong>{d.value}</strong></span>
              </li>
            ))}
          </ul>
        </div>
      )}
      </div>
    </section>
  );
}
