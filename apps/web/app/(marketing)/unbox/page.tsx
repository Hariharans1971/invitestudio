import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {Showroom} from "@/components/unbox/Showroom";
export const metadata={title:"Open a 3D invitation"};
export default async function Unbox({searchParams}:{searchParams:Promise<{template?:string}>}){
 const {template}=await searchParams;
 return <><AnimatedHeader/><Showroom initial={template||"wedding-08"}/></>
}
