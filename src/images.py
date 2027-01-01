"""Draws banner, icon and profile pictures from the vector mark. Needs Playwright. Run after build.py.
share.png is a 1280 by 640 screenshot of the home page without the menu."""
import pathlib
from playwright.sync_api import sync_playwright
S=pathlib.Path(__file__).parent;R=S.parent;box=(S/'mark-box.txt').read_text();m=(S/'mark-inner.txt').read_text()
face='<g fill="INK"><rect width="133" height="418"/><rect x="274" width="133" height="418"/></g><path d="M17 610C118 733 288 733 390 610" fill="none" stroke="SMILE" stroke-width="115" stroke-linecap="round"/>'
def pic(bg,ink,smile,word):
    x=f'<svg viewBox="{box}" width="74%" fill="{ink}">{m.replace("#ff5a36",smile)}</svg>' if word else f'<svg viewBox="-42 0 490 760" height="60%">{face.replace("INK",ink).replace("SMILE",smile)}</svg>'
    return f'<style>*{{margin:0}}body{{width:1024px;height:1024px;display:grid;place-items:center;background:{bg}}}</style>{x}'
with sync_playwright() as p:
    b=p.chromium.launch()
    for h,out,t in((480,R.parent/'.github/profile/banner-orange.png',2),):
        g=b.new_page(viewport={'width':1280,'height':h},device_scale_factor=t);g.goto((S/'banner-built.html').as_uri());g.wait_for_timeout(800);g.screenshot(path=out)
    O=R/'brand';O.mkdir(exist_ok=True);W,K,C='#fff','#2a0f0a','#ff5a36'
    for n,a in(('logo-orange',(C,W,W,1)),('logo-white',(W,K,C,1)),('face-orange',(C,W,W,0)),('face-white',(W,K,C,0))):
        g=b.new_page(viewport={'width':1024,'height':1024});g.set_content(pic(*a));g.screenshot(path=O/f'{n}.png')
    b.close()
