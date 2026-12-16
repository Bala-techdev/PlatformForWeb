/**
 * Subtle, feature-detected mobile haptic feedback helper.
 * Safe in SSR, tests, and desktop browsers without Vibration API support.
 */
export function triggerHaptic(durationMs = 12) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(durationMs);
    } catch {
      // Ignore browser permission or policy blocks
    }
  }
}
