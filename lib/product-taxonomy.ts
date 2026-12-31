// Starter taxonomy: hypotheses, not measured demand. Extend from authorized marketplace categories.
export const productClasses = [
 {id:"phone-case",sector:"Électronique",category:"Téléphonie mobile",subcategory:"Protection",label:"Coques de smartphone",en:"smartphone protective case",zh:"手机保护壳",de:"Handyhülle",nl:"telefoonhoesje"},
 {id:"phone-stand",sector:"Électronique",category:"Téléphonie mobile",subcategory:"Supports",label:"Supports de smartphone",en:"smartphone stand",zh:"手机支架",de:"Handyhalterung",nl:"telefoonhouder"},
 {id:"phone-cable",sector:"Électronique",category:"Téléphonie mobile",subcategory:"Connectique",label:"Câbles USB-C",en:"USB C cable",zh:"USB C 数据线",de:"USB C Kabel",nl:"USB C kabel"},
 {id:"drawer",sector:"Maison",category:"Rangement",subcategory:"Organisation",label:"Organisateurs de tiroirs",en:"drawer organizer",zh:"抽屉收纳盒",de:"Schubladen Organizer",nl:"lade organizer"},
 {id:"tote",sector:"Textile",category:"Sacs",subcategory:"Sacs réutilisables",label:"Sacs en coton",en:"cotton tote bag",zh:"棉布手提袋",de:"Baumwolltasche",nl:"katoenen tas"},
 {id:"garden",sector:"Jardin",category:"Accessoires",subcategory:"Tuteurs",label:"Clips de maintien de plantes",en:"plant support clips",zh:"植物固定夹",de:"Pflanzenclips",nl:"plantenclips"},
 {id:"gift",sector:"Emballage",category:"Cadeaux",subcategory:"Sacs",label:"Sacs cadeaux en papier",en:"paper gift bags",zh:"纸质礼品袋",de:"Geschenktüten Papier",nl:"papieren cadeauzakjes"}
] as const;
export const retailMarkets={FR:"EBAY_FR",DE:"EBAY_DE",NL:"EBAY_NL",BE:"EBAY_BE",ES:"EBAY_ES"} as const;
export type RetailMarket=keyof typeof retailMarkets;
export function classQuery(id:string,market:RetailMarket){
 const c=productClasses.find(x=>x.id===id);
 if(!c)return null;
 return market==="FR"||market==="BE"?c.label:market==="DE"?c.de:market==="NL"?c.nl:c.en;
}
export function classMatches(query:string){
 const q=query.trim().toLowerCase();
 if(!q)return [];
 return productClasses.filter(c=>[c.sector,c.category,c.subcategory,c.label,c.en,c.zh,c.de,c.nl].some(s=>s.toLowerCase().includes(q)));
}
