# Real-browser load test: visit every lesson of the given subject prefix, open every card, click every button once, collect page errors.
import os, asyncio, http.server, threading, functools, sys
from playwright.async_api import async_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MJ=os.path.join(os.path.dirname(os.path.abspath(__file__)),"node_modules/mathjax-full/es5/tex-svg.js")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Q, directory=root)); PORT=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
pref=sys.argv[1] if len(sys.argv)>1 else "fdtd-"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        pg=await b.new_page(viewport={"width":1400,"height":1000}); cur=["start"]
        pg.on("pageerror",lambda e: errs.append((cur[0],str(e)[:200])))
        await pg.route("**/mathjax/3.2.2/es5/**", lambda r: r.fulfill(path=MJ.replace("tex-svg.js","")+r.request.url.split("/es5/")[1], content_type="application/javascript"))
        await pg.route("https://fonts.googleapis.com/**", lambda r: r.abort())
        await pg.goto(f"http://127.0.0.1:{PORT}/"); await pg.wait_for_timeout(800)
        ids=await pg.evaluate(f"LIBRARY.flatMap(s=>s.groups).flatMap(g=>g.lessons).map(l=>l.id).filter(i=>i.startsWith('{pref}'))")
        n=0
        for lid in ids:
            await pg.goto(f"http://127.0.0.1:{PORT}/#{lid}"); await pg.wait_for_timeout(500)
            nc=await pg.evaluate("document.querySelectorAll('#tabs button').length")
            for ci in range(nc):
                cur[0]=f"{lid} card {ci+1}"
                await pg.evaluate(f"document.querySelectorAll('#tabs button')[{ci}].click()"); await pg.wait_for_timeout(250)
                nb=await pg.evaluate("document.querySelectorAll('#ctl button').length")
                for bi in range(nb):
                    await pg.evaluate(f"(()=>{{const b=document.querySelectorAll('#ctl button')[{bi}]; if(b) b.click();}})()"); await pg.wait_for_timeout(120)
                await pg.evaluate("document.querySelectorAll('#ctl input[type=range]').forEach(r=>{r.value=r.max;r.dispatchEvent(new Event('input'))})"); await pg.wait_for_timeout(150)
                await pg.evaluate("document.querySelectorAll('#ctl input[type=range]').forEach(r=>{r.value=r.min;r.dispatchEvent(new Event('input'))})"); await pg.wait_for_timeout(150)
                n+=1
            nxt=await pg.evaluate("[...document.querySelectorAll('.nav2 a')].map(a=>a.getAttribute('href')).join(' ')")
            print(lid, nc, "cards | nav:", nxt)
        print("cards visited",n,"errors",len(errs))
        for e in errs[:30]: print(e)
        await b.close()
asyncio.run(main())
