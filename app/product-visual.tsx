"use client";
import {useState} from "react";
import {ImageOff} from "lucide-react";
import {supplierImage} from "../lib/supplier-images";
export function ProductPhoto({imageUrl,title,compact=false}:{imageUrl?:string|null;title:string;compact?:boolean}){
 const url=supplierImage(imageUrl);
 const [failed,setFailed]=useState<string|null>(null);
 return <div className={compact?"product-photo compact":"product-photo"}>
  {url&&failed!==url?<img src={url} alt={title} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(url)}/>:<div className="photo-fallback"><ImageOff size={compact?20:28}/>{!compact&&<span>Photo indisponible</span>}</div>}
 </div>;
}
export function ProductTitle({title}:{title:string}){
 const [expanded,setExpanded]=useState(false);
 return <div className="product-title-block">
  <h3 className={expanded?"product-title expanded":"product-title"} title={title}>{title}</h3>
  {title.length>65&&<button type="button" className="product-title-more" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?"Réduire":"Lire la suite"}</button>}
 </div>;
}
