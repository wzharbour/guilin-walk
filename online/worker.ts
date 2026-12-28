import {env} from "cloudflare:workers";
import {campus} from "./campus.mjs";
import shell from "./home.html?raw";
export default {
  async fetch(request: Request) {
    const url=new URL(request.url);
    if(url.pathname==="/api/campus")return campus(request,env.DB);
    if(url.pathname!=="/"&&url.pathname!=="/index.html"){
      if(env.ASSETS)return env.ASSETS.fetch(request);
      return new Response("未找到资源",{status:404})
    }
    if(request.method!=="GET"&&request.method!=="HEAD")return new Response(null,{status:405});
    return new Response(request.method==="HEAD"?null:shell,{
      headers:{
        "Content-Type":"text/html; charset=utf-8",
        "Cache-Control":"no-cache, must-revalidate",
        "Referrer-Policy":"no-referrer",
        "Permissions-Policy":"camera=(), microphone=(), geolocation=(), payment=(), usb=()",
        "X-Content-Type-Options":"nosniff",
        "Content-Security-Policy":"default-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; script-src 'self' 'sha256-6p13ug9Y/2TWPZMF0aIT0xv2TqxNkp62hhuZFDN2uAM='; style-src 'self' 'unsafe-inline'; connect-src 'self' blob:; img-src 'self' data: blob:; worker-src 'self' blob:"
      }
    })
  }
}
