export type Country = "ES" | "FR" | "DE";
export type Product = {
  id: string;
  name: string;
  category: string;
  sku: string;
};
export type Supplier = {
  id: string;
  name: string;
  country: string;
  leadDays: number;
};
export type Offer = {
  id: string;
  productId: string;
  supplierId: string;
  unitCost: number;
  inbound: number;
  moq: number;
  available: number;
  observedAt: string;
};
export type Market = {
  id: string;
  productId: string;
  country: Country;
  channel: string;
  price: number;
  feeBps: number;
  fulfillment: number;
  reserve: number;
  monthlyDemand: number;
  observedAt: string;
  history: number[];
};
export type Opportunity = {
  id: string;
  product: Product;
  supplier: Supplier;
  offer: Offer;
  market: Market;
  economics: Economics;
};
export type Economics = {
  landed: number;
  fee: number;
  profit: number;
  margin: number;
  roi: number;
};
export type Purchase = {
  id: string;
  offerId: string;
  marketId: string;
  quantity: number;
  landed: number;
  status: "planned" | "received";
};
export type Sale = {
  id: string;
  purchaseId: string;
  marketId: string;
  quantity: number;
  revenue: number;
  profit: number;
};
export type Ledger = { purchases: Purchase[]; sales: Sale[] };
export const initialLedger: Ledger = { purchases: [], sales: [] };
export const money = (cents: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
    cents / 100,
  );
export const percent = (n: number) => (n * 100).toFixed(1) + " %";
export function economics(
  offer: Pick<Offer, "unitCost" | "inbound">,
  market: Pick<Market, "price" | "feeBps" | "fulfillment" | "reserve">,
): Economics {
  const landed = offer.unitCost + offer.inbound;
  const fee = Math.round((market.price * market.feeBps) / 10000);
  const profit =
    market.price - landed - fee - market.fulfillment - market.reserve;
  return {
    landed,
    fee,
    profit,
    margin: market.price > 0 ? profit / market.price : 0,
    roi: landed > 0 ? profit / landed : 0,
  };
}
export function remaining(ledger: Ledger, purchase: Purchase) {
  return purchase.status === "received"
    ? purchase.quantity -
        ledger.sales
          .filter((s) => s.purchaseId === purchase.id)
          .reduce((n, s) => n + s.quantity, 0)
    : 0;
}
export function planPurchase(
  ledger: Ledger,
  opportunity: Opportunity,
  quantity: number,
  id: string,
): Ledger {
  const { offer, market } = opportunity;
  const committed = ledger.purchases
    .filter((p) => p.offerId === offer.id)
    .reduce((n, p) => n + p.quantity, 0);
  if (
    !Number.isSafeInteger(quantity) ||
    quantity < offer.moq ||
    quantity > offer.available - committed
  )
    throw new Error(
      "Quantité hors minimum de commande ou stock fournisseur simulé.",
    );
  if (ledger.purchases.some((p) => p.id === id))
    throw new Error("Identifiant déjà utilisé.");
  return {
    ...ledger,
    purchases: [
      ...ledger.purchases,
      {
        id,
        offerId: offer.id,
        marketId: market.id,
        quantity,
        landed: opportunity.economics.landed,
        status: "planned",
      },
    ],
  };
}
export function receivePurchase(ledger: Ledger, purchaseId: string): Ledger {
  if (
    !ledger.purchases.some((p) => p.id === purchaseId && p.status === "planned")
  )
    throw new Error("Commande non disponible.");
  return {
    ...ledger,
    purchases: ledger.purchases.map((p) =>
      p.id === purchaseId ? { ...p, status: "received" } : p,
    ),
  };
}
export function recordSale(
  ledger: Ledger,
  purchaseId: string,
  market: Market,
  quantity: number,
  id: string,
): Ledger {
  const purchase = ledger.purchases.find((p) => p.id === purchaseId);
  if (
    !purchase ||
    purchase.marketId !== market.id ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > remaining(ledger, purchase)
  )
    throw new Error("Stock disponible insuffisant ou marché non associé.");
  if (ledger.sales.some((s) => s.id === id))
    throw new Error("Identifiant déjà utilisé.");
  const e = economics({ unitCost: purchase.landed, inbound: 0 }, market);
  return {
    ...ledger,
    sales: [
      ...ledger.sales,
      {
        id,
        purchaseId,
        marketId: market.id,
        quantity,
        revenue: market.price * quantity,
        profit: e.profit * quantity,
      },
    ],
  };
}
export function scenario(
  offer: Offer,
  market: Market,
  priceDrop: number,
  costRise: number,
) {
  return economics(
    { ...offer, unitCost: Math.round(offer.unitCost * (1 + costRise)) },
    { ...market, price: Math.round(market.price * (1 - priceDrop)) },
  );
}
