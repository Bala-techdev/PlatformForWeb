import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useConsent } from '../context/ConsentContext.jsx';
import { cancelPendingAdSenseLoad, eligiblePlacement, loadAdSenseScriptIfConsented } from '../utils/adScriptLoader.js';

export function AdvertisementFrame({ container }) {
  return (
    <aside aria-label="Advertisement" className="my-8 min-h-[300px] border-y py-4">
      <p className="text-center text-sm font-semibold">Advertisement</p>
      <div ref={container} className="h-[250px]" />
    </aside>
  );
}

export function AdSlot({ placement, disabled = false }) {
  const { consent } = useConsent();
  const location = useLocation();
  const container = useRef(null);
  const allowed = !disabled && placement === 'guide-index' && consent.decided && consent.ads && eligiblePlacement();
  useEffect(() => {
    if (!allowed) return;
    loadAdSenseScriptIfConsented(true, container.current);
    return cancelPendingAdSenseLoad;
  }, [allowed, location.key]);
  return allowed ? <AdvertisementFrame container={container} /> : null;
}
