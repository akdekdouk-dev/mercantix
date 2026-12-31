import {NextResponse} from "next/server";
import {classQuery,retailMarkets,type RetailMarket} from "../../../lib/product-taxonomy";
export const dynamic="force-dynamic";
const enabled=()=>process.env.VERCEL_ENV==="preview"&&process.env.EBAY_RESEARCH_ENABLED==="true"&&!!process.env.EBAY_CLIENT_ID&&!!process.env.EBAY_CLIENT_SECRET;
export async function GET(){return NextResponse.json({configured:enabled()});}
export async function POST(req:Request){
 const fail=(error:string,status:number)=>NextResponse.json({error},{status});
 if(!enabled())return fail("Accès eBay non activé ou non autorisé.",503);
 if(req.headers.get("origin")!==new URL(req.url).origin)return fail("Origine non autorisée.",403);
 let body;try{body=await req.json()}catch{return fail("Requête invalide.",400)}
 if(!body||body.confirm!==true||typeof body.classId!=="string"||!Object.hasOwn(retailMarkets,body.market))return fail("Classe, marché et confirmation requis.",400);
 const market=body.market as RetailMarket,query=classQuery(body.classId,market);
 if(!query)return fail("Classe inconnue.",400);
 try{
 const auth=await fetch("https://api.ebay.com/identity/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+Buffer.from(process.env.EBAY_CLIENT_ID+":"+process.env.EBAY_CLIENT_SECRET).toString("base64"),"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"client_credentials",scope:"https://api.ebay.com/oauth/api_scope"}),cache:"no-store",signal:AbortSignal.timeout(12000)});
 if(!auth.ok)return fail("Authentification eBay refusée ("+auth.status+").",502);
 const token=(await auth.json()).access_token;if(typeof token!=="string")return fail("Jeton indisponible.",502);
 const url=new URL("https://api.ebay.com/buy/browse/v1/item_summary/search");
 url.search=new URLSearchParams({q:query,limit:"20",filter:"buyingOptions:{FIXED_PRICE},conditions:{NEW}"}).toString();
 const res=await fetch(url,{headers:{Authorization:"Bearer "+token,"X-EBAY-C-MARKETPLACE-ID":retailMarkets[market]},cache:"no-store",signal:AbortSignal.timeout(15000)});
 if(!res.ok)return fail("Recherche eBay refusée ("+res.status+"). Vérifier les autorisations.",502);
 const data=await res.json();
 const rows=(Array.isArray(data.itemSummaries)?data.itemSummaries:[]).slice(0,20).flatMap((x:any)=>{
 const price=Number(x.price?.value);let link:URL;try{link=new URL(x.itemWebUrl)}catch{return []}
 if(link.protocol!=="https:"||!/^([a-z0-9-]+\.)*ebay\.(fr|de|nl|be|es|com)$/i.test(link.hostname)||!Number.isFinite(price)||price<=0||x.price?.currency!=="EUR"||typeof x.title!=="string")return [];
 return [{title:x.title,price,currency:"EUR",url:link.href}];
 });
 return NextResponse.json({market,query,observedAt:new Date().toISOString(),rows,total:typeof data.total==="number"?data.total:null,demand:null},{headers:{"Cache-Control":"no-store"}});
 }catch{return fail("Service eBay indisponible.",502)}
}
