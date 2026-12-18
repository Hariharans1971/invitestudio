"use client";
import {useEffect,useState} from "react";
import type {Counts} from "./event-data";
type Line={limit?:string;price?:string;extra?:string};
type Settings=Record<string,Line>;
const money=(value:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(value);
export function Plan({data,id,demo=false}:{data:Counts;id:string;demo?:boolean}){
  const key="event-plan:"+id;
  const [values,set]=useState<Settings>({});
  const [note,say]=useState("");
  const [fallback,show]=useState(false);
  useEffect(()=>{
    if(demo)return;
    try{set(JSON.parse(localStorage.getItem(key)||"{}")||{})}catch{say("Local saving unavailable")}
  },[demo,key]);
  function change(row:string,field:keyof Line,value:string){
    if(!/^\d{0,7}$/.test(value)||(field==="extra"&&Number(value)>100))return;
    const next={...values,[row]:{...values[row],[field]:value}};
    set(next);show(false);say("");
    if(!demo)try{localStorage.setItem(key,JSON.stringify(next))}catch{say("Local saving unavailable")}
  }
  const rows=data.ceremonies.map(c=>{
    const v=values[c.id]??{};
    const count=data.perCeremony[c.id]??0;
    const meals=Math.ceil(count*(100+Number(v.extra||0))/100);
    const cost=meals*Number(v.price||0);
    const seats=v.limit?Number(v.limit)-count:null;
    return {...c,v,count,meals,cost,seats};
  });
  if(!rows.length)return null;
  const total=money(rows.reduce((s,r)=>s+r.cost,0));
  const brief=rows.map(r=>[r.name,r.count+" attending",r.meals+" meals",r.v.price?money(r.cost):"Rate pending"].join(" - ")).join("\n")+"\nPriced items - "+total;
  return <section className="suite-plan"><div><h2>Meals and seating</h2><p>Use RSVP totals to estimate orders. {demo?"Try changing the numbers.":"Rates and limits stay on this device."}</p></div>
    <div className="suite-rows">{rows.map(r=><div key={r.id}><strong>{r.name} - {r.count} attending</strong>
      <div className="suite-inputs">{(["limit","extra","price"] as const).map((k,i)=><label key={k}>{["Seats","Extra %","₹ / meal"][i]}<input aria-label={r.name+" "+["seats","extra percent","rate"][i]} inputMode="numeric" placeholder={i===1?"0":"Add"} value={r.v[k]??""} onChange={e=>change(r.id,k,e.target.value)}/></label>)}</div>
      <p>{r.meals} meals{r.v.price?" - "+money(r.cost):""}</p>
      {r.seats!==null&&<b className={r.seats<0?"suite-alert":""}>{r.seats<0?(-r.seats)+" seats short":r.seats+" seats left"}</b>}
    </div>)}</div>
    <div><p>Estimated total for priced items</p><h2 aria-live="polite">{total}</h2>
      <button className="ed-btn" onClick={async()=>{try{await navigator.clipboard.writeText(brief);say("Order summary copied without guest names")}catch{show(true)}}}>Copy order summary</button>
      {fallback&&<textarea aria-label="Order summary" readOnly value={brief} onFocus={e=>e.currentTarget.select()}/>}
      {note&&<p role="status">{note}</p>}
    </div>
  </section>
}