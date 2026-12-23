import {expect,test} from "@playwright/test";
import {attendees,selectReplies,vendorBrief,type Responses} from "../../apps/web/lib/guest-summary";
import {review} from "../../apps/web/lib/review";
import {emptyContent} from "../../apps/web/components/editor/types";
import {agenda,calendar} from "../../apps/web/lib/itinerary";
import {invitationUrl} from "../../apps/web/lib/invite-link";

test("filter and export only the selected ceremony without household details",()=>{
  const reply={id:"a",representativeName:"Example Guest",mode:"family",submittedAt:"2027-01-01",message:"Private message",attendance:[{ceremonyId:"e1",count:2}],attendeeCount:4,transportNeeded:true,possibleDuplicate:true,mealPreference:"veg",logisticsNotes:"Private pickup address"};
  const data:Responses={submissions:[reply,{...reply,id:"b",transportNeeded:false,possibleDuplicate:false}],ceremonies:[],submissionCount:2,totalAttendees:8,perCeremony:{e1:4}};
  const result=selectReplies(data,"pickup address","e1","Pickup");
  expect(result).toHaveLength(1);
  expect(attendees(reply,"")).toBe(4);
  expect(selectReplies(data,"","e2","Pickup")).toHaveLength(0);
  expect(selectReplies(data,"","","Possible duplicate")).toHaveLength(1);
  const brief=vendorBrief(result,"e1","Lunch","Pickup");
  expect(brief).toContain("2 people");
  expect(brief).toContain("veg — 2");
  expect(brief).toContain("possible duplicate");
  expect(brief).not.toMatch(/Private|Example Guest/);
});

test("overnight events warn on overlaps but permit consecutive events",()=>{
  const c=emptyContent("wedding","wedding-08");
  const event={id:"a",date:"2027-01-02",name:{en:"Welcome",ta:""},startTime:"23:30",endTime:"01:00",endsNextDay:true,venueId:null};
  c.ceremonies=[event,{...event,id:"b",date:"2027-01-03",startTime:"00:30",endTime:"02:00",endsNextDay:false}];
  c.languages=["en","ta"];
  const overlaps=()=>review(c,"2027-01-01").filter(s=>s.message.includes("Overlaps"));
  expect(overlaps()).toHaveLength(1);
  expect(overlaps()[0]?.index).toBe(1);
  expect(review(c,"2027-01-01").some(s=>s.message.includes("both languages"))).toBe(true);
  c.ceremonies[1]!.startTime="01:00";
  expect(overlaps()).toHaveLength(0);
});

test("Tamil itinerary uses the right day, location and opt-in alert across midnight",()=>{
  const c=emptyContent("wedding","wedding-10");
  c.names.ta="கார்த்திக் & ரம்யா";
  c.ceremonies=[{id:"night",name:{en:"Reception",ta:"வரவேற்பு"},date:"2028-12-31",startTime:"23:00",endTime:"00:30",endsNextDay:true,venueId:"v1"}];
  c.venues=[{id:"v1",name:{en:"Hall",ta:"அரங்கம்"},address:"Madurai",mapLink:"https://maps.example/venue"}];
  const events=agenda(c,"ta");
  expect(events[0]?.title).toBe(c.names.ta);
  expect(events[0]?.place).toBe("அரங்கம், Madurai");
  expect(events[0]?.map).toBe(c.venues[0]!.mapLink);
  const plain=calendar(events,"night");
  expect(plain).not.toContain("VALARM");
  const alert=calendar(events,"night",60);
  expect(alert).toContain("DTSTART:20281231T173000Z");
  expect(alert).toContain("DTEND:20281231T190000Z");
  expect(alert).toContain("TRIGGER:-PT60M");
  expect(alert.split("\r\n").every(line=>Buffer.byteLength(line)<=75)).toBe(true);
});

test("host share mode keeps the approved domain and escapes the slug",()=>{
  expect(invitationUrl("two families","palace","https://invitestudio-celebrate.vercel.app"))
    .toBe("https://invitestudio-celebrate.vercel.app/i/two%20families?view=palace");
});
