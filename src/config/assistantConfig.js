/**
 * Feature flags for Formzilo Assistant.
 * Layer A (Guided local assistant) is ON by default.
 * Layer B (Cloudflare Worker AI chat) is OFF by default.
 */
export const ASSISTANT_GUIDED_ENABLED = import.meta.env.VITE_ASSISTANT_GUIDED !== 'false';
export const ASSISTANT_AI_ENABLED = import.meta.env.VITE_ASSISTANT_AI === 'true';
export const ASSISTANT_API_ENDPOINT = import.meta.env.VITE_ASSISTANT_API_URL || '/api/assistant';
