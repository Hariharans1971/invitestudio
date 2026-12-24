export type View="card"|"video"|"palace"|"dusk"|"envelope";
export function invitationUrl(slug:string,view:View,origin:string){
  const base=new URL(origin);
  // Prefer our public alias over a protected deployment-specific preview.
  if(/^invitestudio(?:-web)?-.+-hariharansuresh1971-projects\.vercel\.app$/.test(base.hostname))
    base.hostname="invitestudio-in.vercel.app";
  const url=new URL("/i/"+encodeURIComponent(slug),base.origin);
  url.searchParams.set("view",view);
  return url.href;
}
export async function shareLink(url:string,title:string){
  try{
    if(navigator.share){await navigator.share({url,title});return ""}
    await navigator.clipboard.writeText(url);
    return "Link copied";
  }catch(e){
    if((e as Error).name==="AbortError")return "";
    window.prompt("Copy invitation link",url);
    return "";
  }
}