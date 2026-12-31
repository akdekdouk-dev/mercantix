"use client";
import {useEffect,useState} from "react";
import {productClasses,classQuery,classMatches,retailMarkets,type RetailMarket} from "../lib/product-taxonomy";
const sources=[
 ["eBay","Browse API : annonces actives, pas de ventes réalisées","https://developer.ebay.com/api-docs/buy/browse/basics/overview.html"],
 ["Amazon","SP-API : prix et concurrence par ASIN, autorisation vendeur","https://developer-docs.amazon/sp-api/reference/getitemoffers"],
 ["Cdiscount","Octopia : offres et concurrence liées au compte vendeur","https://marketplace.cdiscount.com/en/api/"],
 ["Bol","Retailer / Advertising : offres, recherche et volume selon accès","https://api.bol.com/retailer/public/Retailer-API/index.html"],
 ["Kaufland","Seller API : catalogue et offres, clés vendeur","https://sellerapi.kaufland.com/?page=rest-api"]
];
type Result={query:string;observedAt:string;total:number|null;rows:{title:string;price:number;url:string}[]};
export default function RetailIntelligence({initialQuery=""}:{initialQuery?:string}){
 const [query,setQuery]=useState(initialQuery),[id,setId]=useState(""),[market,setMarket]=useState<RetailMarket>("DE"),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[result,setResult]=useState<Result|null>(null),[error,setError]=useState("");
 useEffect(()=>{fetch("/api/retail-search",{cache:"no-store"}).then(r=>r.json()).then(x=>setReady(x.configured===true)).catch(()=>setReady(false))},[]);
 const choices=query.trim()?classMatches(query):productClasses;
 const selected=choices.find(c=>c.id===id);
 async function search(){if(!selected||busy||!ready||!window.confirm("Interroger eBay pour cette classe et ce marché ? Une page, aucun appel fournisseur."))return;setBusy(true);setError("");setResult(null);try{const r=await fetch("/api/retail-search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({classId:id,market,confirm:true})});const x=await r.json();if(!r.ok)throw Error(x.error);setResult(x)}catch(e){setError(e instanceof Error?e.message:"Recherche indisponible.")}finally{setBusy(false)}}
 return <><section className="panel"><div className="panel-head"><h2>Découverte progressive · marché d'abord</h2></div><p className="panel-note">Taxonomie initiale illustrative, non classée par demande. Choisir une classe précise avant toute collecte. Aucune recherche fournisseur automatique.</p><div className="form-grid">
 <label className="field">Secteur / catégorie / classe<input value={query} disabled={busy} onChange={e=>{setQuery(e.target.value);setId("");setResult(null)}} placeholder="Ex. mobile, jardin, rangement"/></label>
 <label className="field">Classe de produits<select value={id} disabled={busy} onChange={e=>{setId(e.target.value);setResult(null)}}><option value="">Choisir une classe</option>{choices.map(c=><option key={c.id} value={c.id}>{c.sector} / {c.category} / {c.subcategory} / {c.label}</option>)}</select></label>
 <label className="field">Marché<select value={market} disabled={busy} onChange={e=>{setMarket(e.target.value as RetailMarket);setResult(null)}}>{Object.keys(retailMarkets).map(m=><option key={m}>{m}</option>)}</select></label>
 </div>{!choices.length&&<p className="panel-note">Classe absente de la taxonomie initiale, pas une absence de produits sur le marché.</p>}
 {selected&&<p className="panel-note">Requête eBay : {classQuery(id,market)} · requêtes fournisseurs proposées : Alibaba « {selected.en} », 1688 « {selected.zh} ». À utiliser seulement après analyse du marché.</p>}
 <p className="panel-note">eBay : {ready?"configuration présente, accès à tester":"autorisation et clés requises"}. Budget fournisseur : 0 crédit.</p><button className="primary" disabled={!ready||!selected||busy} onClick={()=>void search()}>{busy?"Recherche…":"Observer les annonces eBay"}</button>
 {error&&<p role="alert">{error}</p>}
 {result&&<><p className="panel-note">{result.rows.length} annonces exploitables sur une page · {result.query} · {new Date(result.observedAt).toLocaleString("fr-FR")}. Total déclaré : {result.total??"inconnu"}. Demande et marge inconnues ; prix affichés, livraison non incluse.</p><div className="table-scroll"><table><thead><tr><th>Annonce</th><th>Prix affiché</th></tr></thead><tbody>{result.rows.map((r,i)=><tr key={i}><td><a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a></td><td>{r.price.toFixed(2)} €</td></tr>)}</tbody></table></div></>}
 </section><section className="panel"><div className="panel-head"><h2>Accès aux marketplaces</h2></div><div className="table-scroll"><table><thead><tr><th>Source</th><th>Capacité documentée</th><th>État</th></tr></thead><tbody>{sources.map(([n,desc,url])=><tr key={n}><td><a href={url} target="_blank" rel="noopener noreferrer">{n} ↗</a></td><td>{desc}</td><td>{n==="eBay"?"Adaptateur préparé · accès à valider":"À connecter"}</td></tr>)}</tbody></table></div><p className="panel-note">Aucun volume de ventes vérifié. Aucun classement de rentabilité. Aucun abonnement engagé.</p></section></>;
}
