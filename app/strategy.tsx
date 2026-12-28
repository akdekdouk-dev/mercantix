"use client";
import {useEffect,useState} from "react";
import {logisticsCost} from "../lib/strategy";
type Row={country:string;year:string|null;value:number|null;flag:string|null};
const names=new Intl.DisplayNames(["fr"],{type:"region"});
const hubs=["Lille (FR)","Charleroi (BE)","Liège (BE)"];
const fields=["Quantité","Transport entrant total (€)","Stockage total (€)","Préparation / unité (€)","Expédition / unité (€)"];
const candidates=[["Chine","1688 / Alibaba / Made-in-China"],["États-Unis","B-Stock / SanMar / Ingram Micro"],["Turquie","TurkishExporter"],["Europe","BigBuy / Merkandi"]];
export default function Strategy(){
 const [rows,setRows]=useState<Row[]>([]);
 const [status,setStatus]=useState("Chargement Eurostat…");
 const [quotes,setQuotes]=useState<string[][]>(hubs.map(()=>["","","","",""]));
 const [market,setMarket]=useState("DE");
 const [tax,setTax]=useState("FR");
 useEffect(()=>{let active=true;fetch("/api/market-context").then(async r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(active){setRows(d.rows);setStatus("Observations officielles — dernière année disponible par pays");}}).catch(()=>{if(active)setStatus("Source indisponible : aucune valeur fictive substituée.");});return()=>{active=false}},[]);
 return <>
 <section className="panel"><div className="panel-head"><h2>Marchés européens — données réelles</h2></div><p className="padded">{status}. Achats de biens et services, pas ventes d’un produit. Priorité de recherche : Allemagne, Pays-Bas, France, Belgique.</p>
 <div className="table-scroll"><table><thead><tr><th>Pays</th><th>Achats en ligne (% internautes)</th><th>Année</th><th>Statut Eurostat</th></tr></thead><tbody>{rows.map(r=><tr key={r.country}><td>{names.of(r.country==="UK"?"GB":r.country)}</td><td>{r.value===null?"Non disponible":r.value.toLocaleString("fr-FR")+" %"}</td><td>{r.year??"—"}</td><td>{r.flag??"—"}</td></tr>)}</tbody></table></div><p className="padded"><a href="https://ec.europa.eu/eurostat/databrowser/view/isoc_ec_ib20/default/table" target="_blank" rel="noreferrer">Source : Eurostat isoc_ec_ib20</a></p></section>
 <section className="panel"><div className="panel-head"><h2>Logistics & Fulfillment — devis à saisir</h2></div><div className="filters"><label className="field">Marché de destination<select value={market} onChange={e=>{setMarket(e.target.value);setQuotes(hubs.map(()=>["","","","",""]));}}>{["DE","NL","FR","BE","DK","SE","IE","AT","FI","LU","ES","IT","PL","CH","NO","GB"].map(c=><option key={c} value={c}>{names.of(c)}</option>)}</select></label><label className="field">Scénario fiscal (non validé)<select value={tax} onChange={e=>setTax(e.target.value)}><option value="FR">France</option><option value="ES">Espagne</option></select></label></div>
 <p className="padded">Saisir des devis HT comparables pour le même lot et la même période. Aucun tarif 3PL prérempli. Hors douane, TVA, retours et impôts. Le scénario fiscal ne calcule pas de taxes et ne détermine pas la résidence.</p>
 <div className="table-scroll"><table><thead><tr><th>Hub</th>{fields.map(f=><th key={f}>{f}</th>)}<th>Coût logistique / unité</th></tr></thead><tbody>{hubs.map((hub,i)=>{const q=quotes[i];const cost=q.every(v=>v.trim()!=="")?logisticsCost(Number(q[0]),Number(q[1]),Number(q[2]),Number(q[3]),Number(q[4])):null;return <tr key={hub}><td>{hub}</td>{fields.map((f,j)=><td key={f}><input aria-label={hub+" "+f} type="number" min={0} step={j===0?1:0.01} value={q[j]} onChange={e=>setQuotes(old=>old.map((row,k)=>k===i?row.map((v,l)=>l===j?e.target.value:v):row))}/></td>)}<td>{cost===null?"Devis incomplet / invalide":cost.toFixed(2)+" €"}</td></tr>})}</tbody></table></div></section>
 <section className="panel"><div className="panel-head"><h2>Sourcing international — candidats non connectés</h2></div><div className="table-scroll"><table><thead><tr><th>Origine</th><th>Sources à qualifier</th><th>État</th></tr></thead><tbody>{candidates.map(([country,source])=><tr key={country}><td>{country}</td><td>{source}</td><td>Accès et droits à vérifier</td></tr>)}</tbody></table></div><p className="padded">Aucun prix fabricant réel disponible à ce stade. Pas de scraping ni d’achat automatique.</p></section>
 </>;
}
