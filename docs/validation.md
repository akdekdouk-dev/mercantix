# Validation — MVP 0.1

Validated in a local Node 24 environment on 27 December 2026:
- `npm run typecheck`: successful.
- `npm test`: four automated domain tests passed (cost/margin math, wholesale MOQ/max/cumulative availability, receipt/sale/stock constraints, stress scenario).
- `npm run build`: successful production Next.js build.
- HTTP smoke test: home returned and rendered; `GET /api/opportunities?country=ES` returned eight synthetic ES opportunities.
- Local headless Chromium smoke test: opened all eight modules; selected Spain and searched by SKU; created a wholesale purchase; received it; confirmed available stock; sold two units and verified stock decreased; reloaded and verified persistence; changed risk slider and verified recalculation; checked mobile navigation and page width at 390px. No page errors.

The browser smoke test is an environment-level verification, not an installed test dependency. To reproduce it manually, use the workflow described in README. The PostgreSQL migration, real supplier/marketplace integrations, Vercel deployment, multi-user authentication, and live financial transactions were not tested or performed.
