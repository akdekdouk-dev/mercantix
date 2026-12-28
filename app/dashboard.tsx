"use client";
import Strategy from "./strategy";
import SupplierLive from "./supplier-live";
import Seasonal from "./seasonal";
import ObservedCatalog from "./observed-catalog";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Boxes,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Globe2,
  LayoutDashboard,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  Warehouse,
  Menu,
  X,
  Info,
  RotateCcw,
} from "lucide-react";
import {
  countryName,
  markets,
  offers,
  opportunities,
  products,
  suppliers,
} from "../lib/demo";
import {
  initialLedger,
  money,
  percent,
  planPurchase,
  receivePurchase,
  recordSale,
  remaining,
  scenario,
  type Ledger,
  type Opportunity,
  type Purchase,
} from "../lib/model";

const nav = [
  { id: "overview", label: "Vue d’ensemble", icon: LayoutDashboard },
  { id: "seasonal", label: "Seasonal & Event Intelligence", icon: Activity },
  { id: "market", label: "Market Intelligence", icon: ChartNoAxesCombined },
  { id: "sourcing", label: "Supplier Sourcing", icon: Globe2 },
  { id: "products", label: "Product Explorer", icon: PackageSearch },
  { id: "opportunities", label: "Opportunities", icon: BarChart3 },
  { id: "procurement", label: "Procurement", icon: ShoppingCart },
  { id: "inventory", label: "Inventory", icon: Warehouse },
  { id: "sales", label: "Sales", icon: Store },
  { id: "observed", label: "Real Price Research", icon: PackageSearch },
  { id: "strategy", label: "Logistics & Market Strategy", icon: Globe2 },
  { id: "risk", label: "Risk & Profitability", icon: ShieldCheck },
] as const;
type Page = (typeof nav)[number]["id"];
const metadata: Record<Page, [string, string]> = {
  overview: [
    "Vue d’ensemble",
    "Pilotez vos opportunités de commerce de gros et de revente au détail.",
  ],
  seasonal: ["Seasonal & Event Intelligence", "Anticipez les événements et les fenêtres d’achat."],
  market: [
    "Market Intelligence",
    "Comparez des prix, historiques et estimations fictifs par marché.",
  ],
  sourcing: [
    "Supplier Sourcing",
    "Recherchez et comparez les offres réelles Alibaba et 1688.",
  ],
  products: [
    "Product Explorer",
    "Explorez le catalogue de produits de démonstration.",
  ],
  opportunities: [
    "Opportunities",
    "Classez les offres selon leur rentabilité unitaire simulée.",
  ],
  procurement: [
    "Procurement",
    "Préparez vos commandes de gros et simulez leur réception.",
  ],
  inventory: [
    "Inventory",
    "Suivez les unités réellement réceptionnées dans la simulation.",
  ],
  sales: [
    "Sales",
    "Simulez la vente au détail d’unités de votre propre stock.",
  ],
  observed: ["Real Price Research", "Prix publics observés et import autorisé."],
  strategy: ["Logistics & Market Strategy", "Données publiques et comparaison des scénarios européens."],
  risk: [
    "Risk & Profitability",
    "Testez la sensibilité de vos marges aux variations de prix et de coûts.",
  ],
};

// Demo SKUs have no verified listing. These links open searches, not matched products.
const searchTerms: Record<string, string> = {
  p1: "desk organizer", p2: "500 ml stainless steel water bottle",
  p3: "foldable laptop stand", p4: "storage boxes set",
  p5: "travel pouch", p6: "desk mat",
};
function ProductLinks({ id, name, country }: { id: string; name: string; country?: string }) {
  const term = searchTerms[id] ?? name;
  const domains: Record<string, string> = { FR: "www.amazon.fr", DE: "www.amazon.de", ES: "www.amazon.es" };
  const domain = domains[country ?? "FR"] ?? domains.FR;
  const retail = new URL("https://" + domain + "/s");
  retail.searchParams.set("k", term);
  const wholesale = new URL("https://www.alibaba.com/trade/search");
  wholesale.searchParams.set("SearchText", term);
  return <div className="flex flex-wrap gap-2 mt-1 text-xs">
    <a className="underline" href={wholesale.href} target="_blank" rel="noopener noreferrer" title="Recherche de produits similaires, aucune offre vérifiée">Voir similaires (gros) ↗</a>
    <a className="underline" href={retail.href} target="_blank" rel="noopener noreferrer" title="Recherche de produits similaires, aucun prix vérifié">Voir similaires (détail) ↗</a>
  </div>;
}

function Card({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
function Table({
  headers,
  children,
}: {
  headers: string[];
  children: ReactNode;
}) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <Boxes size={25} />
      <p>{children}</p>
    </div>
  );
}
function Tag({
  children,
  positive = true,
}: {
  children: ReactNode;
  positive?: boolean;
}) {
  return (
    <span className={positive ? "tag positive" : "tag neutral"}>
      {children}
    </span>
  );
}
function Metric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Activity;
}) {
  return (
    <div className="metric">
      <div className="metric-label">
        {label}
        <span className="metric-icon">
          <Icon size={18} />
        </span>
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}
const lookup = (p: Purchase) =>
  opportunities.find(
    (o) => o.offer.id === p.offerId && o.market.id === p.marketId,
  )!;
const uniqueId = () => crypto.randomUUID();

export default function Dashboard() {
  const [page, setPage] = useState<Page>("overview");
  useEffect(() => { if (new URLSearchParams(window.location.search).get("section") === "sourcing") setPage("sourcing"); }, []);
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("roi");
  const [selected, setSelected] = useState(opportunities[0].id);
  const [quantity, setQuantity] = useState(String(opportunities[0].offer.moq));
  const [ledger, setLedger] = useState<Ledger>(initialLedger);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    error: boolean;
  } | null>(null);
  const [saleId, setSaleId] = useState("");
  const [saleQty, setSaleQty] = useState("1");
  const [drop, setDrop] = useState(10);
  const [rise, setRise] = useState(10);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("mercantix-demo-v1");
      if (raw) {
        const parsed = JSON.parse(raw) as Ledger;
        if (
          Array.isArray(parsed.purchases) &&
          Array.isArray(parsed.sales) &&
          parsed.purchases.every((p) => lookup(p))
        )
          setLedger(parsed);
      }
    } catch {
      /* invalid/unavailable storage: start blank */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem("mercantix-demo-v1", JSON.stringify(ledger));
      } catch {
        /* storage unavailable */
      }
    }
  }, [ledger, loaded]);
  const filtered = useMemo(
    () =>
      opportunities
        .filter(
          (o) =>
            (country === "all" || o.market.country === country) &&
            [o.product.name, o.product.category, o.product.sku, o.supplier.name]
              .join(" ")
              .toLowerCase()
              .includes(query.toLowerCase()),
        )
        .sort((a, b) =>
          sort === "profit"
            ? b.economics.profit - a.economics.profit
            : sort === "demand"
              ? b.market.monthlyDemand - a.market.monthlyDemand
              : b.economics.roi - a.economics.roi,
        ),
    [country, query, sort],
  );
  const filteredProducts = products.filter((p) =>
    [p.name, p.category, p.sku]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const relevantOffers = offers.filter(
    (o) =>
      filteredProducts.some((p) => p.id === o.productId) ||
      suppliers
        .find((s) => s.id === o.supplierId)
        ?.name.toLowerCase()
        .includes(query.toLowerCase()),
  );
  const visibleMarkets = markets.filter(
    (m) =>
      (country === "all" || m.country === country) &&
      filteredProducts.some((p) => p.id === m.productId),
  );
  const active = opportunities.find((o) => o.id === selected)!;
  const stock = ledger.purchases.reduce((n, p) => n + remaining(ledger, p), 0);
  const capital = ledger.purchases.reduce(
    (n, p) =>
      n +
      (p.status === "planned" ? p.quantity : remaining(ledger, p)) * p.landed,
    0,
  );
  const profit = ledger.sales.reduce((n, s) => n + s.profit, 0);
  const received = ledger.purchases.filter((p) => remaining(ledger, p) > 0);
  const salePurchase = received.find((p) => p.id === saleId) || received[0];
  const stressed = scenario(
    active.offer,
    active.market,
    drop / 100,
    rise / 100,
  );
  function go(p: Page) {
    setPage(p);
    setOpen(false);
    setMessage(null);
    setQuery("");
  }
  function choose(id: string) {
    const o = opportunities.find((o) => o.id === id)!;
    setSelected(id);
    setQuantity(String(o.offer.moq));
  }
  function procure(o: Opportunity) {
    choose(o.id);
    go("procurement");
  }
  function apply(fn: () => Ledger, ok: string) {
    try {
      setLedger(fn());
      setMessage({ text: ok, error: false });
    } catch (e) {
      setMessage({
        text: e instanceof Error ? e.message : "Erreur de simulation",
        error: true,
      });
    }
  }
  const opportunitySelect = (
    <label className="field">
      Offre & marché
      <select value={selected} onChange={(e) => choose(e.target.value)}>
        {opportunities.map((o) => (
          <option key={o.id} value={o.id}>
            {o.product.name} · {o.supplier.name} · {o.market.country}
          </option>
        ))}
      </select>
    </label>
  );
  const filters = (
    <div className="filters">
      <label className="search">
        <Search size={17} />
        <input
          aria-label="Rechercher"
          placeholder={
            page === "market"
              ? "Rechercher un produit…"
              : "Rechercher un produit ou fournisseur…"
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <select
        aria-label="Pays de vente"
        value={country}
        onChange={(e) => setCountry(e.target.value)}
      >
        <option value="all">Tous les marchés</option>
        {Object.entries(countryName).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
      {page === "opportunities" && (
        <select
          aria-label="Tri des opportunités"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="roi">ROI décroissant</option>
          <option value="profit">Profit décroissant</option>
          <option value="demand">Demande décroissante</option>
        </select>
      )}
    </div>
  );
  function opportunityTable(items: Opportunity[]) {
    return items.length ? (
      <Table
        headers={[
          "Produit / fournisseur",
          "Marché",
          "Coût rendu",
          "Prix HT",
          "Profit / unité",
          "ROI",
          "",
        ]}
      >
        {items.map((o) => (
          <tr key={o.id}>
            <td>
              <b>{o.product.name}</b>
              <small>{o.supplier.name}</small>
              <ProductLinks id={o.product.id} name={o.product.name} country={o.market.country} />
            </td>
            <td>
              {o.market.country}
              <small>{o.market.channel}</small>
            </td>
            <td>{money(o.economics.landed)}</td>
            <td>{money(o.market.price)}</td>
            <td className={o.economics.profit >= 0 ? "gain" : "loss"}>
              {money(o.economics.profit)}
            </td>
            <td>
              <Tag positive={o.economics.roi > 0}>
                {percent(o.economics.roi)}
              </Tag>
            </td>
            <td>
              <button className="text-button" onClick={() => procure(o)}>
                Simuler <ChevronRight size={14} />
              </button>
            </td>
          </tr>
        ))}
      </Table>
    ) : (
      <Empty>Aucune opportunité pour ces filtres.</Empty>
    );
  }
  return (
    <div className="shell">
      {open && (
        <button
          className="scrim"
          aria-label="Fermer le menu"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={open ? "sidebar opened" : "sidebar"}>
        <div className="brand">
          <div className="brand-mark">
            <ChartNoAxesCombined size={25} />
          </div>
          <div>
            <strong>
              Mercantix<span>.</span>
            </strong>
            <small>Wholesale intelligence</small>
          </div>
          <button
            className="close-menu"
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>
        <div className="nav-heading">ESPACE DE TRAVAIL</div>
        <nav aria-label="Navigation principale">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={page === id ? "nav-item active" : "nav-item"}
              aria-current={page === id ? "page" : undefined}
              onClick={() => go(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {page === id && <ChevronRight size={15} />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="status-dot" />
          <div>
            <b>Sandbox locale</b>
            <small>Aucune transaction réelle</small>
          </div>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="menu-toggle"
              onClick={() => setOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu />
            </button>
            <span>Workspace</span>
            <ChevronRight size={15} />
            <b>{metadata[page][0]}</b>
          </div>
          <div className="top-actions">
            <span className="demo-pill">
              <span /> {page === "sourcing" ? "LIVE" : "MODE DÉMO"}
            </span>
            <button
              className="icon-btn"
              title="Réinitialiser la simulation"
              aria-label="Réinitialiser la simulation"
              onClick={() => {
                if (
                  window.confirm(
                    "Effacer toutes les commandes et ventes simulées ?",
                  )
                ) {
                  setLedger(initialLedger);
                  setMessage({
                    text: "Simulation réinitialisée.",
                    error: false,
                  });
                }
              }}
            >
              <RotateCcw size={17} />
            </button>
          </div>
        </header>
        <div className="content">
          <div className="intro">
            <div>
              <h1>{metadata[page][0]}</h1>
              <p>{metadata[page][1]}</p>
            </div>
            {page !== "sourcing" && <span className="date">Jeu de données : 27 déc. 2026</span>}
          </div>
          <div className="notice">
            <Info size={18} />
            <span>
              {page === "sourcing" ? "Offres fournisseurs récupérées via API.SH. Prix affichés à confirmer ; aucun achat ni estimation de marge réelle." : "Données commerciales fictives dans les modules de simulation. Supplier Sourcing interroge les fournisseurs via API.SH ; Strategy utilise des statistiques publiques. Aucun compte de vente connecté."}
            </span>
          </div>
          {message && (
            <div
              role="status"
              className={message.error ? "feedback error" : "feedback"}
            >
              {message.text}
              <button
                aria-label="Fermer le message"
                onClick={() => setMessage(null)}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {page === "observed" && <ObservedCatalog />}
          {page === "seasonal" && <Seasonal />}
          {page === "strategy" && <Strategy />}
          {page === "overview" && (
            <>
              <div className="metrics">
                <Metric
                  label="Opportunités"
                  value={String(opportunities.length)}
                  detail="3 marchés fictifs"
                  icon={Activity}
                />
                <Metric
                  label="Capital engagé"
                  value={money(capital)}
                  detail="Commandes + stock restant"
                  icon={CircleDollarSign}
                />
                <Metric
                  label="Stock disponible"
                  value={String(stock)}
                  detail="Unités reçues et non vendues"
                  icon={Boxes}
                />
                <Metric
                  label="Profit réalisé simulé"
                  value={money(profit)}
                  detail="HT, après coûts modélisés"
                  icon={BarChart3}
                />
              </div>
              <div className="split">
                <Card
                  title="Potentiel par marché"
                  action={
                    <span className="subtle">Meilleur ROI par marché</span>
                  }
                >
                  <div className="bars">
                    {Object.entries(countryName).map(([k, v]) => {
                      const best = Math.max(
                        ...opportunities
                          .filter((o) => o.market.country === k)
                          .map((o) => o.economics.roi),
                      );
                      return (
                        <div className="bar-row" key={k}>
                          <span>{v}</span>
                          <div className="bar-track">
                            <div
                              style={{
                                width:
                                  Math.min(100, Math.max(0, best * 70)) + "%",
                              }}
                            />
                          </div>
                          <b>{percent(best)}</b>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    className="text-button padded"
                    onClick={() => go("market")}
                  >
                    Analyser les marchés <ChevronRight size={15} />
                  </button>
                </Card>
                <Card title="Cycle de simulation">
                  <div className="steps">
                    {[
                      {
                        n: ledger.purchases.length,
                        label: "Commandes préparées",
                      },
                      {
                        n: ledger.purchases.filter(
                          (p) => p.status === "received",
                        ).length,
                        label: "Commandes réceptionnées",
                      },
                      { n: ledger.sales.length, label: "Ventes enregistrées" },
                    ].map((s, i) => (
                      <div key={s.label}>
                        <span className="step-num">{i + 1}</span>
                        <span>{s.label}</span>
                        <b>{s.n}</b>
                      </div>
                    ))}
                  </div>
                  <button
                    className="text-button padded"
                    onClick={() => go("procurement")}
                  >
                    Gérer les achats <ChevronRight size={15} />
                  </button>
                </Card>
              </div>
              <Card
                title="Meilleures opportunités"
                action={
                  <button
                    className="text-button"
                    onClick={() => go("opportunities")}
                  >
                    Tout afficher <ChevronRight size={15} />
                  </button>
                }
              >
                {opportunityTable(
                  [...opportunities]
                    .sort((a, b) => b.economics.roi - a.economics.roi)
                    .slice(0, 5),
                )}
              </Card>
            </>
          )}
          {page === "opportunities" && (
            <Card title={filtered.length + " opportunités simulées"}>
              {filters}
              {opportunityTable(filtered)}
            </Card>
          )}
          {page === "market" && (
            <Card title="Observations par marché">
              {filters}
              {visibleMarkets.length ? (
                <Table
                  headers={[
                    "Produit",
                    "Pays",
                    "Prix HT",
                    "Évolution (6 périodes fictives)",
                    "Demande estimée / mois",
                  ]}
                >
                  {visibleMarkets.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <b>
                          {products.find((p) => p.id === m.productId)?.name}
                        </b>
                        <small>{m.channel}</small>
                      </td>
                      <td>{countryName[m.country]}</td>
                      <td>{money(m.price)}</td>
                      <td>
                        <div
                          className="spark"
                          aria-label={m.history.map(money).join(", ")}
                        >
                          {m.history.map((v, i) => (
                            <i
                              key={i}
                              style={{
                                height:
                                  12 +
                                  ((v - Math.min(...m.history)) /
                                    Math.max(
                                      1,
                                      Math.max(...m.history) -
                                        Math.min(...m.history),
                                    )) *
                                    25 +
                                  "px",
                              }}
                              title={money(v)}
                            />
                          ))}
                        </div>
                        <small>6 points simulés</small>
                      </td>
                      <td>{m.monthlyDemand} unités</td>
                    </tr>
                  ))}
                </Table>
              ) : (
                <Empty>Aucune observation.</Empty>
              )}
            </Card>
          )}
          {page === "sourcing" && (
            <>
              <SupplierLive />
              <details className="panel"><summary className="panel-note">Afficher le catalogue de démonstration (fictif)</summary>
              <div className="supplier-grid">
                {suppliers.map((s) => (
                  <div className="panel supplier" key={s.id}>
                    <Globe2 size={22} />
                    <h2>{s.name}</h2>
                    <p>
                      {s.country} • {s.leadDays} jours de délai fictif
                    </p>
                    <Tag>
                      {offers.filter((o) => o.supplierId === s.id).length}{" "}
                      offres
                    </Tag>
                  </div>
                ))}
              </div>
              <Card title="Catalogue des offres">
                <div className="filters">
                  <label className="search">
                    <Search size={17} />
                    <input
                      aria-label="Chercher une offre"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Produit ou fournisseur…"
                    />
                  </label>
                </div>
                {relevantOffers.length ? (
                  <Table
                    headers={[
                      "Produit",
                      "Grossiste",
                      "Prix unitaire",
                      "Transport / unité",
                      "MOQ",
                      "Stock fournisseur",
                    ]}
                  >
                    {relevantOffers.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <b>
                            {products.find((p) => p.id === o.productId)?.name}
                          </b>
                          <small>{o.id.toUpperCase()}</small>
                          <ProductLinks id={o.productId} name={products.find(p => p.id === o.productId)?.name ?? ""} />
                        </td>
                        <td>
                          {suppliers.find((s) => s.id === o.supplierId)?.name}
                        </td>
                        <td>{money(o.unitCost)}</td>
                        <td>{money(o.inbound)}</td>
                        <td>{o.moq}</td>
                        <td>
                          {o.available -
                            ledger.purchases
                              .filter((p) => p.offerId === o.id)
                              .reduce((n, p) => n + p.quantity, 0)}
                        </td>
                      </tr>
                    ))}
                  </Table>
                ) : (
                  <Empty>Aucune offre.</Empty>
                )}
              </Card>
            </details>
            </>
          )}
          {page === "products" && (
            <Card title="Catalogue de démonstration">
              <div className="filters">
                <label className="search">
                  <Search size={17} />
                  <input
                    aria-label="Chercher un produit"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Produit, catégorie ou SKU…"
                  />
                </label>
              </div>
              {filteredProducts.length ? (
                <Table
                  headers={[
                    "Produit",
                    "SKU fictif",
                    "Catégorie",
                    "Offres",
                    "À partir de (HT)",
                    "",
                  ]}
                >
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <b>{p.name}</b>
                        <ProductLinks id={p.id} name={p.name} />
                      </td>
                      <td>{p.sku}</td>
                      <td>{p.category}</td>
                      <td>
                        {offers.filter((o) => o.productId === p.id).length}
                      </td>
                      <td>
                        {money(
                          Math.min(
                            ...offers
                              .filter((o) => o.productId === p.id)
                              .map((o) => o.unitCost),
                          ),
                        )}
                      </td>
                      <td>
                        <button
                          className="text-button"
                          onClick={() => {
                            go("opportunities");
                            setQuery(p.sku);
                            setCountry("all");
                          }}
                        >
                          Comparer <ChevronRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </Table>
              ) : (
                <Empty>Aucun produit.</Empty>
              )}
            </Card>
          )}
          {page === "procurement" && (
            <>
              <Card title="Préparer un achat fictif">
                <form
                  className="form-grid"
                  onSubmit={(e) => {
                    e.preventDefault();
                    apply(
                      () =>
                        planPurchase(
                          ledger,
                          active,
                          Number(quantity),
                          uniqueId(),
                        ),
                      "Commande simulée enregistrée. Réception à valider.",
                    );
                  }}
                >
                  {opportunitySelect}
                  <label className="field">
                    Quantité (minimum {active.offer.moq})
                    <input
                      type="number"
                      min={active.offer.moq}
                      step="1"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                    />
                  </label>
                  <div className="estimate">
                    <span>Capital nécessaire HT</span>
                    <strong>
                      {money(active.economics.landed * (Number(quantity) || 0))}
                    </strong>
                    <small>
                      Coût rendu : {money(active.economics.landed)} / unité
                    </small>
                  </div>
                  <button disabled={!loaded} className="primary" type="submit">
                    Créer une commande simulée
                  </button>
                </form>
              </Card>
              <Card title="Commandes de gros">
                {ledger.purchases.length ? (
                  <Table
                    headers={[
                      "Produit",
                      "Quantité",
                      "Coût total HT",
                      "État",
                      "",
                    ]}
                  >
                    {ledger.purchases.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <b>{lookup(p).product.name}</b>
                          <small>{lookup(p).supplier.name}</small>
                        </td>
                        <td>{p.quantity}</td>
                        <td>{money(p.landed * p.quantity)}</td>
                        <td>
                          <Tag positive={p.status === "received"}>
                            {p.status === "received"
                              ? "Réceptionnée"
                              : "Préparée"}
                          </Tag>
                        </td>
                        <td>
                          {p.status === "planned" ? (
                            <button
                              className="text-button"
                              onClick={() =>
                                apply(
                                  () => receivePurchase(ledger, p.id),
                                  "Réception simulée confirmée.",
                                )
                              }
                            >
                              Réceptionner <ChevronRight size={14} />
                            </button>
                          ) : (
                            <CheckCircle2 size={18} className="gain" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </Table>
                ) : (
                  <Empty>
                    Aucune commande. Préparez votre première simulation.
                  </Empty>
                )}
              </Card>
            </>
          )}
          {page === "inventory" && (
            <Card
              title="Stock physique simulé"
              action={
                <span className="subtle">{stock} unités disponibles</span>
              }
            >
              {ledger.purchases.filter((p) => p.status === "received")
                .length ? (
                <Table
                  headers={[
                    "Produit",
                    "Lot",
                    "Reçues",
                    "Disponibles",
                    "Valeur restante HT",
                    "Marché",
                  ]}
                >
                  {ledger.purchases
                    .filter((p) => p.status === "received")
                    .map((p) => (
                      <tr key={p.id}>
                        <td>
                          <b>{lookup(p).product.name}</b>
                        </td>
                        <td>{p.id.slice(0, 8)}</td>
                        <td>{p.quantity}</td>
                        <td>{remaining(ledger, p)}</td>
                        <td>{money(remaining(ledger, p) * p.landed)}</td>
                        <td>{lookup(p).market.country}</td>
                      </tr>
                    ))}
                </Table>
              ) : (
                <Empty>
                  Réceptionnez une commande dans Procurement pour constituer
                  votre stock.
                </Empty>
              )}
            </Card>
          )}
          {page === "sales" && (
            <>
              <Card title="Enregistrer une vente fictive">
                {salePurchase ? (
                  <form
                    className="form-grid"
                    onSubmit={(e) => {
                      e.preventDefault();
                      apply(
                        () =>
                          recordSale(
                            ledger,
                            salePurchase.id,
                            lookup(salePurchase).market,
                            Number(saleQty),
                            uniqueId(),
                          ),
                        "Vente simulée enregistrée. Stock mis à jour.",
                      );
                    }}
                  >
                    <label className="field">
                      Lot disponible
                      <select
                        value={salePurchase.id}
                        onChange={(e) => setSaleId(e.target.value)}
                      >
                        {received.map((p) => (
                          <option key={p.id} value={p.id}>
                            {lookup(p).product.name} · {p.id.slice(0, 6)} ·{" "}
                            {remaining(ledger, p)} unités
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      Quantité
                      <input
                        type="number"
                        min="1"
                        max={remaining(ledger, salePurchase)}
                        step="1"
                        required
                        value={saleQty}
                        onChange={(e) => setSaleQty(e.target.value)}
                      />
                    </label>
                    <div className="estimate">
                      <span>Chiffre d'affaires HT simulé</span>
                      <strong>
                        {money(
                          lookup(salePurchase).market.price *
                            (Number(saleQty) || 0),
                        )}
                      </strong>
                      <small>
                        {lookup(salePurchase).market.channel} ·{" "}
                        {lookup(salePurchase).market.country}
                      </small>
                    </div>
                    <button className="primary" type="submit">
                      Simuler la vente
                    </button>
                  </form>
                ) : (
                  <Empty>
                    Aucun stock disponible. Réceptionnez d'abord un achat.
                  </Empty>
                )}
              </Card>
              <Card title="Journal des ventes">
                {ledger.sales.length ? (
                  <Table
                    headers={[
                      "Produit",
                      "Marché",
                      "Quantité",
                      "CA HT",
                      "Profit simulé",
                    ]}
                  >
                    {ledger.sales.map((s) => {
                      const p = ledger.purchases.find(
                        (p) => p.id === s.purchaseId,
                      )!;
                      return (
                        <tr key={s.id}>
                          <td>
                            <b>{lookup(p).product.name}</b>
                          </td>
                          <td>{lookup(p).market.country}</td>
                          <td>{s.quantity}</td>
                          <td>{money(s.revenue)}</td>
                          <td className={s.profit >= 0 ? "gain" : "loss"}>
                            {money(s.profit)}
                          </td>
                        </tr>
                      );
                    })}
                  </Table>
                ) : (
                  <Empty>Aucune vente simulée.</Empty>
                )}
              </Card>
            </>
          )}
          {page === "risk" && (
            <>
              <Card title="Analyse de sensibilité">
                <div className="form-grid">
                  {opportunitySelect}
                  <label className="field">
                    Baisse du prix de vente : {drop}%
                    <input
                      type="range"
                      min="0"
                      max="60"
                      value={drop}
                      onChange={(e) => setDrop(Number(e.target.value))}
                    />
                  </label>
                  <label className="field">
                    Hausse du prix d'achat : {rise}%
                    <input
                      type="range"
                      min="0"
                      max="60"
                      value={rise}
                      onChange={(e) => setRise(Number(e.target.value))}
                    />
                  </label>
                  <div className="estimate">
                    <span>Profit stressé par unité</span>
                    <strong className={stressed.profit < 0 ? "loss" : "gain"}>
                      {money(stressed.profit)}
                    </strong>
                    <small>
                      {stressed.profit < 0 ? (
                        <ArrowDownRight size={15} />
                      ) : (
                        <ArrowUpRight size={15} />
                      )}{" "}
                      ROI {percent(stressed.roi)}
                    </small>
                  </div>
                </div>
              </Card>
              <Card title="Comparaison des scénarios">
                <Table headers={["Indicateur", "Base", "Stress"]}>
                  {[
                    [
                      "Coût rendu",
                      money(active.economics.landed),
                      money(stressed.landed),
                    ],
                    [
                      "Profit / unité",
                      money(active.economics.profit),
                      money(stressed.profit),
                    ],
                    [
                      "Marge sur vente",
                      percent(active.economics.margin),
                      percent(stressed.margin),
                    ],
                    [
                      "ROI sur coût rendu",
                      percent(active.economics.roi),
                      percent(stressed.roi),
                    ],
                  ].map((r) => (
                    <tr key={r[0]}>
                      {r.map((v, i) => (
                        <td key={i}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </Table>
                <p className="panel-note">
                  Les frais de stockage, fiscalité, conformité et coûts non
                  modélisés restent à vérifier avant toute décision réelle.
                </p>
              </Card>
            </>
          )}
          <footer>
            Mercantix v0.1 · Simulation locale · Les données et résultats ne
            constituent pas une recommandation d'achat.
          </footer>
        </div>
      </main>
    </div>
  );
}
