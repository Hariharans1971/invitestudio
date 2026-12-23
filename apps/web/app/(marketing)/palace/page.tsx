import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {SiteFooter} from "@/components/marketing/SiteFooter";
import {ScrollEntranceDoors} from "@/components/marketing/ScrollEntranceDoors";
import {InvitationHero} from "@/components/marketing/InvitationHero";
export const metadata={title:"Palace entrance"};
export default function Palace(){
  return <><AnimatedHeader/><main id="main-content"><ScrollEntranceDoors><InvitationHero/></ScrollEntranceDoors></main><SiteFooter/></>
}
