"use client";
import {useState} from "react";
import {Search, ExternalLink, Globe2, PackageSearch, Clock3, Database} from "lucide-react";
type Row={title:string;url:string;price:number;currency:string;moq:string|null;supplier:string};
type Result={rows:Row[];source:string;query:string;creditsUsed:number|null;cached:boolean|null;fetchedAt:string|null;observedAt:string};
export default function SupplierLive(){
 const [source,setSource]=useState("alibaba"),[query,setQuery]=useState("easter gift bags"),[result,setResult]=useState<Result|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[filter,setFilter]=useState(""),[sort,setSort]=useState("relevance");
 async function search(){if(busy||!query.trim())return;setBusy(true);setError("");setResult(null);setFilter("");try{const r=await fetch("/api/supplier-search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({source,query,confirm:true})});const d=await r.json();if(!r.ok)throw Error(d.error??"Erreur");setResult(d)}catch(e){setError(e instanceof Error?e.message:"Erreur")}finally{setBusy(false)}}
 const rows=(result?.rows??[]).filter(r=>(r.title+" "+r.supplier).toLowerCase().includes(filter.toLowerCase()));if(sort==="price")rows.sort((a,b)=>a.price-b.price);
 const fmt=(n:number,c:string)=>new Intl.NumberFormat("fr-FR",{style:"currency",currency:c,maximumFractionDigits:4}).format(n);
 return <section className="live-sourcing">
 <div className="panel"><div className="panel-head"><h2>Recherche fournisseurs internationaux</h2><span className="tag positive">API.SH · LIVE</span></div>
 <form className="live-form" onSubmit={e=>{e.preventDefault();void search()}}>
 <label className="field">Plateforme<select disabled={busy} value={source} onChange={e=>{setSource(e.target.value);setQuery(e.target.value==="1688"?"复活节礼品袋":"easter gift bags")}}><option value="alibaba">Alibaba · Export</option><option value="1688">1688 · Chine</option></select></label>
 <label className="field">Produit recherché<input disabled={busy} value={query} maxLength={100} onChange={e=>setQuery(e.target.value)} placeholder="Nom du produit"/></label>
 <button className="primary live-submit" disabled={busy||!query.trim()} type="submit"><Search size={17}/>{busy?"Recherche en cours…":"Rechercher · 1 crédit"}</button>
 </form><p className="panel-note">Recherche manuelle, aucun achat. Limites API.SH applicables. Les prix minimums affichés ne sont ni des devis ni des coûts rendus.</p></div>
 {error&&<div className="feedback error" role="alert">{error}</div>}
 {busy&&<div className="panel empty" role="status"><Clock3 size={25}/>Interrogation du fournisseur…</div>}
 {!result&&!busy&&!error&&<div className="panel empty"><PackageSearch size={32}/><p>Lancez une recherche pour afficher les offres réelles.</p><small>Aucune donnée de démonstration dans ce module.</small></div>}
 {result&&<>
 <div className="metrics live-metrics">{[["Offres reçues",String(result.rows.length)],["Source",result.source==="alibaba"?"Alibaba":"1688"],["Crédits utilisés",String(result.creditsUsed??"Inconnu")],["Collecte",result.cached===false?"Non mise en cache":result.cached===true?"Cache":"Inconnue"]].map(([label,value])=><div className="metric" key={label}><div className="metric-label">{label}<Database size={16}/></div><strong>{value}</strong></div>)}</div>
 <div className="panel"><div className="panel-head"><h2>Offres · {result.query}</h2><span className="tag positive">{rows.length} résultats</span></div><div className="filters"><label className="search"><Search size={17}/><input aria-label="Filtrer les résultats" placeholder="Filtrer produit ou fournisseur" value={filter} onChange={e=>setFilter(e.target.value)}/></label><select aria-label="Trier les résultats" value={sort} onChange={e=>setSort(e.target.value)}><option value="relevance">Ordre fournisseur</option><option value="price">Prix croissant</option></select></div><p className="panel-note">Observation : {new Date(result.observedAt).toLocaleString("fr-FR")} · Date source : {result.fetchedAt?new Date(result.fetchedAt).toLocaleString("fr-FR"):"inconnue"}. Filtrer ou trier ne consomme aucun crédit.</p></div>
 <div className="live-offers">{rows.map((r,i)=><article className="panel live-offer" key={r.url+i}><div className="live-offer-top"><span className="tag positive">{result.source==="alibaba"?"Alibaba":"1688"}</span><PackageSearch size={22}/></div><h3>{r.title}</h3><p className="live-supplier"><Globe2 size={15}/>{r.supplier}</p><div className="live-price"><div><small>Prix minimum affiché</small><strong>{fmt(r.price,r.currency)}</strong></div><div><small>MOQ</small><b>{r.moq??"Inconnu"}</b></div></div><a className="live-link" href={r.url} target="_blank" rel="noreferrer">Voir la fiche fournisseur <ExternalLink size={15}/></a></article>)}</div>
 {!rows.length&&<div className="panel empty">Aucune offre correspondant au filtre.</div>}
 </>}
 </section>
}
