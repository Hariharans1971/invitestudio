import {EventTour} from "@/components/EventTour";
import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {InvitationHero} from "@/components/marketing/InvitationHero";
import {SiteFooter} from "@/components/marketing/SiteFooter";
import {Library} from "@/components/PressLibrary";

export default function Landing(){
  return <><AnimatedHeader/><main id="main-content">
    <InvitationHero/>
    <Library home/>
    <EventTour/>
  </main><SiteFooter/></>
}
