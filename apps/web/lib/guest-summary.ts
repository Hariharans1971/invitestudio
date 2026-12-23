import type {api} from "./api";
export type Responses=Awaited<ReturnType<typeof api.responses>>;
type Reply=Responses["submissions"][number];

export function attendees(reply:Reply,ceremony:string){
  return ceremony?reply.attendance.find(a=>a.ceremonyId===ceremony)?.count??0:reply.attendeeCount;
}
export function selectReplies(data:Responses,query:string,ceremony:string,need:string){
  const phrase=query.trim().toLowerCase();
  return data.submissions.filter(s=>{
    if(ceremony&&!attendees(s,ceremony))return false;
    if(need==="Stay"&&!s.accommodationNeeded)return false;
    if(need==="Pickup"&&!s.transportNeeded)return false;
    if(need==="Meal preference"&&(!s.mealPreference||s.mealPreference==="no-preference"))return false;
    if(need==="Logistics notes"&&!s.logisticsNotes?.trim())return false;
    if(need==="Possible duplicate"&&!s.possibleDuplicate)return false;
    return [s.representativeName,s.mode,s.message,s.mealPreference,s.logisticsNotes].some(v=>v?.toLowerCase().includes(phrase));
  });
}
// Deliberately exclude identity, contact, search text and free-form notes.
export function vendorBrief(replies:Reply[],ceremony:string,name:string,need:string){
  const meals=new Map<string,number>();
  let total=0,stay=0,pickup=0;
  for(const row of replies){
    const count=attendees(row,ceremony);
    total+=count;
    if(row.accommodationNeeded)stay+=count;
    if(row.transportNeeded)pickup+=count;
    const meal=row.mealPreference||"no-preference";
    meals.set(meal,(meals.get(meal)??0)+count);
  }
  return [name,"Selection • "+need,replies.length+" replies",total+" people",
    "Stay requested for "+stay,"Pickup requested for "+pickup,
    ...Array.from(meals,([meal,n])=>meal+" — "+n),
    replies.some(r=>r.possibleDuplicate)?"Includes possible duplicate replies. Verify before ordering.":""
  ].filter(Boolean).join("\n");
}
