export const countries = ["DE","NL","FR","BE","DK","SE","IE","AT","FI","LU","ES","IT","PL","CH","NO","UK"] as const;
export const eurostatUrl = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/isoc_ec_ib20?lang=en&freq=A&ind_type=IND_TOTAL&indic_is=I_BLT12&unit=PC_IND_ILT12&sinceTimePeriod=2023";
type Dataset = {id:string[];size:number[];dimension:Record<string,{category:{index:Record<string,number>}}>;value:Record<string,number>;status?:Record<string,string>};
export function parseEurostat(d:Dataset) {
 if (!Array.isArray(d.id)||!Array.isArray(d.size)||!d.id.includes("geo")||!d.id.includes("time")||d.id.length!==d.size.length||!d.value) throw Error("Invalid dataset");
 return countries.map(country=>{
  const geo=d.dimension.geo.category.index[country];
  const years=Object.keys(d.dimension.time.category.index).sort().reverse();
  for(const year of years){
   if(geo===undefined) break;
   let index=0;
   for(let i=0;i<d.id.length;i++){
    const dim=d.id[i]; const pos=dim==="geo"?geo:dim==="time"?d.dimension.time.category.index[year]:0;
    if(dim!=="geo"&&dim!=="time"&&d.size[i]!==1) throw Error("Unexpected dimension");
    index=index*d.size[i]+pos;
   }
   const value=d.value[String(index)];
   if(typeof value==="number"&&Number.isFinite(value)&&value>=0&&value<=100)return {country,year,value,flag:d.status?.[String(index)]??null};
  }
  return {country,year:null,value:null,flag:null};
 });
}
export function logisticsCost(quantity:number, freight:number, storage:number, handling:number, shipping:number){
 if(!Number.isSafeInteger(quantity)||quantity<=0||[freight,storage,handling,shipping].some(v=>!Number.isFinite(v)||v<0))return null;
 return (freight+storage)/quantity+handling+shipping;
}
