# Mercantix

Intelligent wholesale-to-retail trading workspace. Buy inventory in bulk, then resell owned units at retail. **MVP 0.1 is entirely synthetic and local**: no dropshipping, Odoo, vendor connections, real orders, marketplace listings or paid subscriptions.

## Run locally

Requires Node.js 22.18+ and npm.

```bash
npm ci
npm run dev
# Open http://localhost:3000
```

```bash
npm run typecheck
npm test
npm run build
npm start
```

The interface is in French with English module names. Use the navigation to explore Market Intelligence, Supplier Sourcing, Product Explorer, Opportunities, Procurement, Inventory, Sales and Risk & Profitability. The overview summarizes simulated transactions.

### Try the workflow
1. Compare synthetic offers by country and ROI.
2. Select **Simuler**, enter a wholesale quantity at or above the MOQ, then create a simulated purchase.
3. Receive the purchase in Procurement and verify the inventory.
4. Record a simulated sale of owned inventory; quantities and realized profit update.
5. Stress-test price declines and acquisition cost increases. The top-right reset button clears local simulated transactions.

All supplier names, quantities, prices, demand, historical values and fees are fictional. All financial figures are EUR excluding VAT. Landed cost = wholesale price + inbound transport; profit = retail HT price − landed cost − rounded marketplace fee − fulfillment − reserve. Margin = profit / retail price; ROI = profit / landed cost. This is not a full accounting or tax model and excludes additional costs such as storage and compliance. Demand is a fabricated estimate, never observed sales.

## Structure
- `app/`: Next.js App Router, responsive Tailwind/CSS UI, read-only demo API (`GET /api/opportunities?country=ES`).
- `lib/`: typed sample data and pure domain operations, no external calls.
- `tests/`: Node test runner for unit economics, minimum quantities, purchase/receipt/sale, overselling and scenario analysis.
- `database/001_initial.sql`: proposed PostgreSQL schema for future Neon use, not applied.
- `docs/market-research.md`: preserved preliminary research.
- `docs/architecture.md`: architecture and limitations.

## Future Neon / Vercel
The app currently requires **no credentials and no database**. In a future stage provision a Neon database, apply validated migrations and add a server-only repository implementation with transaction enforcement and authentication. Never put DATABASE_URL in NEXT_PUBLIC_* or commit real .env files.

To deploy the demo later, import this GitHub project in Vercel and select Next.js with npm build defaults. Use a compatible Node runtime and review the plan's commercial-use terms before using it commercially. No deployment has been requested or performed. The demo does not need environment variables. A production deployment with real commerce requires an entirely separate approval and compliance stage.

## Security / licensing
Public repository: no secrets, confidential catalogs, customer information, or unlicensed datasets. Real connectors must be authorized and validate source provenance, exact product matching, geographic/time coverage, data rights and freshness. Do not execute real transactions without explicit human approval.
