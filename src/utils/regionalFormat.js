/**
 * Global regional formatting utilities for Formzilo.
 * Uses standard browser Intl APIs with sensible fallbacks.
 * Note: Currency formatting formats display only — it does NOT perform live exchange-rate conversion.
 */

export function getBrowserLocale(fallback = 'en-US') {
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language;
  }
  return fallback;
}

export function formatRegionalDate(dateInput, { locale = getBrowserLocale(), timeZone, dateStyle = 'medium' } = {}) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle,
      ...(timeZone ? { timeZone } : {}),
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatRegionalNumber(value, { locale = getBrowserLocale(), maximumFractionDigits = 2 } = {}) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '';
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits }).format(num);
  } catch {
    return String(num);
  }
}

export function formatRegionalCurrency(value, { currency = 'USD', locale = getBrowserLocale() } = {}) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '';
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

export function formatMeasurementUnit(value, unit = 'px', locale = getBrowserLocale()) {
  const formatted = formatRegionalNumber(value, { locale });
  return formatted ? `${formatted} ${unit}` : '';
}
