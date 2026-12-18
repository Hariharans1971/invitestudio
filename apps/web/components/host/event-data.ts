import type {api,InvitationSummary} from "@/lib/api";
import {emptyContent} from "@/components/editor/types";

export type Counts=Awaited<ReturnType<typeof api.responses>>;
export type Tasks=Awaited<ReturnType<typeof api.tasks>>["tasks"];
export function sample():InvitationSummary{
  const content=emptyContent("birthday","birthday-02");
  content.names.en="Night shift";
  content.familyLines=[{en:"Dinner and a dance floor",ta:""}];
  content.venues=[{id:"hall",name:{en:"The Studio",ta:""},address:"",mapLink:""}];
  content.ceremonies=["Dinner","Dance party"].map((en,i)=>({id:String(i),name:{en,ta:""},date:"2027-08-14",startTime:i?"20:00":"18:30",endTime:i?"23:00":"20:00",endsNextDay:false,venueId:"hall"}));
  return {id:"sample",category:"birthday",templateId:"birthday-02",title:"Night shift birthday",status:"published",slug:null,hasPassword:false,updatedAt:"2026-12-01",firstPublishedAt:null,entitlementEnd:null,content};
}
export const sampleCounts:Counts={
  ceremonies:[{id:"0",name:"Dinner"},{id:"1",name:"Dance party"}],
  submissionCount:18,totalAttendees:42,perCeremony:{"0":32,"1":39},submissions:[],
  accommodationCount:3,transportCount:5
};
export const sampleTasks:Tasks=["Confirm the venue","Send dinner count to caterer","Check pickup times"].map((title,i)=>({id:String(i),title,category:"general",done:i===0}));

export function summary(title:string,data:Counts){
  return [title,"RSVP replies - "+data.submissionCount,"People - "+data.totalAttendees,
    ...data.ceremonies.map(c=>c.name+" - "+(data.perCeremony[c.id]??0)),
    "Stay requests - "+(data.accommodationCount??0),"Pickup requests - "+(data.transportCount??0),
    "People can attend more than one event"].join("\n");
}
export function dateLabel(iso?:string|null){
  if(!iso)return "";
  const date=new Date(iso.slice(0,10)+"T12:00:00");
  return Number.isFinite(+date)?date.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"";
}