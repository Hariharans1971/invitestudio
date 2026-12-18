import Link from "next/link";
import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {ScrollEntranceDoors} from "@/components/marketing/ScrollEntranceDoors";
import {SiteFooter} from "@/components/marketing/SiteFooter";
import {Library,Specimen} from "@/components/PressLibrary";

export default function Landing(){
  return <><AnimatedHeader/><main id="main-content">
    <ScrollEntranceDoors>
      <section className="press-hero">
        <div><h1>Make it yours</h1>
        <p>Choose a photo or illustration, add your details and download your invitation free</p>
        <Link className="press-cta" href="/studio">Make a free card</Link>
        <a className="press-more" href="#templates">Explore templates</a></div>
        <div className="press-fan">
          {["housewarming-03","wedding-05","birthday-04"].map(id=><Link key={id} href={"/studio?template="+id} aria-label={"Edit "+id.split("-")[0]+" invitation"}><Specimen id={id} category={id.split("-")[0]!}/></Link>)}
        </div>
      </section>
    </ScrollEntranceDoors>
    <Library home/>
    <section className="press-live"><div><h2>One family, different plans?</h2>
      <p>Four coming to dinner and two to the ceremony? Collect both counts in one reply and keep directions and timings on the same link</p></div>
      <Link href="/workspace-demo">Try the host dashboard →</Link></section>
  </main><SiteFooter/></>
}