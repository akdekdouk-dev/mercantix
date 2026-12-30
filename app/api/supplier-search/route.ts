import { NextRequest, NextResponse } from "next/server";
import {withTrust} from "../../../lib/trust-server";
import {productImage} from "../../../lib/supplier-images";
import {initialize,saveSnapshot} from "../../../lib/supplier-db";
export const runtime = "nodejs";
export const maxDuration = 120;
export const dynamic = "force-dynamic";
const reply = (body: unknown, status=200) => NextResponse.json(body,{status,headers:{"Cache-Control":"no-store"}});
export async function POST(req: NextRequest) {
 if(process.env.VERCEL_ENV!=="preview") return reply({error:"Preview uniquement"},404);
 if(req.headers.get("origin")!==req.nextUrl.origin) return reply({error:"Origine refusée"},403);
 if(process.env.APISH_SEARCH_ENABLED!=="true") return reply({error:"Recherche désactivée : confirmer le plafond gratuit et activer APISH_SEARCH_ENABLED."},503);
 const key=process.env.APISH_KEY;
 if(!key) return reply({error:"Clé non configurée"},503);
 try {
 const body=await req.json();
 const source=body.source, q=typeof body.query==="string"?body.query.trim():"";
 if(!["alibaba","1688"].includes(source)||!q||q.length>100||body.confirm!==true) return reply({error:"Paramètres invalides"},400);
 try{await initialize();}catch{return reply({error:"Neon indisponible : collecte annulée avant consommation de crédit."},503);}
 const url=new URL("https://api.api.sh/"+source+"/v1/search");
 url.searchParams.set("q",q);url.searchParams.set("page","1");url.searchParams.set("raw","0");
 if(source==="1688")url.searchParams.set("relax","0");
 const res=await fetch(url,{headers:{"x-api-key":key},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(100000)});
 if(!res.ok)return reply({error:"API fournisseur HTTP "+res.status},502);
 const data=await res.json();
 const items=source==="alibaba"?data.products:data.items;
 if(!Array.isArray(items)||data.success===false)return reply({error:"Format fournisseur inattendu"},502);
 const domain=source==="alibaba"?"alibaba.com":"1688.com";
 const rows=items.slice(0,60).flatMap((p: any)=>{
 if(!p||typeof p.title!=="string")return [];
 let link: URL;try{link=new URL(p.url)}catch{return []}
 if(link.protocol!=="https:"||link.username||link.password||!(link.hostname===domain||link.hostname.endsWith("."+domain)))return [];
 const price=source==="alibaba"?p.price_min:p.price;
 if(typeof price!=="number"||!Number.isFinite(price)||price<=0||p.currency!==(source==="alibaba"?"USD":"CNY"))return [];
 return [{title:p.title.slice(0,300),url:link.href,imageUrl:productImage(p),price,currency:p.currency,moq:typeof p.min_order==="string"||typeof p.min_order==="number"?String(p.min_order):null,supplier:String((source==="alibaba"?p.supplier?.name:p.shop?.name)??"Inconnu").slice(0,300)}];
 });
 const result={source,query:q,rows,creditsUsed:typeof data.credits_used==="number"?data.credits_used:null,cached:typeof data.cached==="boolean"?data.cached:null,fetchedAt:typeof data.fetched_at==="string"?data.fetched_at:null,observedAt:new Date().toISOString()};
 let persisted=false;try{await saveSnapshot(result);persisted=true;}catch{/* Return paid result even if storage fails; never retry supplier. */}
 return reply({...result,rows:result.rows.map(withTrust),persisted});
 }catch{return reply({error:"Recherche impossible, aucun retry automatique"},502)}
}
