import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {SiteFooter} from "@/components/marketing/SiteFooter";
import {EventTour} from "@/components/EventTour";
import Link from "next/link";
export const metadata={title:"Guest planning"};
export default function Planning(){
 return <><AnimatedHeader/><main id="main-content">
  <div className="house-page inv-fit"><h1>Plan for every <em>guest.</em></h1><p>Try a family reply, check meal quantities, then save a personal schedule. The example below uses sample data.</p>
    <Link href="/dashboard" className="inv-primary">Manage my events</Link></div>
  <EventTour/>
 </main><SiteFooter/></>
}
