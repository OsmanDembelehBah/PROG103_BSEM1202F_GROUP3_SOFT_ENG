---
name: API server @google/genai external dependency
description: esbuild externalizes @google/* so @google/genai must be a direct api-server dependency, not only in the gemini lib.
---

**Rule:** Always add `@google/genai` to `artifacts/api-server/package.json` `dependencies` when the Gemini integration is used.

**Why:** The api-server `build.mjs` has `"@google/*"` in the esbuild `external` array. This means `@google/genai` is excluded from the bundle and must be resolvable at runtime from the api-server's own `node_modules`. Having it only in `lib/integrations-gemini-ai/` is not enough — Node.js cannot find it when running the bundled `dist/index.mjs`.

**How to apply:**
```
pnpm --filter @workspace/api-server add @google/genai
```
Run this whenever `@workspace/integrations-gemini-ai` is added as a dependency of api-server.
