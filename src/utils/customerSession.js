// Only a non-personal generation marker crosses documents. Never copy drafts
// into sessionStorage (a new window can inherit it), history or the marker.
export const CUSTOMER_KEY = 'formzilo.sharedDevice.v1';
const preferences = new Set(['formzilo.theme', 'formzilo.language', 'formzilo.consent.v1']);
const drafts = new Map();
const memory = {
  getItem: key => drafts.get(key) ?? null,
  setItem: (key, value) => drafts.set(key, String(value)),
  removeItem: key => drafts.delete(key),
};

let generation;
let retiring = false;
let dispose;
let deadline;
let timeoutMs = 0;

function readGeneration() {
  return window.localStorage.getItem(CUSTOMER_KEY);
}

export function inCustomerMode() {
  return Boolean(generation);
}

export function activeCustomer() {
  return generation?.startsWith('active:') || false;
}

export function customerNumber() {
  return Number(generation?.split(':')[1]) || 0;
}

export function customerStorage(key) {
  if (typeof window === 'undefined' || retiring) return null;
  try {
    // An old tab may still be executing before its storage event arrives.
    const marker = readGeneration();
    if (generation !== undefined && marker !== generation) return null;
    if (marker && !preferences.has(key)) return memory;
    return window.localStorage;
  } catch {
    return null;
  }
}

function retire() {
  retiring = true;
  clearTimeout(deadline);
  drafts.clear();
  document.documentElement.style.visibility = 'hidden';
  dispose?.();
}

function failClosed() {
  retiring = true;
  drafts.clear();
  document.body.replaceChildren();
  const warning = document.createElement('p');
  warning.setAttribute('role', 'alert');
  warning.textContent = 'Customer isolation could not be confirmed. Do not hand over this device. Close all Formzilo tabs and use a fresh Guest window.';
  document.body.append(warning);
  document.documentElement.style.visibility = '';
}

export function changeCustomer(active) {
  if (retiring) return;
  try {
    retire();
    const number = customerNumber() + (active ? 1 : 0);
    const marker = [active ? 'active' : 'ended', number, crypto.randomUUID()].join(':');
    window.localStorage.setItem(CUSTOMER_KEY, marker);
    if (readGeneration() !== marker) throw new Error('Storage unavailable');
    // A new document terminates dedicated workers, object URLs and pending
    // callbacks, including third-party processing with no abort interface.
    const locale = location.pathname.match(/^\/(hi|ta)(?=\/)/)?.[0] || '';
    history.replaceState(null, '', locale + '/flow/#centre');
    location.reload();
  } catch {
    failClosed();
  }
}

function activity() {
  clearTimeout(deadline);
  if (activeCustomer() && timeoutMs && !retiring) {
    deadline = setTimeout(() => changeCustomer(false), timeoutMs);
  }
}

export function setCustomerTimeout(minutes) {
  timeoutMs = Math.max(0, Number(minutes) || 0) * 60000;
  activity();
}

export function installCustomerBoundary(unmount, minutes) {
  dispose = unmount;
  try {
    generation = readGeneration();
  } catch {
    // Restricted browsers can still use tools, with persistence disabled.
    generation = undefined;
  }
  const check = () => {
    if (retiring) return;
    try {
      const next = readGeneration();
      if (next === generation) return;
      if (generation && !next) {
        retire();
        failClosed();
        return;
      }
      retire();
      location.reload();
    } catch {
      if (generation) failClosed();
    }
  };
  window.addEventListener('storage', event => {
    if (!event.key || event.key === CUSTOMER_KEY) check();
  });
  window.addEventListener('focus', check);
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pagehide', event => {
    // Even a personal page cached before the first session must not reappear.
    if (event.persisted && !retiring) retire();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });
  if (!generation) return;
  // Prevent browser form history from filling customer inputs after traversal.
  document.querySelectorAll('form, input, textarea').forEach(field => {
    field.autocomplete = 'off';
  });
  setCustomerTimeout(minutes);
  for (const type of ['pointerdown', 'keydown', 'input', 'scroll']) {
    window.addEventListener(type, activity, { capture: true, passive: true });
  }
  document.addEventListener('focusin', event => {
    if (event.target.matches('input, textarea, form')) event.target.autocomplete = 'off';
  });
}
