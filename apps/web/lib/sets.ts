import {occasion} from "./heritage";
import {autoTitle} from "./wording";
import {emptyContent} from "@/components/editor/types";
type Moment=[string,string,number,string,string];
type SetPlan={label:string;template:string;example:string;events:Moment[]};
export const plans:SetPlan[]=[
  {label:"Tamil wedding",template:"wedding-10",example:"Kavin & Nila",events:[
    ["Reception","வரவேற்பு",0,"18:30","21:00"],["Muhurtham","முகூர்த்தம்",1,"07:30","09:00"],["Wedding feast","திருமண விருந்து",1,"11:30","14:00"]]},
  {label:"Wedding weekend",template:"wedding-08",example:"Aarav & Meera",events:[
    ["Mehendi","மருதாணி விழா",0,"15:00","17:00"],["Sangeet","இசை விழா",0,"19:00","22:00"],["Wedding","திருமணம்",1,"10:00","12:00"],["Reception","வரவேற்பு",1,"18:00","21:00"]]},
  {label:"New home",template:"housewarming-06",example:"Our new home",events:[
    ["Housewarming","புதுமனை புகுவிழா",0,"06:00","08:00"],["Breakfast","காலை உணவு",0,"08:00","10:00"]]},
  {label:"Birthday",template:"birthday-08",example:"Aanya turns one",events:[
    ["Games","விளையாட்டுகள்",0,"16:00","17:00"],["Cake cutting","கேக் வெட்டுதல்",0,"17:00","17:30"],["Dinner","இரவு உணவு",0,"18:00","20:00"]]},
  {label:"Naming ceremony",template:"naming-ceremony-01",example:"Little Anika",events:[
    ["Cradle ceremony","தொட்டில் விழா",0,"09:00","10:00"],["Naming ceremony","பெயர் சூட்டு விழா",0,"10:00","11:00"],["Lunch","மதிய உணவு",0,"12:00","14:00"]]},
  {label:"Diwali",template:"festival-01",example:"Happy Diwali",events:[
    ["Lighting the lamps","விளக்கேற்றுதல்",0,"17:45","18:30"],["Dinner","இரவு உணவு",0,"19:00","21:00"]]},
  {label:"Graduation",template:"graduation-01",example:"Priya’s graduation",events:[
    ["Graduation","பட்டமளிப்பு விழா",0,"10:00","12:00"],["Lunch","மதிய உணவு",0,"12:30","14:00"]]}
];
export function buildSet(plan:SetPlan,first:string,names:{en:string;ta:string},skip:string[]){
  const c=emptyContent(occasion(plan.template),plan.template);
  c.names=names;c.title=autoTitle(names);
  c.languages=names.ta.trim()?(names.en.trim()?["en","ta"]:["ta"]):["en"];
  c.venues=[{id:"v1",name:{en:"",ta:""},address:"",mapLink:""}];
  c.ceremonies=plan.events.filter(([en])=>!skip.includes(en)).map(([en,ta,offset,startTime,endTime],i)=>{
    const date=first?new Date(Date.parse(first+"T00:00Z")+offset*86400000).toISOString().slice(0,10):"";
    return {id:"c"+(i+1),name:{en,ta},date,startTime,endTime,endsNextDay:false,venueId:"v1"};
  });
  return c;
}
