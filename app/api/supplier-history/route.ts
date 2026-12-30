import {NextResponse} from "next/server";
import {withTrust} from "../../../lib/trust-server";
import {recentSnapshots} from "../../../lib/supplier-db";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store"};
export async function GET(){
 if(process.env.VERCEL_ENV!=="preview")return NextResponse.json({status:"disabled"},{status:404,headers});
 try{return NextResponse.json({status:"connected",history:(await recentSnapshots()).map(s=>({...s,rows:Array.isArray(s.rows)?s.rows.map(withTrust):[]}))},{headers});}
 catch{return NextResponse.json({status:"unavailable",history:[]},{status:503,headers});}
}
