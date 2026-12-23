import { Suspense, useEffect, useState } from 'react';

// renderToString cannot resolve lazy imports. Keep the same fallback on the
// server and during hydration, then let Suspense load the browser-only UI.
export function ClientSuspense({ children, fallback = null }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? <Suspense fallback={fallback}>{children}</Suspense> : fallback;
}
