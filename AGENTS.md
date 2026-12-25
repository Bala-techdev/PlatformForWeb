# Formzilo V3 engineering rules

- Use React, Vite and JavaScript. Preserve Cloudflare Pages compatibility and static hosting.
- Keep public routes, redirects, language prefixes and query presets compatible. Preserve prerendering, hydration, canonical URLs, metadata, structured data and sitemap eligibility.
- Process user files locally in the browser. Never send files, filenames, extracted text, personal inputs, secrets or sensitive URL parameters to analytics or external services.
- Keep file data in memory by default. Scope cancellation and object URLs to the owning workspace. Persist only explicitly approved preferences and restore them after hydration.
- Extend the registry and existing engines. Keep stable feature IDs. Avoid unnecessary dependencies and duplicate processors.
- Never fabricate content, official requirements, evidence or verification dates.
- Track every V3 requirement, its tests, status and limitations in docs/v3. Check the matrix before changing scope.
- Include relevant tests with every implementation. Run npm test, npm run lint and npm run build, then npm run qa and the applicable check:* scripts including check:parity. Build in isolation when generated files must stay untouched. Review intentional route changes against the frozen baseline before updating it.
- Do not merge or deploy automatically.
