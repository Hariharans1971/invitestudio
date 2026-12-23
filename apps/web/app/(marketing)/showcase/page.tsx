import {Library} from "@/components/PressLibrary";
import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {SiteFooter} from "@/components/marketing/SiteFooter";
export default async function Showcase({searchParams}:{searchParams:Promise<{occasion?:string;saved?:string}>}){
  const {occasion,saved}=await searchParams;
  return <><AnimatedHeader/><main id="main-content"><Library key={occasion||saved||"all"} initial={occasion} favorites={saved==="1"}/></main><SiteFooter/></>
}
