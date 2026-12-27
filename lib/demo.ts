import {
  economics,
  type Product,
  type Supplier,
  type Offer,
  type Market,
  type Opportunity,
} from "./model.ts";
// Fictional records: no scraped catalogs, marketplace prices or real product identifiers.
const observedAt = "2026-12-27T09:00:00Z";
export const products: Product[] = [
  {
    id: "p1",
    name: "Organiseur de bureau",
    category: "Maison & bureau",
    sku: "DEMO-001",
  },
  {
    id: "p2",
    name: "Gourde inox 500 ml",
    category: "Lifestyle",
    sku: "DEMO-002",
  },
  {
    id: "p3",
    name: "Support ordinateur pliable",
    category: "Bureau",
    sku: "DEMO-003",
  },
  {
    id: "p4",
    name: "Lot de boîtes de rangement",
    category: "Maison & bureau",
    sku: "DEMO-004",
  },
  {
    id: "p5",
    name: "Trousse de voyage",
    category: "Lifestyle",
    sku: "DEMO-005",
  },
  { id: "p6", name: "Tapis de bureau", category: "Bureau", sku: "DEMO-006" },
];
export const suppliers: Supplier[] = [
  {
    id: "s1",
    name: "Iberia Wholesale (fictif)",
    country: "Espagne",
    leadDays: 4,
  },
  {
    id: "s2",
    name: "Nord Distribution (fictif)",
    country: "France",
    leadDays: 7,
  },
  { id: "s3", name: "EuroStock (fictif)", country: "Allemagne", leadDays: 6 },
];
export const offers: Offer[] = [
  ...products.map((p, i) => ({
    id: "o" + (i + 1),
    productId: p.id,
    supplierId: suppliers[i % 3].id,
    unitCost: [420, 650, 950, 780, 390, 520][i],
    inbound: [80, 95, 120, 130, 70, 100][i],
    moq: [24, 36, 12, 24, 48, 20][i],
    available: [240, 360, 120, 240, 480, 200][i],
    observedAt,
  })),
  {
    id: "o7",
    productId: "p1",
    supplierId: "s2",
    unitCost: 470,
    inbound: 95,
    moq: 12,
    available: 144,
    observedAt,
  },
  {
    id: "o8",
    productId: "p3",
    supplierId: "s1",
    unitCost: 875,
    inbound: 100,
    moq: 24,
    available: 240,
    observedAt,
  },
];
export const markets: Market[] = products.flatMap((p, i) =>
  (["ES", "FR", "DE"] as const).map((country, j) => {
    const price = [1490, 1990, 2790, 1790, 1290, 1590][i] + j * 100;
    return {
      id: p.id + "-" + country,
      productId: p.id,
      country,
      channel: "Amazon (simulé)",
      price,
      feeBps: 1500,
      fulfillment: [320, 370, 460, 420, 290, 330][i] + j * 20,
      reserve: Math.round(price * 0.03),
      monthlyDemand: [180, 250, 95, 110, 220, 150][i] + j * 25,
      observedAt,
      history: [-170, -100, -130, -30, -70, 0].map((delta) => price + delta),
    };
  }),
);
export const opportunities: Opportunity[] = offers.flatMap((offer) =>
  markets
    .filter((m) => m.productId === offer.productId)
    .map((market) => ({
      id: offer.id + "-" + market.id,
      product: products.find((p) => p.id === offer.productId)!,
      supplier: suppliers.find((s) => s.id === offer.supplierId)!,
      offer,
      market,
      economics: economics(offer, market),
    })),
);
export const countryName = { ES: "Espagne", FR: "France", DE: "Allemagne" };
