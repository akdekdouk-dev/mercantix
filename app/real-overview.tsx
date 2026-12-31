"use client";
import {ProductPhoto,ProductTitle} from "./product-visual";
import {useEffect,useState} from "react";
import {Activity, Database, ExternalLink, Globe2, PackageSearch, RefreshCw, Search, Users} from "lucide-react";
import {summarizeHistory,type Platform} from "../lib/supplier-overview";

type Summary = ReturnType<typeof summarizeHistory>;
type State = {status:"loading"|"unavailable"} | {status:"connected";data:Summary};
const name = (platform:Platform) => platform === "alibaba" ? "Alibaba" : "1688";
const date = (value:string|null) => value ? new Intl.DateTimeFormat("fr-FR",{dateStyle:"short",timeStyle:"short"}).format(new Date(value)) : "Non disponible";
const price = (amount:number,currency:string) => new Intl.NumberFormat("fr-FR",{style:"currency",currency,maximumFractionDigits:4}).format(amount);
const pageSize = 12;

export default function RealOverview({openSourcing,openMarket}:{openSourcing:()=>void;openMarket:(q:string)=>void}) {
  const [state,setState] = useState<State>({status:"loading"});
  const [refresh,setRefresh] = useState(0);
  const [platform,setPlatform] = useState<"all"|Platform>("all");
  const [query,setQuery] = useState("");
  const [limit,setLimit] = useState(pageSize);
  const [recovering,setRecovering] = useState(false);
  const [recoveryNote,setRecoveryNote] = useState("");
  const [requestId,setRequestId] = useState("");
  async function recoverImages(id?:string){
    if(recovering)return;
    setRecovering(true);setRecoveryNote("");
    try{
      const res=await fetch("/api/supplier-images",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({confirm:true,...(id?{requestId:id}:{})})});
      const result=await res.json();
      if(!res.ok)throw Error(result.error??"Récupération indisponible.");
      setRecoveryNote(result.added+" photo(s) récupérée(s) · "+result.remaining+" encore indisponible(s). "+(result.remaining?result.diagnostic??"":"")+" Aucune nouvelle collecte.");
      setRefresh(v=>v+1);
    }catch(e){setRecoveryNote(e instanceof Error?e.message:"Récupération indisponible.");}
    finally{setRecovering(false);}
  }
  useEffect(()=>{
    const controller = new AbortController();
    setState({status:"loading"});
    fetch("/api/supplier-history",{cache:"no-store",signal:controller.signal})
      .then(async r=>{
        const body = await r.json();
        if (!r.ok || body.status !== "connected") throw new Error("Neon");
        const data = summarizeHistory(body.history);
        if (!controller.signal.aborted) setState({status:"connected",data});
      }).catch(()=>{if (!controller.signal.aborted) setState({status:"unavailable"});});
    return ()=>controller.abort();
  },[refresh]);
  const data = state.status === "connected" ? state.data : null;
  const filtered = data?.offers.filter(o => (platform === "all" || o.source === platform) &&
    (o.title+" "+o.supplier+" "+o.query).toLowerCase().includes(query.trim().toLowerCase())) ?? [];
  const metrics = [
    {label:"Offres distinctes",value:data?.offers.length,detail:"Liens produits distincts par plateforme",icon:PackageSearch},
    {label:"Fournisseurs identifiés",value:data?.supplierCount,detail:"Noms déclarés par plateforme",icon:Users},
    {label:"Recherches enregistrées",value:data?.searchCount,detail:"Derniers résultats par requête",icon:Search},
    {label:"Plateformes avec données",value:data?.platforms.filter(p=>p.searches>0).length,detail:"Alibaba et 1688",icon:Globe2},
  ];
  return <section className="live-sourcing overview-real">
    <div className="panel overview-status">
      <div className="panel-head"><h2><Database size={19}/> Données fournisseurs enregistrées</h2>
        <span role="status" className={state.status==="connected"?"tag positive":"tag neutral"}>{state.status==="connected"?"Neon connecté":state.status==="loading"?"Connexion en cours…":"Neon indisponible"}</span>
      </div>
      <div className="overview-status-body">
        <p>Dernière collecte enregistrée : <strong>{data ? date(data.latest) : "—"}</strong><br/>Source : API.SH · historique Neon (100 recherches distinctes maximum).</p>
        <div className="overview-actions">
          <button type="button" className="live-refresh" disabled={state.status==="loading"} onClick={()=>setRefresh(v=>v+1)}><RefreshCw size={16}/> Actualiser depuis Neon</button>
          <button type="button" className="primary" onClick={openSourcing}>Rechercher des produits</button>
        </div>
      </div>
      {state.status==="unavailable"&&<p role="alert" className="overview-warning">Historique indisponible. Aucun chiffre fictif n’est utilisé en remplacement.</p>}
    </div>
    <div className="metrics live-metrics">
      {metrics.map(({label,value,detail,icon:Icon})=><div className="metric" key={label}>
        <div className="metric-label">{label}<span className="metric-icon"><Icon size={18}/></span></div>
        <strong>{value===undefined?"—":value.toLocaleString("fr-FR")}</strong><small>{detail}</small>
      </div>)}
    </div>
    <div className="panel">
      <div className="panel-head"><h2><Activity size={18}/> Couverture des sources</h2></div>
      <div className="overview-platforms">{(["alibaba","1688"] as const).map(source=>{
        const p=data?.platforms.find(x=>x.source===source);
        return <div key={source}><strong>{name(source)}</strong><span>{p ? p.searches+" recherche(s) · "+p.offers+" offre(s)" : "—"}</span><small>{p ? p.searches?"Données enregistrées":"Aucune collecte enregistrée" : "Historique non disponible"}</small></div>;
      })}</div>
    </div>
    <div className="panel">
      <div className="panel-head"><h2>Offres fournisseurs observées · historique</h2>{data&&<span className="subtle">{filtered.length} offre(s) · {data.offers.filter(o=>o.imageUrl).length}/{data.offers.length} photos enregistrées</span>}</div>
      <p className="panel-note">Échantillon des recherches précédentes, sans classement commercial. Ce filtre ne consulte que Neon, pas les catalogues fournisseurs.</p>
      {data&&data.offers.some(o=>!o.imageUrl)&&<div className="image-recovery">
        <div><strong>Photos manquantes : {data.offers.filter(o=>!o.imageUrl).length}</strong><small>Récupération depuis les anciennes réponses API.SH, sans nouvelle collecte.</small></div>
        <button type="button" className="live-refresh" disabled={recovering} onClick={()=>void recoverImages()}>{recovering?"Récupération…":"Récupérer les photos · 0 crédit"}</button>
        <details><summary>Récupération par identifiant de requête</summary><form onSubmit={e=>{e.preventDefault();void recoverImages(requestId.trim())}}><label className="field">Request ID API.SH<input value={requestId} onChange={e=>setRequestId(e.target.value)} placeholder="Identifiant dans les logs API.SH" required pattern="[0-9a-fA-F-]{36}"/></label><button className="live-refresh" disabled={recovering||!requestId.trim()}>Récupérer</button></form></details>
      </div>}
      {recoveryNote&&<p role="status" className="panel-note">{recoveryNote}</p>}
      {state.status==="loading"?<p className="overview-empty">Chargement de l’historique…</p>:state.status==="unavailable"?<p className="overview-empty">Impossible de charger les offres enregistrées. Réessayez avec Actualiser depuis Neon.</p>:data?.offers.length===0?
        <div className="overview-empty"><PackageSearch size={28}/><strong>Aucune offre enregistrée</strong><p>{data.searchCount ? "Les recherches enregistrées ne contiennent aucune offre exploitable." : "Lancez une première collecte dans Supplier Sourcing pour alimenter cette vue."} Actualiser ne consomme aucun crédit API.SH.</p><button className="primary" onClick={openSourcing}>Ouvrir Supplier Sourcing</button></div>:
        <>
          <div className="overview-filters"><label className="field">Rechercher dans les offres<input value={query} onChange={e=>{setQuery(e.target.value);setLimit(pageSize)}} placeholder="Filtrer l’historique local"/></label>
          <label className="field">Plateforme<select value={platform} onChange={e=>{setPlatform(e.target.value as "all"|Platform);setLimit(pageSize)}}><option value="all">Toutes</option><option value="alibaba">Alibaba</option><option value="1688">1688</option></select></label></div>
          {filtered.length===0?<div className="overview-empty"><p>Aucune offre enregistrée pour ces filtres. Cela ne signifie pas une absence de produits ou de potentiel commercial.</p><button className="primary" onClick={()=>openMarket(query)}>Explorer cette catégorie côté marché</button></div>:<div className="table-scroll"><table className="overview-offers-table"><colgroup><col style={{width:"42%"}}/><col style={{width:"15%"}}/><col style={{width:"11%"}}/><col style={{width:"10%"}}/><col style={{width:"16%"}}/><col style={{width:"6%"}}/></colgroup><thead><tr>{["Produit","Source / fournisseur","Prix affiché","MOQ","Date de collecte","Lien"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>
            {filtered.slice(0,limit).map(o=><tr key={o.source+o.url}><td><div className="overview-product"><ProductPhoto imageUrl={o.imageUrl} title={o.title} compact/><ProductTitle title={o.title}/></div><small>Recherche : {o.query}</small><span className="tag neutral" title="Fiabilité, protection et conformité non vérifiées. Achat et publication bloqués.">À vérifier · bloqué</span></td><td className="overview-supplier-cell"><strong>{name(o.source)}</strong><small>{o.supplier}</small></td><td><b>{price(o.price,o.currency)}</b><small>À confirmer</small></td><td>{o.moq??"Non indiqué"}</td><td>{date(o.observedAt)}<small>Source : {date(o.fetchedAt)}</small></td><td><a className="text-button" href={o.url} target="_blank" rel="noopener noreferrer">Voir <ExternalLink size={14}/></a></td></tr>)}
          </tbody></table></div>}
          {filtered.length>limit&&<div className="overview-more"><button className="live-refresh" onClick={()=>setLimit(n=>n+pageSize)}>Afficher plus ({Math.min(limit,filtered.length)}/{filtered.length})</button></div>}
        </>}
    </div>
    <div className="notice"><span>Toutes les offres réelles sont en attente de vérification : aucune n’est éligible à un achat ou à une publication. Prix fournisseurs observés, non garantis, hors coûts non vérifiés. Les prix de revente, marges réelles, commandes et stock réel ne sont pas encore connectés.</span></div>
  </section>;
}
