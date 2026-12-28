import { NextResponse } from "next/server";
import { eurostatUrl, parseEurostat } from "../../../lib/strategy";
export async function GET(){
 try {
  const response=await fetch(eurostatUrl,{next:{revalidate:86400},signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error("Upstream unavailable");
  const rows=parseEurostat(await response.json());
  if(!rows.some(r=>r.value!==null))throw Error("No observations");
  return NextResponse.json({source:"Eurostat isoc_ec_ib20",sourceUrl:eurostatUrl,unit:"% des internautes des 12 derniers mois ayant acheté en ligne",rows,servedAt:new Date().toISOString()});
 }catch{return NextResponse.json({error:"Eurostat indisponible ; aucune donnée inventée."},{status:503});}
}
