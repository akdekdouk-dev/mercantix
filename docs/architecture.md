# Mercantix architecture — v0.1
## Current executable demo
Browser → Next.js App Router dashboard → typed demo catalog and pure simulation engine. Browser localStorage persists only a fictional ledger per browser; no login, backend ledger, payment or real data. The read-only demo API returns synthetic opportunities, optionally filtered by country. The UI also imports the same seeded fixtures directly for an offline simulation.

Modules:
- Market Intelligence: synthetic snapshots and demand estimates by Spain, France and Germany.
- Supplier Sourcing: fictional suppliers, offers, availability, lead times and MOQ.
- Product Explorer: product catalog and offer comparison.
- Opportunities: margin/ROI/profit/demand sorting and geo/search filters.
- Procurement: creates a local simulated wholesale order, validates quantity and tracks receipt.
- Inventory: derives received and unsold units from the ledger.
- Sales: sells only received units against their chosen simulated market; updates realized modeled profit.
- Risk & Profitability: sensitivity analysis of retail prices and wholesale unit costs.

## Future integration design
Authorized supplier APIs or supplied CSV → adapter + validation → canonical product matching (GTIN, pack/quantity, brand/variant) → PostgreSQL snapshots with source/time/geo → opportunity calculations → human decision → separate procurement and listing adapters → audit log. Market data providers are not yet selected. Build data-quality gates before adding agents. No AI agent currently runs.

PostgreSQL DDL is proposed in database/001_initial.sql. It is intentionally not connected yet. Before using Neon, validate DDL, add tenant/user authorization, server-side transactions, concurrency-safe stock/quantity validation and idempotency. Configure server-only connection pooling for Vercel. Do not infer demand as actual sales.

## Limitations
Single currency EUR and HT pricing, fixed hypothetical fees and fulfillment/reserve; other business costs, taxes, and market eligibility not modeled. Only one synthetic channel (Amazon label; not connected). No order cancellation, purchase payment, shipment, multi-user access, real stock or automatic execution. Historical points have no real observations or dates; use only for UI demonstration. Local storage can be reset and should not contain confidential data. No production deployment.
