import {EventTour} from "@/components/EventTour";
import Link from "next/link";
import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {ScrollEntranceDoors} from "@/components/marketing/ScrollEntranceDoors";
import {SiteFooter} from "@/components/marketing/SiteFooter";
import {Library,Specimen} from "@/components/PressLibrary";

export default function Landing(){
  return <><AnimatedHeader/><main id="main-content">
    <ScrollEntranceDoors>
      <section className="press-hero">
        <div><h1>Invite everyone</h1>
        <p>Design a card for free, share one link and count guests for each event</p>
        <Link className="press-cta" href="/studio">Make a free card</Link>
        <Link className="press-more" href="/story">Watch a 3D story</Link>
        <a className="press-more" href="#templates">Explore templates</a></div>
        <div className="press-fan">
          {["engagement-05","wedding-07","birthday-03"].map(id=><Link key={id} href={"/studio?template="+id} aria-label={"Edit "+id.split("-")[0]+" invitation"}><Specimen id={id} category={id.split("-")[0]!}/></Link>)}
        </div>
      </section>
    </ScrollEntranceDoors>
    <Library home/>
    <EventTour/>
  </main><SiteFooter/></>
}