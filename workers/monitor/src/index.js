import watchlist from '../watchlist.json';

const DEFAULT_UA = 'Formzilo-Monitor/1.0 (+https://formzilo.in/how-we-verify)';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Normalizes HTML by removing scripts, styles, common timestamps/counters, and excess whitespace.
 */
export function normalizeHtmlContent(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, ' ')
    .replace(/\bVisitors?\s*:\s*\d+\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function sha256Hex(input) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Checks robots.txt for User-Agent * or Formzilo-Monitor disallow rules.
 */
async function isAllowedByRobots(targetUrl, userAgent, timeoutMs) {
  try {
    const parsed = new URL(targetUrl);
    const robotsUrl = `${parsed.origin}/robots.txt`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(timeoutMs, 5000));
    const res = await fetch(robotsUrl, {
      headers: { 'User-Agent': userAgent },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return true;
    const text = await res.text();
    const lines = text.split(/\r?\n/);
    let appliesToAll = false;
    for (const rawLine of lines) {
      const line = rawLine.split('#')[0].trim();
      if (!line) continue;
      if (
        /^user-agent:\s*\*/i.test(line) ||
        /^user-agent:\s*formzilo-monitor/i.test(line) ||
        /^user-agent:\s*examsnap-monitor/i.test(line)
      ) {
        appliesToAll = true;
      } else if (/^user-agent:/i.test(line)) {
        appliesToAll = false;
      } else if (appliesToAll && /^disallow:\s*(.+)$/i.test(line)) {
        const rulePath = line.replace(/^disallow:\s*/i, '').trim();
        if (rulePath === '/' || (rulePath && parsed.pathname.startsWith(rulePath))) {
          return false;
        }
      }
    }
    return true;
  } catch {
    return true;
  }
}

async function fetchWithRetry(url, userAgent, timeoutMs, maxRetries) {
  let lastError = null;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const res = await fetch(url, {
        headers: {
          'User-Agent': userAgent,
          Accept: 'text/html,application/pdf,*/*;q=0.8',
        },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        await sleep(800 * (attempt + 1));
      }
    }
  }
  throw lastError || new Error('Fetch failed');
}

function summarizeDiff(prevSnippet, nextSnippet) {
  if (!prevSnippet) return 'Initial baseline snapshot captured.';
  if (prevSnippet === nextSnippet) return 'Content hash changed in non-preview section.';
  return `Before: "${prevSnippet.slice(0, 120)}" | After: "${nextSnippet.slice(0, 120)}"`;
}

async function sendAlert(env, payload) {
  const message = `[Formzilo Monitor] ${payload.exam} (${payload.id})\nURL: ${payload.url}\nEvent: ${payload.event}\nDetails: ${payload.summary}`;

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text: message,
      }),
    }).catch(() => {});
  }

  if (env.ALERT_WEBHOOK_URL) {
    await fetch(env.ALERT_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, text: message }),
    }).catch(() => {});
  }
}

async function runMonitorSweep(env) {
  const userAgent = env.USER_AGENT || DEFAULT_UA;
  const rateLimitMs = Number(env.RATE_LIMIT_MS) || 1500;
  const timeoutMs = Number(env.FETCH_TIMEOUT_MS) || 10000;
  const maxRetries = Number(env.MAX_RETRIES) || 2;
  const failureThreshold = Number(env.FAILURE_ALERT_THRESHOLD) || 3;
  const nowIso = new Date().toISOString();

  const reviewQueueRaw = await env.MONITOR_KV.get('review_queue', 'json');
  const reviewQueue = Array.isArray(reviewQueueRaw) ? reviewQueueRaw : [];

  for (const item of watchlist) {
    const kvKey = `source:${item.id}`;
    const existing = (await env.MONITOR_KV.get(kvKey, 'json')) || {
      sourceId: item.id,
      exam: item.exam,
      url: item.url,
      hash: null,
      snippet: '',
      lastChecked: null,
      lastChanged: null,
      consecutiveFailures: 0,
      lastError: null,
      status: 'pending',
    };

    try {
      const robotsOk = await isAllowedByRobots(item.url, userAgent, timeoutMs);
      if (!robotsOk) {
        existing.lastChecked = nowIso;
        existing.status = 'manual-check-required';
        existing.lastError = 'Disallowed by robots.txt; check manually.';
        await env.MONITOR_KV.put(kvKey, JSON.stringify(existing));
        await sleep(rateLimitMs);
        continue;
      }

      const res = await fetchWithRetry(item.url, userAgent, timeoutMs, maxRetries);
      let hash = '';
      let snippet = '';

      if (item.type === 'pdf') {
        const buffer = await res.arrayBuffer();
        hash = await sha256Hex(buffer);
        snippet = `PDF bytes=${buffer.byteLength}`;
      } else {
        const html = await res.text();
        const normalized = normalizeHtmlContent(html);
        hash = await sha256Hex(normalized);
        snippet = normalized.slice(0, 240);
      }

      const changed = Boolean(existing.hash && existing.hash !== hash);
      const diffSummary = changed ? summarizeDiff(existing.snippet, snippet) : '';

      existing.lastChecked = nowIso;
      existing.consecutiveFailures = 0;
      existing.lastError = null;
      existing.status = changed ? 'needs-recheck' : 'unchanged';

      if (changed) {
        existing.lastChanged = nowIso;
        const alertPayload = {
          id: item.id,
          exam: item.exam,
          url: item.url,
          event: 'content-changed',
          summary: diffSummary,
          detectedAt: nowIso,
        };
        reviewQueue.unshift(alertPayload);
        await sendAlert(env, alertPayload);
      }

      existing.hash = hash;
      existing.snippet = snippet;
      await env.MONITOR_KV.put(kvKey, JSON.stringify(existing));
    } catch (err) {
      existing.lastChecked = nowIso;
      existing.consecutiveFailures = (existing.consecutiveFailures || 0) + 1;
      existing.lastError = err instanceof Error ? err.message : String(err);
      existing.status = existing.consecutiveFailures >= failureThreshold ? 'fetch-error' : existing.status;
      await env.MONITOR_KV.put(kvKey, JSON.stringify(existing));

      if (existing.consecutiveFailures === failureThreshold) {
        const alertPayload = {
          id: item.id,
          exam: item.exam,
          url: item.url,
          event: 'repeated-fetch-failure',
          summary: `${existing.consecutiveFailures} consecutive failures: ${existing.lastError}`,
          detectedAt: nowIso,
        };
        reviewQueue.unshift(alertPayload);
        await sendAlert(env, alertPayload);
      }
    }

    await sleep(rateLimitMs);
  }

  await env.MONITOR_KV.put('review_queue', JSON.stringify(reviewQueue.slice(0, 100)));
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runMonitorSweep(env));
  },

  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/monitor-status') {
      const list = await Promise.all(
        watchlist.map(async (item) => {
          const data = await env.MONITOR_KV.get(`source:${item.id}`, 'json');
          return {
            sourceId: item.id,
            lastChecked: data?.lastChecked || null,
            status: data?.status || 'pending',
          };
        })
      );
      return new Response(JSON.stringify({ sources: list }), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    if (url.pathname === '/api/review-queue') {
      const auth = request.headers.get('Authorization') || '';
      const expected = env.REVIEW_TOKEN ? `Bearer ${env.REVIEW_TOKEN}` : '';
      if (!expected || auth !== expected) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const queue = (await env.MONITOR_KV.get('review_queue', 'json')) || [];
      return new Response(JSON.stringify({ pendingReviews: queue }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response('Formzilo Rule Monitor Worker', { status: 200 });
  },
};
