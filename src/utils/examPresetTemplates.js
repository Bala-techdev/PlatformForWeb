/**
 * Single-source-of-truth template helpers derived from exam preset slot objects.
 * Prevents hardcoded pixel/KB mismatches between the tool engine, tables, and FAQs.
 */

export function formatSlotDimensions(slot) {
  if (!slot) return '';
  return `${slot.widthPx} × ${slot.heightPx} px`;
}

export function formatSlotKbRange(slot) {
  if (!slot) return '';
  return `${slot.minKB} KB – ${slot.maxKB} KB`;
}

export function formatSlotSpec(slot) {
  if (!slot) return '';
  const fmt = slot.outputFormat || 'JPG';
  const dpi = slot.dpi ? `${slot.dpi} DPI ` : '';
  return `${slot.label}: ${formatSlotDimensions(slot)} (${formatSlotKbRange(slot)}, ${dpi}${fmt})`;
}

export function formatExamSlotsSummary(exam) {
  if (!exam || !Array.isArray(exam.slots) || exam.slots.length === 0) {
    return 'Check the active official notification for exact dimensions and KB limits.';
  }
  return exam.slots.map(formatSlotSpec).join('; ');
}
