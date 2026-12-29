export type ImagePlatform = "alibaba" | "1688";
const record = (v:unknown): v is Record<string,unknown> => !!v && typeof v === "object" && !Array.isArray(v);

// Direct supplier CDN links only: never proxy arbitrary hosts or fetch them server-side.
export function supplierImage(value:unknown):string|null {
  if(typeof value !== "string" || value.length > 2000) return null;
  try {
    const url = new URL(value.startsWith("//") ? "https:"+value : value);
    if(url.protocol!=="https:" || url.username || url.password || url.port ||
      !(url.hostname==="alicdn.com" || url.hostname.endsWith(".alicdn.com"))) return null;
    return url.href;
  } catch {return null;}
}
export function productImage(p:unknown):string|null {
  if(!record(p)) return null;
  return supplierImage(p.image) ?? (Array.isArray(p.images) ? p.images.map(supplierImage).find(Boolean) ?? null : null);
}
export function requestID(value:unknown):value is string {
  return typeof value==="string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
}
export function recoveryIds(ndjson:string):string[] {
  const ids=new Set<string>();
  for(const line of ndjson.split(/\r?\n/)){
    if(!line.trim())continue;
    try{const item:unknown=JSON.parse(line);if(!record(item))continue;
      const id=item.request_id??item.id;
      if(requestID(id))ids.add(id);
    }catch{/* skip malformed lines */}
    if(ids.size>=5)break;
  }
  return [...ids];
}
// Only allow enrichment using an exact source and product URL from the past search response.
export function recoveredImages(data:unknown) {
  if(!record(data)||data.success===false||typeof data.query!=="string"||!data.query.trim()||data.query.length>100) return null;
  const source:ImagePlatform|null=Array.isArray(data.products)?"alibaba":Array.isArray(data.items)?"1688":null;
  if(!source)return null;
  const items=(source==="alibaba"?data.products:data.items) as unknown[];
  const domain=source==="alibaba"?"alibaba.com":"1688.com";
  const images:Record<string,string>={};
  for(const p of items.slice(0,60)){
    if(!record(p)||typeof p.url!=="string")continue;
    try{
      const url=new URL(p.url);
      if(url.protocol!=="https:"||url.username||url.password||!(url.hostname===domain||url.hostname.endsWith("."+domain)))continue;
      const image=productImage(p);if(image)images[url.href]=image;
    }catch{/* invalid link */}
  }
  return {source,query:data.query,images};
}
