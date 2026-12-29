# Strategy v0.2 — public data and geographic scenarios
- Live read-only Eurostat statistics API, isoc_ec_ib20, annual, IND_TOTAL, I_BLT12, PC_IND_ILT12, since 2023. Latest nonmissing year per country, observation flags retained. Cache 24h; failures explicit. Indicator includes goods and services and is not product demand or a wealth measure.
- Priority research DE/NL/FR/BE; additional European markets, missing data displayed. No invented ranking or product prices.
- Lille, Charleroi, Liège: user-entered comparable 3PL quotes, logistics-only unit cost. FR/ES tax scenarios are labels, not tax advice or a tax engine. No personal fiscal data stored.
- China/US/Turkey/Europe supplier candidates; credentials, eligibility, data rights, actual quotes and product matching still required. No paid API, purchase, sale, scraping or commercial release. Existing demo remains isolated. Neon not connected.
- Tests added for parser and logistics arithmetic. Deployment and test execution must be verified separately.
