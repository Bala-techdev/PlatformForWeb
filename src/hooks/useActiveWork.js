import { useEffect } from 'react';
import { setActiveWorkBusy } from '../utils/offlineManager.js';

/**
 * Registers application-level active work while `isActive` is true and
 * automatically unregisters when work completes, resets, cancels, or unmounts.
 * Never persists any user file, draft, or personal value.
 */
export function useActiveWork(workId, isActive, reason = 'processing') {
  useEffect(() => {
    if (!workId) return undefined;
    setActiveWorkBusy(workId, Boolean(isActive), reason);
    return () => {
      setActiveWorkBusy(workId, false);
    };
  }, [workId, isActive, reason]);
}
