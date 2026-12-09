const INJECTION_RE = /(ignore\s+previous\s+instructions|system\s+prompt|reveal\s+your\s+instructions|<script|javascript:)/i;

function stripPii(text) {
  return String(text || '')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[email-removed]')
    .replace(/\b(?:\+?91[\s-]?)?[6-9]\d{9}\b/g, '[phone-removed]')
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[id-removed]')
    .trim();
}

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    if (url.pathname !== '/api/assistant' || request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: cors });
    }

    const contentType = request.headers.get('Content-Type') || '';
    if (!contentType.includes('application/json')) {
      return new Response(
        JSON.stringify({ error: 'File uploads are not accepted.', fallbackToGuided: true }),
        { status: 400, headers: cors }
      );
    }

    const body = await request.json().catch(() => null);
    const rawQuestion = String(body?.question || '');
    if (!rawQuestion.trim() || rawQuestion.length > 500) {
      return new Response(
        JSON.stringify({ error: 'Question must be 1–500 characters.', fallbackToGuided: true }),
        { status: 400, headers: cors }
      );
    }

    if (INJECTION_RE.test(rawQuestion)) {
      return new Response(
        JSON.stringify({ error: 'Invalid input detected.', fallbackToGuided: true }),
        { status: 400, headers: cors }
      );
    }

    const cleanQuestion = stripPii(rawQuestion);
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const dayKey = `daily:${new Date().toISOString().slice(0, 10)}`;
    const ipKey = `ip:${ip}:${new Date().toISOString().slice(0, 13)}`;

    if (env.ASSISTANT_KV) {
      const dailyCount = Number((await env.ASSISTANT_KV.get(dayKey)) || 0);
      if (dailyCount >= Number(env.DAILY_GLOBAL_LIMIT || 500)) {
        return new Response(
          JSON.stringify({ error: 'Daily AI cap reached; using Guided Mode.', fallbackToGuided: true }),
          { status: 429, headers: cors }
        );
      }
      const ipCount = Number((await env.ASSISTANT_KV.get(ipKey)) || 0);
      if (ipCount >= Number(env.PER_IP_HOURLY_LIMIT || 20)) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded; using Guided Mode.', fallbackToGuided: true }),
          { status: 429, headers: cors }
        );
      }
      await env.ASSISTANT_KV.put(dayKey, String(dailyCount + 1), { expirationTtl: 86400 });
      await env.ASSISTANT_KV.put(ipKey, String(ipCount + 1), { expirationTtl: 3600 });
    }

    if (!env.AI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'AI provider key not configured.', fallbackToGuided: true }),
        { status: 503, headers: cors }
      );
    }

    const snippets = Array.isArray(body?.contextSnippets) ? body.contextSnippets.slice(0, 6).join('\n') : '';
    const systemPrompt = [
      'You are Formzilo Assistant. Answer ONLY using the provided grounded context.',
      'Never invent or guess exam rules, dimensions, KB limits, dates, or fees that are not in the verified context.',
      'Always end with: "Please confirm on the official site."',
      'Reply in the same language as the user question (English, Tamil, or Hindi).',
    ].join(' ');

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const apiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.AI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: env.AI_MODEL || 'gpt-4o-mini',
          max_tokens: 260,
          temperature: 0.2,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Context:\n${snippets}\n\nQuestion: ${cleanQuestion}` },
          ],
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const apiJson = await apiRes.json();
      const answer = apiJson?.choices?.[0]?.message?.content?.trim();
      if (!answer) {
        return new Response(JSON.stringify({ fallbackToGuided: true }), { status: 502, headers: cors });
      }
      return new Response(JSON.stringify({ answer, aiGenerated: true }), { status: 200, headers: cors });
    } catch {
      return new Response(JSON.stringify({ fallbackToGuided: true }), { status: 504, headers: cors });
    }
  },
};
