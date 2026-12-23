import {InvitationSets} from "@/components/InvitationSets";
import {ScrollEntranceDoors} from "@/components/marketing/ScrollEntranceDoors";
import {EventTour} from "@/components/EventTour";
import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {InvitationHero} from "@/components/marketing/InvitationHero";
import {SiteFooter} from "@/components/marketing/SiteFooter";
import {Library} from "@/components/PressLibrary";

export default function Landing(){
  return <><AnimatedHeader/><main id="main-content">
    <ScrollEntranceDoors><InvitationHero/></ScrollEntranceDoors>
    <Library home/>
    <InvitationSets/>
    <EventTour/>
  </main><SiteFooter/></>
}
