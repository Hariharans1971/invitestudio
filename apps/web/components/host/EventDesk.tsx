"use client";
import {invitationUrl,type View} from "@/lib/invite-link";
import {Plan} from "./Plan";
import Link from "next/link";
import {useEffect,useState,type PointerEvent} from "react";
import {api,type InvitationSummary as Invitation} from "@/lib/api";
import {colors,design,linesOf,styles} from "@/lib/press";
import {PressCanvas} from "@/components/card/PressCanvas";
import {Specimen,starters} from "@/components/PressLibrary";
import {dateLabel,sample,sampleCounts,sampleTasks,summary,type Counts,type Tasks} from "./event-data";

function EventArt({inv}:{inv:Invitation}){
  const [back,flip]=useState(false);
  const c=inv.content;
  if(!c)return <p>Open the invitation to see its design</p>;
  const {templateId,paletteId}=c.appearance;
  const photo=c.photos.find(p=>p.role==="hero")??c.photos[0];
  function tilt(e:PointerEvent<HTMLButtonElement>){
    if(e.pointerType!=="mouse"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const r=e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--pitch",((.5-(e.clientY-r.top)/r.height)*17)+"deg");
    e.currentTarget.style.setProperty("--yaw",((e.clientX-r.left)/r.width-.5)*20+"deg");
  }
  return <button className="ed-card" aria-label={back?"Show invitation":"Flip to schedule"} aria-pressed={back}
    onPointerMove={tilt} onPointerLeave={e=>{e.currentTarget.style.removeProperty("--pitch");e.currentTarget.style.removeProperty("--yaw")}}
    onClick={()=>flip(!back)}>
    <span className="ed-tilt"><span className="ed-turn">
      <span className="ed-face" aria-hidden={back}>
        <PressCanvas typography={c.appearance.typographyId} id={templateId} ink={colors(templateId,paletteId)} lines={linesOf(c,c.languages[0]??"en")} src={photo?.storageKey?"/api/media/"+photo.storageKey:undefined}/>
      </span>
      <span className="ed-back" aria-hidden={!back}><b>Schedule</b>
        {c.ceremonies.length?c.ceremonies.map(item=><span key={item.id}>{item.name.en||item.name.ta||"Event"}<br/>{dateLabel(item.date)} {item.startTime}</span>):"Add dates in the editor"}
      </span>
    </span></span>
    <span className="ed-caption">{back?"Show card":"Flip for schedule"} ↻</span>
  </button>
}

function Numbers({data,title}:{data:Counts;title:string}){
  const [message,setMessage]=useState("");
  const [show,setShow]=useState(false);
  const duplicates=data.submissions.filter(x=>x.possibleDuplicate).length;
  async function copy(){
    try{await navigator.clipboard.writeText(summary(title,data));setMessage("Counts copied without guest names")}
    catch{setShow(true)}
  }
  return <>
    <div className="ed-numbers">
      <div><strong>{data.totalAttendees}</strong>People attending</div>
      <div><strong>{data.submissionCount}</strong>RSVP replies</div>
    </div>
    <div className="ed-bars">
      {data.ceremonies.map(c=>{
        const count=data.perCeremony[c.id]??0;
        return <div key={c.id}><div className="ed-line"><span>{c.name||"Event"}</span><b>{count}</b></div>
          <div className="ed-bar" aria-hidden><i style={{width:Math.min(100,100*count/Math.max(1,data.totalAttendees))+"%"}}/></div>
        </div>
      })}
    </div>
    {data.ceremonies.length>1&&<p className="ed-note">One person can attend several events</p>}
    <p>Stay requests <b>{data.accommodationCount??0}</b> &nbsp; Pickup requests <b>{data.transportCount??0}</b></p>
    {duplicates>0&&<p role="status">Review {duplicates} possible duplicate replies before sharing counts</p>}
    <button className="ed-btn" onClick={copy}>Copy counts for vendors</button>
    {message&&<p role="status">{message}</p>}
    {show&&<textarea readOnly aria-label="Attendance summary" value={summary(title,data)} onFocus={e=>e.target.select()}/>}
  </>
}

function Checklist({id,demo}:{id:string;demo:boolean}){
  const [tasks,set]=useState<Tasks|null>(demo?sampleTasks:null);
  const [value,change]=useState("");
  const [busy,lock]=useState(false);
  const [error,fail]=useState("");
  const [retry,again]=useState(0);
  useEffect(()=>{
    if(demo)return;
    let active=true;
    api.tasks(id).then(r=>{if(active)set(r.tasks)}).catch(()=>{if(active)fail("Could not load tasks")});
    return ()=>{active=false};
  },[id,demo,retry]);
  async function save(item?:Tasks[number]){
    if(!tasks||busy||(!item&&!value.trim()))return;
    lock(true);fail("");
    try{
      if(item){
        const updated=demo?{...item,done:!item.done}:(await api.patchTask(id,item.id,{done:!item.done})).task;
        set(tasks.map(t=>t.id===item.id?updated:t));
      }else{
        const added=demo?{id:String(Date.now()),title:value.trim(),category:"general",done:false}:(await api.createTask(id,value.trim())).task;
        set([...tasks,added]);change("");
      }
    }catch{fail("Task could not be saved - try again")}finally{lock(false)}
  }
  return <section className="ed-panel ed-tasks">
    <div className="ed-line"><h2>Checklist</h2>{tasks&&<b>{tasks.filter(t=>t.done).length} / {tasks.length}</b>}</div>
    {error&&<p role="alert">{error} {!tasks&&<button onClick={()=>{fail("");again(retry+1)}}>Retry</button>}</p>}
    {tasks?<><form onSubmit={ev=>{ev.preventDefault();void save()}}>
      <input aria-label="New task" value={value} disabled={busy} maxLength={100} placeholder="Add a task" onChange={e=>change(e.target.value)}/>
      <button className="ed-btn" disabled={busy||!value.trim()}>Add</button>
    </form>
    <div className="ed-checks">{tasks.map(t=><label key={t.id}>
      <input type="checkbox" checked={t.done} disabled={busy} onChange={()=>void save(t)}/><span>{t.title}</span>
    </label>)}</div>
    {!tasks.length&&<><p className="ed-note">Suggested tasks</p>
      {["Confirm venue directions","Check catering numbers","Arrange guest pickup"].map(t=><button key={t} className="ed-suggest" onClick={()=>change(t)}>+ {t}</button>)}</>}
    </>:!error&&<p>Loading checklist…</p>}
  </section>
}

function FocusEvent({item,demo}:{item:Invitation;demo:boolean}){
  const [inv,set]=useState(item);
  const [counts,show]=useState<Counts|null>(demo?sampleCounts:null);
  const [failed,fail]=useState(false);
  const [loading,spin]=useState(false);
  const [version,refresh]=useState(0);
  const [notice,tell]=useState("");
  useEffect(()=>{
    if(demo)return;
    let active=true;spin(true);fail(false);
    api.getInvitation(item.id).then(r=>{if(active)set(r.invitation)}).catch(()=>{if(active)set(item)});
    api.responses(item.id).then(data=>{if(active)show(data)}).catch(()=>{if(active)fail(true)}).finally(()=>{if(active)spin(false)});
    return ()=>{active=false};
  },[item.id,version,demo]);
  const c=inv.content;
  const first=c?.ceremonies[0];
  const venue=c?.venues.find(v=>v.id===first?.venueId);
  const title=inv.title||c?.names.en||c?.names.ta||"Untitled invitation";
  const live=inv.status==="published"&&!!inv.slug;
  const path="/i/"+encodeURIComponent(inv.slug||"");
  const detail="/dashboard/invitations/"+inv.id;
  async function copyLink(view:View){
    if(!live||!inv.slug)return;
    const url=invitationUrl(inv.slug,view,window.location.origin);
    try{await navigator.clipboard.writeText(url);tell("Link copied - "+view+" first, both included")}
    catch{window.prompt("Copy invitation link",url)}
  }
  return <div className="ed-focus">
    <section className="ed-stage">
      <div className="ed-info">
        <span className="ed-badge">{inv.status}</span>
        <h2>{title}</h2>
        <p>{dateLabel(first?.date)||"Date to be set"}{first?.startTime&&" - "+first.startTime}</p>
        {venue&&<p>{venue.name.en||venue.name.ta||venue.address}</p>}
        <div className="ed-actions">
          {demo?<Link className="ed-btn" href="/studio?template=birthday-02">Try this design</Link>:<>
            <Link className="ed-btn" href={detail}>Manage event</Link>
            <Link className="ed-btn ed-outline" href={"/create?invitation="+inv.id}>Edit card</Link>
            {live&&<Link className="ed-link" href={path}>Guest view ↗</Link>}
            {live&&<><button className="ed-link" onClick={()=>copyLink("card")}>Copy card link</button>
            <button className="ed-link" onClick={()=>copyLink("video")}>Copy video link</button>
            <Link className="ed-link" href={detail+"#share"}>Share & QR</Link></>}
          </>}
        </div>
        {notice&&<span role="status">{notice}</span>}
      </div>
      {c?<EventArt inv={inv}/>:<div className="ed-loading">{loading?"Loading design…":"Design unavailable"}</div>}
    </section>
    <section className="ed-panel">
      <div className="ed-line"><h2>Attendance</h2>{!demo&&<button className="ed-link" onClick={()=>refresh(version+1)} disabled={loading}>{loading?"Updating…":"Refresh"}</button>}</div>
      {failed?<p role="alert">Could not load replies. Refresh to retry.</p>:counts?<Numbers data={counts} title={title}/>:<p>Loading replies…</p>}
      {!demo&&counts&&counts.submissionCount>0&&<a className="ed-link" href={api.responsesCsvUrl(inv.id)}>Guest CSV ↓</a>}
    </section>
    <Checklist id={inv.id} demo={demo}/>
    {counts&&!failed&&<Plan data={counts} id={inv.id} demo={demo}/>}
  </div>
}

function Shelf(){
  const [offset,turn]=useState(0);
  return <section className="ed-shelf">
    <div className="ed-line"><h2>Start with a design</h2>
      <div className="ed-switch"><Link className="ed-link" href="/showcase">All templates</Link>
        <button aria-label="Previous designs" onClick={()=>turn((offset+starters.length-3)%starters.length)}>←</button>
        <button aria-label="Next designs" onClick={()=>turn((offset+3)%starters.length)}>→</button>
      </div>
    </div>
    <div className="ed-strip" key={offset}>{[...starters.slice(offset),...starters.slice(0,offset)].slice(0,6).map(t=>
      <Link href={"/studio?template="+t.id} key={t.id}><Specimen {...t}/><strong>{styles[design(t.id)]}</strong><span>{t.category}</span></Link>
    )}</div>
  </section>
}

export function EventDesk({demo=false}:{demo?:boolean}){
  const [list,set]=useState<Invitation[]|null>(demo?[sample()]:null);
  const [error,fail]=useState(false);
  const [filter,choose]=useState("all");
  const [q,search]=useState("");
  const [selected,pick]=useState("");
  const [retry,again]=useState(0);
  useEffect(()=>{
    if(demo)return;
    let active=true;
    api.listInvitations().then(r=>{if(active)set([...r.invitations].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)))}).catch(()=>{if(active)fail(true)});
    return ()=>{active=false};
  },[retry,demo]);
  const rows=(list??[]).filter(t=>(filter==="all"||t.status===filter)&&(t.title+" "+t.category).toLowerCase().includes(q.trim().toLowerCase()));
  const current=rows.find(r=>r.id===selected)??rows[0];
  return <main className="event-desk">
    {demo&&<p className="ed-sample">Sample data - changes last until you leave this page <Link href="/dashboard">Open my dashboard →</Link></p>}
    <div className="ed-line ed-head"><h1>My invitations</h1>
      <input type="search" value={q} placeholder="Search invitations" aria-label="Search invitations" onChange={e=>search(e.target.value)}/>
    </div>
    {error?<p role="alert">Could not load invitations <button className="ed-link" onClick={()=>{fail(false);again(retry+1)}}>Retry</button></p>:!list?<p>Loading invitations…</p>:<>
      <div className="ed-line ed-controls">
        <nav aria-label="Status filter">{["all","draft","published","unpublished","expired"].map(s=>
          <button key={s} aria-pressed={filter===s} onClick={()=>choose(s)}>{s} <b>{list.filter(i=>s==="all"||i.status===s).length}</b></button>)}
        </nav>
        {rows.length>1&&<select value={current?.id} aria-label="Choose invitation" onChange={e=>pick(e.target.value)}>
          {rows.map(i=><option key={i.id} value={i.id}>{i.title||"Untitled invitation"} - {dateLabel(i.updatedAt)}</option>)}
        </select>}
      </div>
      {current?<FocusEvent key={current.id} item={current} demo={demo}/>:list.length?
        <p className="ed-blank">No invitations match your filters <button className="ed-link" onClick={()=>{search("");choose("all")}}>Clear filters</button></p>:
        <div className="ed-blank"><h2>Make your first invitation</h2><p>Choose a card below and type directly on the design</p></div>}
      {rows.length>1&&<details className="ed-list"><summary>View all {rows.length} invitations</summary>{rows.map(i=>
        <Link key={i.id} href={"/dashboard/invitations/"+i.id}>{i.title||"Untitled invitation"} <span>{i.status}</span></Link>)}</details>}
    </>}
    <Shelf/>
  </main>
}