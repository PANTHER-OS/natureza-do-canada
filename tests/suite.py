"""Regression suite for the public build (site2), run before every publish. Chromium desktop+phone and WebKit (Safari engine) phone."""
import asyncio,sys,json
from playwright.async_api import async_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8780/natureza-do-canada/'
GL=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
NOISE=('wikipedia','wikimedia','Failed to load resource','fonts.g','open-meteo','Access-Control-Allow-Origin','access control checks')  # outside services blocked or rate-limited in the test sandbox
fails=[]
def check(name,ok,info=''):
    print(('PASS ' if ok else 'FAIL ')+name+(' — '+str(info) if info and not ok else ''));
    if not ok: fails.append(name)
async def run(p,engine,mobile):
    tag=f'{engine}/{"phone" if mobile else "desktop"}'
    br=await (p.webkit.launch() if engine=='webkit' else p.chromium.launch(args=GL))
    ctx=await br.new_context(**({'viewport':{'width':390,'height':760},'device_scale_factor':3,'is_mobile':True,'has_touch':True} if mobile else {'viewport':{'width':1300,'height':820}}))
    pg=await ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:any(n in str(e) for n in NOISE) or errs.append('PAGEERROR '+str(e)[:200]))
    pg.on('console',lambda m:m.type=='error' and not any(n in m.text for n in NOISE) and errs.append(m.text[:200]))
    await pg.goto(B)
    try: await pg.wait_for_function("window.__mlMap&&__mlMap.getLayer('pl-clu')&&__mlMap.queryRenderedFeatures({layers:['pl-clu']}).length>0",timeout=30000)
    except Exception: pass
    st=await pg.evaluate("({map:!!document.querySelector('.maplibregl-canvas'),pins:!!(window.__mlMap&&__mlMap.getLayer('pl-pin')),clu:window.__mlMap?__mlMap.queryRenderedFeatures({layers:['pl-clu']}).length:0,splash:document.querySelector('#splash').classList.contains('out')})")
    check(f'{tag} map+pins+clusters load',st['map'] and st['pins'] and st['clu']>0 and st['splash'],st)
    # deep link and title
    await pg.goto(B+'en/place/peyto-lake/');await pg.wait_for_timeout(8000)
    r=await pg.evaluate("[location.pathname,document.title,document.documentElement.lang,__mlMap&&__mlMap.queryRenderedFeatures({layers:['pl-sel']}).length]")
    check(f'{tag} deep link opens place',r[0].endswith('/en/place/peyto-lake/') and r[1].startswith('Peyto Lake') and r[3]>=1,r)
    # language switch keeps the place, changes the address
    for l,seg,word in [('fr','/fr/lieu/peyto-lake/','Lac Peyto'),('es','/es/lugar/peyto-lake/','Lago Peyto'),('pt','/lugar/peyto-lake/','Lago Peyto')]:
        await pg.evaluate(f"document.querySelector('#lang [data-l={l}]').click()");await pg.wait_for_timeout(500)
        r=await pg.evaluate("[location.pathname,document.title,(()=>{const h=document.querySelector('#t-title');return h.scrollWidth<=h.clientWidth+1})()]")
        check(f'{tag} switch to {l}',r[0].endswith(seg) and r[1].startswith(word) and r[2],r)
    # back button returns to the list
    await pg.go_back();await pg.wait_for_timeout(1200)
    r=await pg.evaluate("[location.pathname,document.querySelectorAll('.row').length]")
    check(f'{tag} back button',r[1]>5 or 'peyto' not in r[0],r)
    # sheet must not move when the language switcher is touched (phone)
    if mobile:
        y0=await pg.evaluate("getComputedStyle(document.querySelector('#sheet')).getPropertyValue('--y')")
        bx=await pg.evaluate("(()=>{const r=document.querySelector('#lang').getBoundingClientRect();return [r.left+2,r.top+r.height/2]})()")
        await pg.mouse.move(bx[0],bx[1]);await pg.mouse.down();await pg.mouse.move(bx[0]+1,bx[1]-14,steps=4);await pg.mouse.up();await pg.wait_for_timeout(500)
        y1=await pg.evaluate("getComputedStyle(document.querySelector('#sheet')).getPropertyValue('--y')")
        check(f'{tag} sheet ignores language switcher drags',y0==y1,(y0,y1))
    # trip shows numbered stops
    await pg.goto(B+'roteiro/rockies/');await pg.wait_for_timeout(8000)
    r=await pg.evaluate("[__mlMap.queryRenderedFeatures({layers:['stop-dot']}).length,__mlMap.getLayoutProperty('pl-pin','visibility')]")
    check(f'{tag} trip stops',r[0]>=8 and r[1]=='none',r)
    check(f'{tag} no script errors',not errs,errs[:3])
    await br.close()
async def main():
    async with async_playwright() as p:
        for eng,mob in [('chromium',False),('chromium',True),('webkit',True)]:
            try: await run(p,eng,mob)
            except Exception as e: check(f'{eng} run',False,str(e)[:200])
    print('\nRESULT:', 'ALL PASS' if not fails else f'{len(fails)} FAILED: {fails}')
    sys.exit(1 if fails else 0)
asyncio.run(main())
