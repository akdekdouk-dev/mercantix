// One explicit read-only request per invocation. Never commit credentials or exports.
import {writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
const clean=v=>String(v??"").replace(/[\t\r\n]+/g," ").trim();
const positive=v=>typeof v==="number"&&Number.isFinite(v)&&v>0;
const header="type\tproduct\tsource\tmarket\tcurrency\tprice\tmoq\turl\tbasis\tdate";
export function normalize(source,payload,observedAt){
 if(!["alibaba","1688"].includes(source))throw Error("Source inconnue");
 const items=source==="alibaba"?payload.products:payload.items;
 if(!Array.isArray(items)||payload.success===false)throw Error("Réponse API inattendue");
 const currency=source==="alibaba"?"USD":"CNY";
 const seen=new Set(),rows=[];
 for(const p of items.slice(0,60)){
  if(!p||typeof p!=="object")continue;
  const id=clean(source==="alibaba"?p.id:p.offer_id);
  const title=clean(p.title),supplier=clean(source==="alibaba"?p.supplier?.name:p.shop?.name);
  const price=source==="alibaba"?p.price_min:p.price;
  const market=source==="alibaba"?clean(p.supplier?.country)||"Inconnu":"Marché chinois (origine non confirmée)";
  if(!id||seen.has(id)||!title||!supplier||!positive(price)||p.currency!==currency)continue;
  let url;try{url=new URL(p.url)}catch{continue}
  const domain=source==="alibaba"?"alibaba.com":"1688.com";
  if(url.protocol!=="https:"||url.username||url.password||!(url.hostname===domain||url.hostname.endsWith("."+domain)))continue;
  const min=clean(p.min_order);const match=/^(\d+)\s+(pieces?|pcs|units?)$/i.exec(min);
  const moq=match&&Number.isSafeInteger(Number(match[1]))&&Number(match[1])>0?Number(match[1]):null;
  const max=positive(p.price_max)&&p.price_max>=price?p.price_max:null;
  const tiers=Array.isArray(p.quantity_prices)?p.quantity_prices.filter(t=>positive(t.price)&&positive(t.min_quantity)).slice(0,20).map(t=>({min:t.min_quantity,max:t.max_quantity??null,price:t.price,unit:clean(t.unit)})):[];
  seen.add(id);rows.push({source,id,title,supplier,market,currency,price,max,moq,minOrder:min,tiers,url:url.href,observedAt,sourceFetchedAt:typeof payload.fetched_at==="string"?payload.fetched_at:null,cached:typeof payload.cached==="boolean"?payload.cached:null,stock:null,leadDays:null});
 }
 return rows;
}
export function toTSV(rows){return [header,...rows.map(r=>["Gros",r.title,r.source+" / "+r.supplier,r.market,r.currency,r.price,r.moq??"",r.url,"API.SH; prix affiché minimum, palier à confirmer; max="+(r.max??"inconnu")+"; MOQ brut="+(r.minOrder||"inconnu")+"; stock/délai inconnus; cache="+r.cached+"; date source="+(r.sourceFetchedAt??"inconnue"),r.observedAt.slice(0,10)].map(clean).join("\t"))].join("\n")+"\n";}
async function main(){
 const [source,query,out,approval]=process.argv.slice(2);
 if(!["alibaba","1688"].includes(source)||!query?.trim()||query.length>120||!out||approval!=="--one-credit")throw Error("Usage: node scripts/supplier-pilot.mjs alibaba|1688 'query' /tmp/offers.tsv --one-credit");
 const key=process.env.APISH_KEY;if(!key)throw Error("APISH_KEY manquante; aucun appel effectué");
 const url=new URL("https://api.api.sh/"+source+"/v1/search");url.searchParams.set("q",query);url.searchParams.set("page","1");if(source==="1688")url.searchParams.set("relax","0");
 const response=await fetch(url,{headers:{"x-api-key":key},signal:AbortSignal.timeout(120000),redirect:"error"});
 if(!response.ok)throw Error("API.SH HTTP "+response.status+"; aucun retry");
 const payload=await response.json(),rows=normalize(source,payload,new Date().toISOString());
 if(!rows.length)throw Error("Aucune offre exploitable; vérifier la réponse et le quota");
 await writeFile(out,toTSV(rows),{flag:"wx",mode:0o600});
 console.log(JSON.stringify({source,offers:rows.length,creditsUsed:payload.credits_used??null,cached:payload.cached??null,output:out}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1});
