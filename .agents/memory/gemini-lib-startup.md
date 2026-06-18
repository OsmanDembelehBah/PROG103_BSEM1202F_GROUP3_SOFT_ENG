---
name: Gemini lib startup crash
description: The image client in integrations-gemini-ai throws at module load if AI_INTEGRATIONS_GEMINI_BASE_URL is not set. Fix with GEMINI_API_KEY fallback.
---

**Rule:** `lib/integrations-gemini-ai/src/image/client.ts` must never throw at load time when `AI_INTEGRATIONS_GEMINI_BASE_URL` is absent. Use the same fallback pattern as `src/client.ts`.

**Why:** The original template was written for the Replit-managed AI integration. When a user provides their own `GEMINI_API_KEY` (no upgrade purchased), the image client crashes the entire API server at startup with `ERR_MODULE_NOT_FOUND`-style error before any request is served.

**How to apply:**
```ts
const apiKey = process.env.AI_INTEGRATIONS_GEMINI_API_KEY ?? process.env.GEMINI_API_KEY;
const baseUrl = process.env.AI_INTEGRATIONS_GEMINI_BASE_URL;
if (!apiKey) throw new Error("GEMINI_API_KEY must be set.");
export const ai = new GoogleGenAI({
  apiKey,
  ...(baseUrl ? { httpOptions: { apiVersion: "", baseUrl } } : {}),
});
```
Apply this pattern to both `src/client.ts` and `src/image/client.ts`.
