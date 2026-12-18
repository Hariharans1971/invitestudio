import {EventDesk} from "@/components/host/EventDesk";
import {HostWorkspaceShell} from "@/components/host/HostWorkspaceShell";
export const metadata={title:"Sample workspace",robots:{index:false,follow:false}};
export default function Demo(){
  return <HostWorkspaceShell demo><EventDesk demo/></HostWorkspaceShell>;
}
