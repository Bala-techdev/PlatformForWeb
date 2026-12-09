# Formzilo Assistant Setup (Layer A & Layer B)

## Layer A — Guided Offline Assistant (Default: ON)
- Controlled by `VITE_ASSISTANT_GUIDED` (defaults to `true` unless set to `'false'`).
- Uses `src/utils/assistantEngine.js` with `featureRegistry.js`, `verifiedRules.json`, `exams.js`, and `guides.json`.
- Works 100% offline with zero external API calls.

## Layer B — Retrieval-Grounded AI Chat (Default: OFF)
- Controlled by `VITE_ASSISTANT_AI` (defaults to `false`).
- Only enable after deploying `workers/assistant/`:
  1. Create a KV namespace for rate limiting & daily cost caps:
     ```bash
     cd workers/assistant
     npx wrangler kv namespace create ASSISTANT_KV
     ```
     Paste the `id` into `workers/assistant/wrangler.toml`.
  2. Set the API key secret (never commit keys):
     ```bash
     npx wrangler secret put AI_API_KEY
     ```
  3. Deploy the Worker:
     ```bash
     npx wrangler deploy
     ```
  4. In your frontend build environment, set:
     - `VITE_ASSISTANT_AI=true`
     - `VITE_ASSISTANT_API_URL=https://your-worker.workers.dev/api/assistant`

## Safeguards & Cost Controls
- **No File Uploads**: Rejects non-JSON bodies and never accepts uploaded files or images.
- **PII Stripping**: Emails, Indian phone numbers, and 12-digit Aadhaar-like numbers are stripped client-side and server-side before calling the model.
- **Rate Limits**: `PER_IP_HOURLY_LIMIT` (default 20/hr) and `DAILY_GLOBAL_LIMIT` (default 500/day) automatically fall back to Layer A Guided Mode when reached.
