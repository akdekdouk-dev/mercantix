import {supplierImage} from "./supplier-images.ts";
export type Platform = "alibaba" | "1688";
export type ObservedOffer = {
  source: Platform; query: string; observedAt: string; fetchedAt: string | null;
  title: string; url: string; imageUrl:string|null; price: number; currency: "USD" | "CNY";
  moq: string | null; supplier: string;
};
type Snapshot = { source: Platform; query: string; observedAt: string; fetchedAt: string | null; rows: unknown[] };
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const validDate = (v: unknown): v is string => typeof v === "string" && Number.isFinite(Date.parse(v));
export function summarizeHistory(history: unknown) {
  if (!Array.isArray(history)) throw new Error("Historique invalide");
  const snapshots: Snapshot[] = history.map<Snapshot>((s: unknown) => {
    if (!object(s) || (s.source !== "alibaba" && s.source !== "1688") ||
        typeof s.query !== "string" || !validDate(s.observedAt) || !Array.isArray(s.rows))
      throw new Error("Recherche enregistrée invalide");
    return {source:s.source, query:s.query, observedAt:s.observedAt,
      fetchedAt:validDate(s.fetchedAt) ? s.fetchedAt : null, rows:s.rows};
  }).sort((a,b) => Date.parse(b.observedAt) - Date.parse(a.observedAt));
  const unique = new Map<string, ObservedOffer>();
  for (const s of snapshots) for (const r of s.rows) {
    if (!object(r) || typeof r.title !== "string" || !r.title.trim() ||
        typeof r.url !== "string" || typeof r.price !== "number" || !Number.isFinite(r.price) ||
        r.price <= 0 || (s.source === "alibaba" ? r.currency !== "USD" : r.currency !== "CNY")) continue;
    let url: URL;
    try { url = new URL(r.url); } catch { continue; }
    const domain = s.source === "alibaba" ? "alibaba.com" : "1688.com";
    if (url.protocol !== "https:" || url.username || url.password ||
        !(url.hostname === domain || url.hostname.endsWith("." + domain))) continue;
    url.hash = "";
    const key = s.source + ":" + url.href;
    if (unique.has(key)) continue;
    unique.set(key, {source:s.source, query:s.query, observedAt:s.observedAt, fetchedAt:s.fetchedAt,
      title:r.title, url:url.href, imageUrl:supplierImage(r.imageUrl), price:r.price, currency:s.source === "alibaba" ? "USD" : "CNY",
      moq:typeof r.moq === "string" && r.moq.trim() ? r.moq : null,
      supplier:typeof r.supplier === "string" && r.supplier.trim() ? r.supplier.trim() : "Inconnu"});
  }
  const offers = [...unique.values()];
  const suppliers = new Set(offers.filter(o => o.supplier.toLowerCase() !== "inconnu")
    .map(o => o.source + ":" + o.supplier.toLowerCase()));
  return {offers, supplierCount:suppliers.size, searchCount:snapshots.length,
    latest:snapshots[0]?.observedAt ?? null,
    platforms:(["alibaba","1688"] as const).map(source => ({
      source, searches:snapshots.filter(s => s.source === source).length,
      offers:offers.filter(o => o.source === source).length,
    }))};
}
