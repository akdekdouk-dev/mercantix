import {NextRequest,NextResponse} from "next/server";
import {enrichSnapshotImages,recentSnapshots} from "../../../lib/supplier-db";
import {summarizeHistory} from "../../../lib/supplier-overview";
import {recoveredImages,recoveryIds,requestID} from "../../../lib/supplier-images";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=120;
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"no-store"}});
export async function POST(req:NextRequest){
 if(process.env.VERCEL_ENV!=="preview")return reply({error:"Preview uniquement"},404);
 if(req.headers.get("origin")!==req.nextUrl.origin)return reply({error:"Origine refusée"},403);
 const key=process.env.APISH_KEY;
 if(!key)return reply({error:"Clé API.SH non configurée"},503);
 try{
  const body=await req.json();
  if(body?.confirm!==true || (body.requestId!==undefined&&!requestID(body.requestId)))return reply({error:"Paramètres invalides"},400);
  const old=summarizeHistory(await recentSnapshots());
  const missing=old.offers.filter(o=>!o.imageUrl);
  if(!missing.length)return reply({added:0,remaining:0,checked:0});
  // Only free account/history endpoints are allowed. Never call a product/search endpoint.
  const get=(path:string)=>fetch("https://api.api.sh"+path,{headers:{"x-api-key":key},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
  let ids:string[]=[];
  let logsFailed=false;
  if(body.requestId)ids=[body.requestId];
  else {
    const platforms=[...new Set(missing.map(o=>o.source))];
    for(const source of platforms){
      const params=new URLSearchParams({route:"/"+source+"/v1/search",status:"ok",output:"ndjson"});
      const logs=await get("/v1/account/logs?"+params);
      if(!logs.ok){await logs.body?.cancel();logsFailed=true;}
      else ids.push(...recoveryIds(await logs.text()));
      if(!ids.length){
        // Some account log responses are JSON rather than NDJSON.
        params.delete("output");
        const fallback=await get("/v1/account/logs?"+params);
        if(fallback.ok)ids.push(...recoveryIds(await fallback.text()));
        else {await fallback.body?.cancel();logsFailed=true;}
      }
    }
    ids=[...new Set(ids)].slice(0,10);
  }
  let checked=0;
  let changed=0;
  let matched=0;
  let unavailable=0;
  // Bounded parallel download; only responses with matching search and offer are enriched.
  const results=await Promise.all(ids.map(async id=>{
    try{const r=await get("/v1/results/"+id);if(!r.ok){await r.body?.cancel();return null;}return recoveredImages(await r.json());}catch{return null;}
  }));
  for(const result of results){
    if(!result){unavailable++;continue;}
    checked++;
    if(!missing.some(o=>o.source===result.source&&o.query.trim().toLowerCase()===result.query.trim().toLowerCase()))continue;
    matched++;
    changed+=await enrichSnapshotImages(result.source,result.query,result.images);
  }
  const after=summarizeHistory(await recentSnapshots());
  const remaining=after.offers.filter(o=>!o.imageUrl).length;
  const added=Math.max(0,missing.length-remaining);
  const diagnostic=remaining===0?"":!ids.length?(logsFailed?"Lecture des logs API.SH refusée ou indisponible.":"Aucun identifiant de recherche trouvé dans les logs.")+" Utilisez le Request ID de la collecte.":
    !checked?"Les réponses archivées étaient indisponibles ou dans un format inattendu ("+unavailable+"). Vérifiez le Request ID.":
    !matched?"Les réponses récupérées ne correspondent pas aux recherches enregistrées. Utilisez le Request ID exact.":
    !added?"Réponse retrouvée, mais aucune URL photo exploitable ne correspond aux produits enregistrés.":"Certaines offres restent sans photo.";
  return reply({added,remaining,checked,changed,diagnostic});
 }catch{return reply({error:"Récupération impossible. Aucun nouvel appel de collecte effectué."},502);}
}
