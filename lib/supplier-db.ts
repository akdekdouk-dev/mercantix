// Server-only Neon SQL-over-HTTPS adapter. Never expose connection strings.
export function neonEndpoint(connection: string) {
 const u=new URL(connection);
 if(!["postgres:","postgresql:"].includes(u.protocol)||!u.username||!u.password||!u.hostname.endsWith(".neon.tech")||u.hostname.split(".").length<4||u.port&&u.port!=="5432") throw Error("Invalid Neon configuration");
 return "https://api."+u.hostname.split(".").slice(1).join(".")+"/sql";
}
async function sql(query:string,params:string[]=[]):Promise<Record<string,unknown>[]> {
 if(process.env.VERCEL_ENV!=="preview")throw Error("Preview only");
 const connection=process.env.DATABASE_URL;
 if(!connection)throw Error("Missing configuration");
 const response=await fetch(neonEndpoint(connection),{method:"POST",headers:{"Content-Type":"application/json","Neon-Connection-String":connection,"Neon-Raw-Text-Output":"true","Neon-Array-Mode":"false"},body:JSON.stringify({query,params}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
 if(!response.ok){await response.body?.cancel();throw Error("Database unavailable");}
 const result=await response.json();
 if(!Array.isArray(result.rows))throw Error("Invalid database response");
 return result.rows;
}
export const schema=`CREATE TABLE IF NOT EXISTS supplier_search_snapshots (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 source text NOT NULL CHECK(source IN ('alibaba','1688')),
 query_key text NOT NULL, observed_at timestamptz NOT NULL,
 payload jsonb NOT NULL
)`;
export async function initialize(){await sql(schema);}
export function normalizeQuery(query:string){return query.trim().toLowerCase();}
export async function saveSnapshot(result:{source:string;query:string;observedAt:string;rows:unknown[]}){
 await initialize();
 await sql("INSERT INTO supplier_search_snapshots(source,query_key,observed_at,payload) VALUES ($1,$2,$3::timestamptz,$4::jsonb)",[result.source,normalizeQuery(result.query),result.observedAt,JSON.stringify(result)]);
}
export async function recentSnapshots(){
 await initialize();
 const rows=await sql("SELECT payload::text AS payload FROM (SELECT DISTINCT ON (source,query_key) payload,observed_at,id FROM supplier_search_snapshots ORDER BY source,query_key,observed_at DESC,id DESC) latest ORDER BY observed_at DESC,id DESC LIMIT 100");
 return rows.map(r=>JSON.parse(String(r.payload)));
}

// Add only missing image URLs, preserving snapshot timestamps, rows, prices and order.
export async function enrichSnapshotImages(source:string,query:string,images:Record<string,string>){
 if(!Object.keys(images).length)return 0;
 const rows=await sql(`UPDATE supplier_search_snapshots AS s
 SET payload=jsonb_set(s.payload,'{rows}',(
   SELECT jsonb_agg(CASE WHEN COALESCE(r.item->>'imageUrl','')='' AND ($3::jsonb ? (r.item->>'url'))
     THEN jsonb_set(r.item,'{imageUrl}',$3::jsonb -> (r.item->>'url'),true) ELSE r.item END ORDER BY r.ord)
   FROM jsonb_array_elements(s.payload->'rows') WITH ORDINALITY AS r(item,ord)
 ),false)
 WHERE s.source=$1 AND s.query_key=$2 AND EXISTS (
   SELECT 1 FROM jsonb_array_elements(s.payload->'rows') AS r(item)
   WHERE COALESCE(r.item->>'imageUrl','')='' AND ($3::jsonb ? (r.item->>'url'))
 )
 RETURNING id`,[source,normalizeQuery(query),JSON.stringify(images)]);
 return rows.length;
}
