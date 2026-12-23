import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {SiteFooter} from "@/components/marketing/SiteFooter";
import {InvitationSets} from "@/components/InvitationSets";
export const metadata={title:"Matching card sets"};
export default function Sets(){
  return <><AnimatedHeader/><main id="main-content"><h1 className="sr-only">Matching invitation sets</h1><InvitationSets/></main><SiteFooter/></>
}
