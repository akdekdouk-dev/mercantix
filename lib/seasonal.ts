export const markets=["DE","NL","FR","BE","DK","SE","IE","AT","FI","LU","ES","IT","PL","CH","NO","UK"] as const;
export type Market=typeof markets[number];
type Event={id:string;name:string;date:string;markets:readonly Market[];categories:string[];window:number};
const day=86400000;
export function iso(d:Date){return d.toISOString().slice(0,10)}
function date(s:string){const d=new Date(s+"T00:00:00Z");if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(+d)||iso(d)!==s)throw Error("Date invalide");return d}
function shift(s:string,n:number){return iso(new Date(+date(s)+n*day))}
function easter(y:number){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return iso(new Date(Date.UTC(y,Math.floor(n/31)-1,n%31+1)))}
function blackFriday(y:number){const first=new Date(Date.UTC(y,10,1));return iso(new Date(Date.UTC(y,10,1+(4-first.getUTCDay()+7)%7+22)))}
export function calendar(y:number):Event[]{
 const event=(id:string,name:string,when:string,categories:string[],window:number,countries:readonly Market[]=markets):Event=>({id:id+"-"+y,name,date:when,markets:countries,categories,window});
 return [
 event("newyear","Nouvel An",y+"-01-01",["Accessoires festifs","Décoration de table"],14),
 event("fitness","Résolutions de janvier",y+"-01-15",["Accessoires fitness","Rangement","Organisation"],30),
 event("valentine","Saint-Valentin",y+"-02-14",["Emballages cadeaux","Bijoux fantaisie","Décoration"],21),
 event("easter","Pâques",easter(y),["Loisirs créatifs","Décoration de table","Paniers"],28),
 event("summer","Début de saison estivale (repère)",y+"-06-21",["Accessoires voyage","Jardin","Plage"],45),
 event("school","Rentrée scolaire (repère, dates locales variables)",y+"-09-01",["Papeterie","Sacs","Organisation"],45),
 event("halloween","Halloween",y+"-10-31",["Décorations","Accessoires de déguisement"],30),
 event("bf","Black Friday",blackFriday(y),["Accessoires électroniques","Accessoires maison"],14),
 event("sinterklaas","Sinterklaas",y+"-12-05",["Jeux","Emballages cadeaux"],21,["NL"]),
 event("stnicholas","Saint-Nicolas",y+"-12-06",["Jeux","Emballages cadeaux"],21,["BE","DE","AT","LU"]),
 event("christmas","Noël",y+"-12-25",["Décorations","Emballages cadeaux","Jeux"],45)
 ];
}
export function plan(today:string,market:Market,horizon:number,lead:number,buffer:number){
 const now=date(today);if(![30,60,90].includes(horizon)||![lead,buffer].every(n=>Number.isInteger(n)&&n>=0&&n<=365))throw Error("Paramètres invalides");
 const y=now.getUTCFullYear();
 return [y-1,y,y+1].flatMap(calendar).filter(e=>e.markets.includes(market)).map(e=>{
 const days=Math.round((+date(e.date)-+now)/day),start=shift(e.date,-e.window),latest=shift(start,-lead-buffer),arrival=shift(today,lead+buffer);
 return {...e,days,start,latest,arrival,status:days<0?"Passé":arrival>e.date?"Trop tard":arrival>start?"Fenêtre partielle":"À étudier"};
 }).filter(e=>e.days>=0&&e.days<=horizon).sort((a,b)=>a.days-b.days);
}
