"use client";
import {useState,type ReactNode} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useAuth} from "@/providers/AuthProvider";

const groups=[
  ["Library",[
    ["/dashboard","Dashboard","M3 3h7v8H3z M14 3h7v4h-7z M3 15h7v6H3z M14 11h7v10h-7z"],
    ["/dashboard/drafts","Drafts","M4 21l1-5L17 4a2 2 0 014 4L9 20z M15 6l4 4"],
    ["/dashboard/published","Published","M2 5h20v14H2z M2 5l10 8 10-8"],
    ["/templates","Templates","M4 4h7v16H4z M15 4h5v16h-5z"]
  ]],
  ["Planning",[
    ["/dashboard/guests","Guests","M3 21v-2a6 6 0 0112 0v2 M9 4a4 4 0 100 8 4 4 0 000-8 M16 5a4 4 0 010 7 M17 15q4 0 4 6"],
    ["/dashboard/analytics","RSVP analytics","M4 3v18h17 M9 16v-4 M14 16V5 M19 16V9"]
  ]],
  ["Account",[
    ["/dashboard/orders","Orders & invoices","M5 3h14v18l-3-2-4 2-4-2-3 2z M9 8h6 M9 13h4"],
    ["/dashboard/settings","Settings","M3 6h4m4 0h10M3 18h9m4 0h5M7 4h4v4H7zM12 16h4v4h-4z"]
  ]]
] as const;

export function HostWorkspaceShell({children,demo=false}:{children:ReactNode;demo?:boolean}){
  const path=usePathname();
  const {user,signOut}=useAuth();
  const [open,toggle]=useState(false);
  const current=demo?"/dashboard":path;
  const compact=path.startsWith("/create")||path.startsWith("/checkout/");
  return <div className="event-shell">
    <header className="event-top">
      {compact?<Link href="/dashboard">← Dashboard</Link>:<button className="event-toggle" aria-controls="event-nav" aria-expanded={open} onClick={()=>toggle(!open)}>Menu</button>}
      <Link href={demo?"/":"/dashboard"} className="event-word">Invite<span>Studio</span></Link>
      <div className="event-account">
        {demo?<strong>Sample workspace</strong>:<span>{user?.email}</span>}
        {compact?<><Link href="/templates">Templates</Link><Link href="/dashboard/orders">Orders</Link></>:
          <Link className="event-primary" href={demo?"/studio":"/create"}>{demo?"Free studio":"+ Create invitation"}</Link>}
        {!demo&&<button onClick={()=>void signOut("/")}>Sign out</button>}
      </div>
    </header>
    {compact?children:<div className="event-shell-grid">
      <nav className="event-sidebar" id="event-nav" data-open={open} aria-label="Workspace navigation">
        {groups.map(([group,items])=><div key={group}>
          <p>{group}</p>
          {items.map(([href,title,icon])=><Link key={href} href={demo&&href==="/dashboard"?"/workspace-demo":demo&&href==="/templates"?"/showcase":href}
            aria-current={current===href?"page":undefined} onClick={()=>toggle(false)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={icon}/></svg>{title}
          </Link>)}
        </div>)}
        {!demo&&user?.is_admin&&<Link href="/admin">Admin console</Link>}
        <div className="event-bottom">
          <Link href="/studio">Free card studio ↗</Link>
          <Link href="/">Public website ↗</Link>
          {!demo&&<button className="event-toggle" onClick={()=>void signOut("/")}>Sign out</button>}
        </div>
      </nav>
      <div className="event-main">{children}</div>
    </div>}
  </div>
}