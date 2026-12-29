import {plan, type Market} from "./seasonal.ts";
export const engines=["Automatic Discovery","Event-Driven","Trend-Driven","Seasonality-Driven","Price-Driven","Supply-Driven","Shortage-Driven","Structural Demand-Driven"] as const;
export const classes=[
 {id:"home",label:"Maison et rangement",en:"drawer organizers",zh:"抽屉收纳盒"},
 {id:"textile",label:"Textile",en:"cotton tote bags",zh:"棉布手提袋"},
 {id:"electronics",label:"Accessoires électroniques",en:"phone stands",zh:"手机支架"},
 {id:"leisure",label:"Loisirs créatifs",en:"craft supplies",zh:"手工材料"},
 {id:"garden",label:"Jardin",en:"plant support clips",zh:"植物固定夹"},
 {id:"packaging",label:"Emballages",en:"paper gift bags",zh:"纸质礼品袋"}
] as const;
type Source="alibaba"|"1688";
export type Candidate={query:string;source:Source;reason:string;cached:boolean};
export function discovery(input:{scope:string;category:string;product:string;engine:string;source:Source;market:Market;today:string;lead:number;includeEvents?:boolean;history:{source:string;query:string;rows:unknown[]}[]}):Candidate[]{
 const {scope,category,product,engine,source,market,today,lead,history}=input;
 const rows:Candidate[]=[];
 const add=(query:string,reason:string)=>{query=query.trim();if(!query||query.length>100||rows.some(r=>r.query.toLowerCase()===query.toLowerCase()))return;rows.push({query,source,reason,cached:history.some(h=>h.source===source&&h.query.trim().toLowerCase()===query.toLowerCase()&&h.rows.length>0)});};
 if(!["Automatic Discovery","Event-Driven","Seasonality-Driven"].includes(engine))return [];
 if(scope==="specific"){if(engine==="Automatic Discovery")add(product,"Produit choisi par utilisateur");return rows;}
 if(scope==="all"&&engine==="Automatic Discovery")for(const h of history)if(h.source===source&&h.rows.length)add(h.query,"Recherche existante · demande non vérifiée");
 const selected=classes.filter(c=>scope==="all"||c.id===category);
 if(engine==="Automatic Discovery")for(const c of selected)add(source==="1688"?c.zh:c.en,"Hypothèse de catégorie, demande non vérifiée");
 if(scope==="all"&&(engine!=="Automatic Discovery"||input.includeEvents!==false)){
 const eventQueries:Record<string,[string,string]>={easter:["easter craft supplies","复活节手工材料"],valentine:["valentine gift boxes","情人节礼品盒"],summer:["travel organizers","旅行收纳袋"],school:["school pencil cases","学生笔袋"],halloween:["halloween decorations","万圣节装饰"],christmas:["christmas gift bags","圣诞礼品袋"],fitness:["fitness resistance bands","健身弹力带"]};
 for(const e of plan(today,market,90,lead,7)){if(e.status==="Trop tard")continue;const q=eventQueries[e.id.replace(/-\d{4}$/,"")];if(q)add(q[source==="1688"?1:0],e.name+" · "+e.status+" · hypothèse calendrier");}
 }
 return rows.sort((a,b)=>Number(b.cached)-Number(a.cached));
}
