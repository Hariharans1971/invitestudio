"use client";
import {useEffect,useState,useRef} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {ArrowUpRight,ChevronDown,Menu,X,Heart} from "lucide-react";
import {useAuth} from "@/providers/AuthProvider";

const links=[["/story","3D stories"],["/#sets","Card sets"],["/features","Features"],["/pricing","Pricing"]] as const;
export function AnimatedHeader(){
  const path=usePathname();
  const logged=useAuth().status==="authenticated";
  const [open,set]=useState("");
  const root=useRef<HTMLElement>(null);
  useEffect(()=>{
    const out=(e:Event)=>{if(!root.current?.contains(e.target as Node))set("")};
    document.addEventListener("pointerdown",out);
    document.addEventListener("focusin",out);
    return ()=>{document.removeEventListener("pointerdown",out);document.removeEventListener("focusin",out)};
  },[]);
  const account=<Link href={logged?"/dashboard":"/auth"}>{logged?"Dashboard":"Sign in"}</Link>;
  return <header className="inv-nav" ref={root} onKeyDown={e=>{
    if(e.key==="Escape"&&open){root.current?.querySelector<HTMLButtonElement>("[aria-expanded=true]")?.focus();set("")}
  }} onClick={e=>{if((e.target as Element).closest("a"))set("")}}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <div className="inv-fit">
      <Link className="inv-brand" href="/"><img alt="" width="39" height="38" src="/mark.svg"/>InviteStudio</Link>
      <nav aria-label="Main" className={open==="menu"?"is-open":""}>
        <div className="inv-picker"><button aria-expanded={open==="categories"} onClick={()=>set(open==="categories"?"":"categories")}>Templates <ChevronDown size={15}/></button>
        <Link className="inv-mobile" href="/showcase">Templates</Link>
        {open==="categories"&&<div className="inv-dropdown">
          <Link href="/showcase">All templates</Link>
          {["wedding","engagement","birthday","housewarming","baby-shower","anniversary","reception","festival","naming-ceremony","graduation"].map(cat=><Link href={"/showcase?occasion="+cat} key={cat}>{cat.replace("-"," ")}</Link>)}
          <Link href="/showcase?saved=1"><Heart size={16}/> Saved designs</Link>
        </div>}</div>
        {links.map(([href,label])=><Link key={href} href={href} aria-current={path===href?"page":undefined}>{label}</Link>)}
        <div className="inv-mobile">{account}</div>
      </nav>
      <div className="inv-actions">{account}
        <Link className="inv-primary" href={path==="/studio"?"/showcase":"/studio?template=wedding-08"}>{path==="/studio"?"All designs":"Create invite"} <ArrowUpRight size={17}/></Link>
        <button aria-label="Menu" aria-expanded={open==="menu"} onClick={()=>set(open==="menu"?"":"menu")}>{open==="menu"?<X/>:<Menu/>}</button>
      </div>
    </div>
  </header>
}
