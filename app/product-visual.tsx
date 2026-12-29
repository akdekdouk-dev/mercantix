"use client";
import {useEffect,useState,type MouseEvent,type FocusEvent} from "react";
import {createPortal} from "react-dom";
import {ImageOff} from "lucide-react";
import {supplierImage} from "../lib/supplier-images";

type Preview = {left:number;top:number;size:number};
export function ProductPhoto({imageUrl,title,compact=false}:{imageUrl?:string|null;title:string;compact?:boolean}){
 const url=supplierImage(imageUrl);
 const [failed,setFailed]=useState<string|null>(null);
 const [preview,setPreview]=useState<Preview|null>(null);
 const available=!!url&&failed!==url;
 function show(e:MouseEvent<HTMLElement>|FocusEvent<HTMLElement>){
   const rect=e.currentTarget.getBoundingClientRect();
   const size=Math.min(340,window.innerWidth-24,window.innerHeight-24);
   const left=rect.right+12+size<=window.innerWidth?rect.right+12:rect.left-size-12>=0?rect.left-size-12:Math.max(12,(window.innerWidth-size)/2);
   const top=Math.max(12,Math.min(rect.top,window.innerHeight-size-12));
   setPreview({left,top,size});
 }
 useEffect(()=>{
   if(!preview)return;
   const close=()=>setPreview(null);
   const key=(e:KeyboardEvent)=>{if(e.key==="Escape")close()};
   window.addEventListener("scroll",close,true);
   window.addEventListener("resize",close);
   window.addEventListener("keydown",key);
   return ()=>{window.removeEventListener("scroll",close,true);window.removeEventListener("resize",close);window.removeEventListener("keydown",key)};
 },[preview]);
 const cls=compact?"product-photo compact":"product-photo";
 if(!available)return <div className={cls} title={url?"Image fournisseur inaccessible":"Photo non enregistrée dans Neon"}><div className="photo-fallback"><ImageOff size={compact?20:28}/><span>{url?"Inaccessible":"Non enregistrée"}</span></div></div>;
 return <>
  <button type="button" className={cls+" photo-zoom-trigger"} aria-label={"Agrandir la photo : "+title} aria-expanded={!!preview} onMouseEnter={show} onMouseLeave={()=>setPreview(null)} onFocus={show} onBlur={()=>setPreview(null)} onClick={show}>
    <img src={url!} alt={title} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>{setFailed(url);setPreview(null)}}/>
  </button>
  {preview&&createPortal(<div className="product-photo-preview" style={{left:preview.left,top:preview.top,width:preview.size,height:preview.size}} aria-hidden="true"><img src={url!} alt="" referrerPolicy="no-referrer"/></div>,document.body)}
 </>;
}
export function ProductTitle({title}:{title:string}){
 const [expanded,setExpanded]=useState(false);
 return <div className="product-title-block">
  <h3 className={expanded?"product-title expanded":"product-title"} title={title}>{title}</h3>
  {title.length>65&&<button type="button" className="product-title-more" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?"Réduire":"Lire la suite"}</button>}
 </div>;
}
