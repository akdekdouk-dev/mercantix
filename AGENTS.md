# Mercantix — development instructions

- Scope: multi-supplier wholesale purchasing of owned inventory and retail resale; no dropshipping, no Odoo.
- Stack: Next.js App Router, TypeScript strict, Tailwind CSS, future PostgreSQL/Neon and Vercel. Keep domain logic separate from UI and database adapters.
- Preserve docs/market-research.md unless the user specifically asks to revise it. Never fabricate research claims.
- Commercial workflows remain demo-only; explicitly authorized read-only public statistics may be integrated separately: clearly label all synthetic values; no real supplier or marketplace transactions, paid subscriptions, commercial publishing or live connections without explicit authorization.
- All money is integer EUR cents, excluding VAT for this simplified model. Validate quantities, MOQ, available supplier stock, receipt and remaining inventory; reject overselling. Distinguish forecast from observed demand. Show provenance and country/time for external data when integrated.
- Public repository: never commit credentials, private records, real client data, unlicensed datasets or secret-bearing logs. Keep server secrets in environment variables; never expose DATABASE_URL client-side.
- Do not silently change the API, schema, trading model or deployment. Add tests for changed logic. Run npm ci, npm run typecheck, npm test and npm run build; report blocked checks. Use small commits or pull requests and preserve existing changes.
- Future real-mode features require authentication, audited decisions, permissions, transaction idempotency, rate limits, human approval and legal/commercial eligibility checks.

- Mandatory trust gate: real offers are research-only until independently reviewed supplier trust, transaction protection, product compliance, mandatory documents, authenticity, traceability, safety and resale rights are all satisfied for the exact offer, supplier, market and category. Missing/expired evidence blocks; known failure rejects. Never use profitability, platform badges or client input to override. All future real procurement, import, publication and sales handlers must enforce the server-side gate, versioned applicable policy, human approval and durable audit. No live commercial handler may be enabled before these controls exist.
