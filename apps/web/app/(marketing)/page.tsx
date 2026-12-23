import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {InvitationHero} from "@/components/marketing/InvitationHero";
import {Collections} from "@/components/marketing/Collections";
import {SiteFooter} from "@/components/marketing/SiteFooter";
export default function Landing(){
  return <><AnimatedHeader/><main id="main-content">
    <InvitationHero/>
    <Collections/>
  </main><SiteFooter/></>
}
