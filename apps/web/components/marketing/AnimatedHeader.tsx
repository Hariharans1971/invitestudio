"use client";
import {useEffect,useState,useRef} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {Menu,X,Heart,UserRound,ChevronDown} from "lucide-react";
import {AnimatePresence,motion,useReducedMotion} from "motion/react";
import {useAuth} from "@/providers/AuthProvider";

const links=[["/showcase","Templates"],["/sets","Card sets"],["/story","3D stories"],["/planning","Guest planning"],["/pricing","Pricing"]] as const;
export function AnimatedHeader(){
  const path=usePathname();
  const {status,user,signOut}=useAuth();
  const logged=status==="authenticated";
  const [open,set]=useState("");
  const root=useRef<HTMLElement>(null);
  const reduced=useReducedMotion();
  useEffect(()=>{
    const out=(e:Event)=>{if(!root.current?.contains(e.target as Node))set("")};
    document.addEventListener("pointerdown",out);
    document.addEventListener("focusin",out);
    return ()=>{document.removeEventListener("pointerdown",out);document.removeEventListener("focusin",out)};
  },[]);
  return <header className="inv-nav house-header" ref={root} onKeyDown={e=>{
    if(e.key==="Escape"&&open){root.current?.querySelector<HTMLButtonElement>("[aria-expanded=true]")?.focus();set("")}
  }} onClick={e=>{if((e.target as Element).closest("a"))set("")}}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <div className="inv-fit">
      <Link className="inv-brand" href="/"><img alt="" width="39" height="38" src="/mark.svg"/>InviteStudio</Link>
      <nav id="house-navigation" aria-label="Main" className={open==="menu"?"is-open":""}>
        {links.map(([href,label])=><Link key={href} href={href} aria-current={path===href?"page":undefined}>{label}</Link>)}
        <Link className="inv-mobile" href="/showcase?saved=1">Saved designs</Link>
        <Link className="inv-mobile" href="/studio?template=wedding-08">Create invitation</Link>
        {logged?<button className="inv-mobile" onClick={()=>void signOut()}>Sign out</button>:<Link href="/auth?mode=signup" className="inv-mobile">Create account</Link>}
      </nav>
      <div className="inv-actions">
        <Link href="/showcase?saved=1" aria-label="Saved designs" className="heart-nav"><Heart size={19}/></Link>
        {logged?<div className="profile-menu">
          <button aria-label="Account menu" aria-expanded={open==="profile"} onClick={()=>set(open==="profile"?"":"profile")}><UserRound size={18}/><ChevronDown size={14}/></button>
          <AnimatePresence>{open==="profile"&&<motion.div className="inv-dropdown" initial={{opacity:0,y:reduced?0:-10}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
            <strong>{user?.name||user?.email}</strong>
            <Link href="/dashboard">My events</Link><Link href="/dashboard/drafts">Cloud drafts</Link><Link href="/dashboard/settings">Account settings</Link>
            <button onClick={()=>void signOut()}>Sign out</button>
          </motion.div>}</AnimatePresence>
        </div>:<Link className="house-login" href="/auth">Sign in</Link>}
        <Link className="inv-primary" href={logged?"/dashboard":"/auth?mode=signup"}>{logged?"Dashboard":<>Sign up<span> free</span></>}</Link>
        <button aria-label="Menu" aria-controls="house-navigation" aria-expanded={open==="menu"} onClick={()=>set(open==="menu"?"":"menu")}>{open==="menu"?<X/>:<Menu/>}</button>
      </div>
    </div>
  </header>
}
