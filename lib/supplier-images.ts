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
export function recoveryIds(text:string):string[] {
  const ids=new Set<string>();
  function visit(item:unknown,depth=0){
    if(depth>3||ids.size>=5)return;
    if(Array.isArray(item)){for(const row of item){visit(row,depth+1);if(ids.size>=5)break;}return;}
    if(!record(item))return;
    const id=item.request_id??item.requestId??item.id;
    if(requestID(id))ids.add(id);
    for(const key of ["logs","items","data","results","rows","records"]){
      if(item[key]!==undefined)visit(item[key],depth+1);
    }
  }
  try{visit(JSON.parse(text));}catch{
    for(const line of text.split(/\r?\n/)){
      if(!line.trim())continue;
      try{visit(JSON.parse(line));}catch{/* skip malformed lines */}
      if(ids.size>=5)break;
    }
  }
  return [...ids];
}
// Only allow enrichment using an exact source and product URL from the past search response.
export function recoveredImages(data:unknown,depth=0):{source:ImagePlatform;query:string;images:Record<string,string>}|null {
  if(depth>2||!record(data)||data.success===false)return null;
  if(!Array.isArray(data.products)&&!Array.isArray(data.items)){
    for(const field of ["data","response","result","body"]){
      const nested=data[field];
      if(record(nested)){const r=recoveredImages(nested,depth+1);if(r)return r;}
      if(typeof nested==="string"&&nested.length<3000000){try{const r=recoveredImages(JSON.parse(nested),depth+1);if(r)return r;}catch{/* not JSON */}}
    }
    return null;
  }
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
