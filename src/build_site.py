"""Build the public site: shared assets + one pre-rendered page per place/trip/ecozone/province and language.

Output: site2/ (deployed as the GitHub Pages root of panther-os/natureza-do-canada).
"""
import json, re, os, shutil, hashlib, html, subprocess, unicodedata, base64, math

SITE = 'https://panther-os.github.io/natureza-do-canada/'   # change when the own domain is bought
BASE = '/natureza-do-canada/'                               # path part of SITE
OUT = 'site2'
LANGS = ['pt', 'en', 'es', 'fr']
LI = {l: i for i, l in enumerate(LANGS)}
LP = {'pt': '', 'en': 'en/', 'es': 'es/', 'fr': 'fr/'}
SEG = {'pt': dict(p='lugar', r='roteiro', e='ecozona', v='provincia'), 'en': dict(p='place', r='trip', e='ecozone', v='province'),
       'es': dict(p='lugar', r='ruta', e='ecozona', v='provincia'), 'fr': dict(p='lieu', r='itineraire', e='ecozone', v='province')}
HTML_LANG = {'pt': 'pt-BR', 'en': 'en', 'es': 'es', 'fr': 'fr-CA'}
OG_LOCALE = {'pt': 'pt_BR', 'en': 'en_CA', 'es': 'es_ES', 'fr': 'fr_CA'}

def esc(s): return html.escape(str(s or ''), quote=True)
def slugify(s):
    s = unicodedata.normalize('NFD', str(s)); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = s.lower().replace('&', ' and '); s = re.sub(r'[^a-z0-9]+', '-', s); return s.strip('-')

# ---------- shared constants straight from the app's own JS (single source of truth) ----------
C = json.loads(subprocess.check_output(['node', '-e', r"""
const fs=require('fs');const src=fs.readFileSync('consts.js','utf8');
const o=new Function(src+';return {PROV,CAT,ECO}')();console.log(JSON.stringify(o))"""]).decode())
PROV, CAT, ECO = C['PROV'], C['CAT'], C['ECO']
D = json.load(open('data.json'))
PL, RT = D['places'], D['routes']
PH = json.load(open('photos.json')) if os.path.exists('photos.json') else {}
for i, p in enumerate(PL): p['i'] = i

def L(arr, l):  # value in language l, falling back to English then Portuguese
    i = LI[l]
    return arr[i] if i < len(arr) and arr[i] else (arr[1] if len(arr) > 1 else arr[0])

PSLUG = []; seen = {}
for p in PL:
    s = slugify(p['n'][1])
    if s in seen: seen[s] += 1; s += '-' + str(seen[s])
    else: seen[s] = 1
    PSLUG.append(s)
ESLUG = {k: slugify(ECO[k][1][1]) for k in ECO}

STR = {
 'pt': dict(site='Natureza do Canadá', tagline='Mapa interativo da natureza do Canadá', best='Melhor época', eco='Ecozona', prov='Província', near='Perto daqui',
            places='Lugares', trips='Roteiros', ecozones='Ecozonas', provinces='Províncias e territórios', days='dias', km='km', allp='Todos os lugares',
            homeD='Mapa interativo com {n} lugares naturais do Canadá, 15 ecozonas, satélite, 3D e roteiros de carro. Melhor época, fotos e clima.',
            placeD='{name}, {prov}: {desc} Melhor época: {months}.', ecoD='Ecozona {name} do Canadá: {desc}', provD='Lugares naturais em {name}, Canadá: {list}.',
            m=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'], photo='Foto', open='Abrir no mapa', stops='Paradas'),
 'en': dict(site='Wild Canada', tagline='Interactive map of Canada\u2019s nature', best='Best time', eco='Ecozone', prov='Province', near='Nearby',
            places='Places', trips='Road trips', ecozones='Ecozones', provinces='Provinces and territories', days='days', km='km', allp='All places',
            homeD='Interactive map of {n} natural places in Canada, 15 ecozones, satellite, 3D and road trips. Best months, photos and weather.',
            placeD='{name}, {prov}: {desc} Best time: {months}.', ecoD='{name} ecozone of Canada: {desc}', provD='Natural places in {name}, Canada: {list}.',
            m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], photo='Photo', open='Open on the map', stops='Stops'),
 'es': dict(site='Naturaleza de Canadá', tagline='Mapa interactivo de la naturaleza de Canadá', best='Mejor época', eco='Ecozona', prov='Provincia', near='Cerca',
            places='Lugares', trips='Rutas', ecozones='Ecozonas', provinces='Provincias y territorios', days='días', km='km', allp='Todos los lugares',
            homeD='Mapa interactivo con {n} lugares naturales de Canadá, 15 ecozonas, satélite, 3D y rutas en auto. Mejor época, fotos y clima.',
            placeD='{name}, {prov}: {desc} Mejor época: {months}.', ecoD='Ecozona {name} de Canadá: {desc}', provD='Lugares naturales en {name}, Canadá: {list}.',
            m=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'], photo='Foto', open='Abrir en el mapa', stops='Paradas'),
 'fr': dict(site='Nature du Canada', tagline='Carte interactive de la nature du Canada', best='Meilleure période', eco='Écozone', prov='Province', near='À proximité',
            places='Lieux', trips='Itinéraires', ecozones='Écozones', provinces='Provinces et territoires', days='jours', km='km', allp='Tous les lieux',
            homeD='Carte interactive de {n} lieux naturels du Canada, 15 écozones, satellite, 3D et itinéraires routiers. Meilleure période, photos et météo.',
            placeD='{name}, {prov} : {desc} Meilleure période : {months}.', ecoD='Écozone {name} du Canada : {desc}', provD='Lieux naturels en {name}, Canada : {list}.',
            m=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'], photo='Photo', open='Ouvrir sur la carte', stops='Arrêts'),
}

def months(p, l):
    m = sorted(p['m']); s = STR[l]['m']
    if not m: return ''
    runs = []; st = pr = m[0]
    for x in m[1:]:
        if x == pr + 1: pr = x; continue
        runs.append((st, pr)); st = pr = x
    runs.append((st, pr))
    return ', '.join(s[a-1] if a == b else f'{s[a-1]}–{s[b-1]}' for a, b in runs)

def path(kind, key, l):
    if kind == 'home': return LP[l]
    seg = SEG[l][kind]
    slug = {'p': lambda: PSLUG[key], 'r': lambda: key, 'e': lambda: ESLUG[key], 'v': lambda: key.lower()}[kind]()
    return f'{LP[l]}{seg}/{slug}/'

def hav(a, b):
    r = math.pi/180; dl = (b[0]-a[0])*r; dn = (b[1]-a[1])*r
    x = math.sin(dl/2)**2 + math.cos(a[0]*r)*math.cos(b[0]*r)*math.sin(dn/2)**2
    return 12742*math.asin(math.sqrt(x))

# ---------- split the built single-file app into shell + css + js ----------
app = open('app.html', encoding='utf-8').read()
for ph, f in [('/*CONSTS*/', 'consts.js'), ('/*ENGINES*/', 'engines.js'), ('/*DATA*/', 'data.json'), ('/*THUMBS*/', 'thumbs.json'), ('/*GAZ*/', 'gaz.json'),
              ('/*PLACESUI*/', 'places_ui.js'), ('/*EXTRAS*/', 'extras.js'), ('/*MOTION*/', 'motion.js')]:
    app = app.replace(ph, open(f, encoding='utf-8').read())
app = app.replace('const DATA=', 'const PHOTOS=' + json.dumps({k: v for k, v in PH.items()}, ensure_ascii=False, separators=(',', ':')) + ';const DATA=', 1)
css = '\n'.join(re.findall(r'<style>(.*?)</style>', app, flags=re.S))
scripts = re.findall(r'<script>(.*?)</script>', app, flags=re.S)
js = ';\n'.join(scripts)
shell = re.sub(r'<style>.*?</style>\n?', '', app, flags=re.S)
shell = re.sub(r'<script>.*?</script>\n?', '', shell, flags=re.S)
head, body = shell.split('</head>', 1)
# drop per-page meta from the template head (added back per page); keep fonts/theme
head = re.sub(r'<title>.*?</title>\n?', '', head)
head = re.sub(r'<meta (name|property)="(description|og:[a-z:]+|twitter:[a-z]+|claude:search)"[^>]*>\n?', '', head)
head = re.sub(r'<html lang="[^"]*">', '<html lang="{HL}">', head)
icons = re.findall(r'<link rel="(icon|apple-touch-icon)"[^>]*href="data:image/png;base64,([^"]+)"[^>]*>', head)
head = re.sub(r'<link rel="(icon|apple-touch-icon)"[^>]*>\n?', '', head)

if os.path.exists(OUT): shutil.rmtree(OUT)
os.makedirs(OUT + '/assets')
h = lambda s: hashlib.sha1(s.encode()).hexdigest()[:10]
CSSN, JSN = f'app.{h(css)}.css', f'app.{h(js)}.js'
open(f'{OUT}/assets/{CSSN}', 'w', encoding='utf-8').write(css)
open(f'{OUT}/assets/{JSN}', 'w', encoding='utf-8').write(js)
for kind, b64 in icons:
    open(f'{OUT}/{"favicon" if kind == "icon" else "apple-touch-icon"}.png', 'wb').write(base64.b64decode(b64))

def page(l, kind, key, title, desc, article, image=None, jsonld=None, alts=None):
    url = SITE + path(kind, key, l)
    alt = ''.join(f'<link rel="alternate" hreflang="{HTML_LANG[x]}" href="{SITE + path(kind, key, x)}">' for x in LANGS)
    alt += f'<link rel="alternate" hreflang="x-default" href="{SITE + path(kind, key, "pt")}">'
    img = image or SITE + 'og.jpg'
    meta = (f'<title>{esc(title)}</title>\n<meta name="description" content="{esc(desc)}">\n<link rel="canonical" href="{url}">\n{alt}\n'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="{esc(STR[l]["site"])}"><meta property="og:locale" content="{OG_LOCALE[l]}">'
            f'<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}">'
            f'<meta property="og:image" content="{esc(img)}"><meta name="twitter:card" content="summary_large_image">\n'
            f'<link rel="icon" type="image/png" href="{BASE}favicon.png"><link rel="apple-touch-icon" href="{BASE}apple-touch-icon.png">'
            f'<link rel="manifest" href="{BASE}manifest.webmanifest">\n'
            f'<link rel="stylesheet" href="{BASE}assets/{CSSN}">\n')
    if jsonld: meta += '<script type="application/ld+json">' + json.dumps(jsonld, ensure_ascii=False).replace('</', '<\\/') + '</script>\n'
    hd = head.replace('{HL}', HTML_LANG[l]).replace('<head>', '<head>\n' + meta, 1)
    bd = body.replace('<div id="body" aria-live="polite"></div>', f'<div id="body" aria-live="polite"><article class="seo">{article}</article></div>', 1)
    boot = f'<script>window.__ROOT={json.dumps(BASE)};window.__LANG={json.dumps(l if (kind != "home" or l != "pt") else None)};</script><script src="{BASE}assets/{JSN}"></script>\n'
    bd = bd.replace('</body>', boot + '</body>', 1)
    out = f'{OUT}/{path(kind, key, l)}index.html'
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(hd + '</head>' + bd)
    return url

def a(kind, key, l, text): return f'<a href="{BASE}{path(kind, key, l)}">{esc(text)}</a>'

urls = []  # (kind,key) for the sitemap
for l in LANGS:
    S = STR[l]; n = len(PL)
    # home: every place as a crawlable link, grouped by province
    byp = {}
    for p in PL: byp.setdefault(p['p'], []).append(p)
    art = f'<h1>{esc(S["site"])}</h1><p>{esc(S["homeD"].format(n=n))}</p>'
    for c in sorted(byp, key=lambda c: L(PROV[c], l)):
        art += f'<h2>{a("v", c, l, L(PROV[c], l))}</h2><ul>' + ''.join(f'<li>{a("p", p["i"], l, L(p["n"], l))}</li>' for p in sorted(byp[c], key=lambda p: L(p['n'], l))) + '</ul>'
    art += f'<h2>{esc(S["trips"])}</h2><ul>' + ''.join(f'<li>{a("r", r["id"], l, L(r["n"], l))}</li>' for r in RT) + '</ul>'
    art += f'<h2>{esc(S["ecozones"])}</h2><ul>' + ''.join(f'<li>{a("e", k, l, L(ECO[k][1], l))}</li>' for k in ECO) + '</ul>'
    page(l, 'home', None, f'{S["site"]} — {S["tagline"]}', S['homeD'].format(n=n), art,
         jsonld={'@context': 'https://schema.org', '@type': 'WebSite', 'name': S['site'], 'url': SITE + LP[l], 'inLanguage': HTML_LANG[l]})
    if l == 'pt': urls.append(('home', None))
    # places
    for p in PL:
        i = p['i']; name = L(p['n'], l); prov = L(PROV[p['p']], l); cat = L(CAT[p['c']][1], l); ec = ECO[str(p['e'])] if str(p['e']) in ECO else None
        desc = L(p['d'], l); mo = months(p, l); ph = PH.get(p['w']) or {}
        near = sorted((q for q in PL if q is not p), key=lambda q: hav(p['ll'], q['ll']))[:4]
        art = (f'<h1>{esc(name)}</h1><p class="seo-sub">{a("v", p["p"], l, prov)} · {esc(cat)}</p>'
               + (f'<img src="{esc(ph["small"])}" alt="{esc(name)}" width="330" loading="lazy">' if ph.get('small') else '')
               + f'<p>{esc(desc)}</p><p><b>{esc(S["best"])}:</b> {esc(mo)}</p>'
               + (f'<p><b>{esc(S["eco"])}:</b> {a("e", str(p["e"]), l, L(ec[1], l))}</p>' if ec else '')
               + f'<p>{p["ll"][0]:.4f}, {p["ll"][1]:.4f}</p>'
               + f'<h2>{esc(S["near"])}</h2><ul>' + ''.join(f'<li>{a("p", q["i"], l, L(q["n"], l))}</li>' for q in near) + '</ul>')
        ld = {'@context': 'https://schema.org', '@type': 'TouristAttraction', 'name': name, 'description': desc, 'url': SITE + path('p', i, l),
              'geo': {'@type': 'GeoCoordinates', 'latitude': p['ll'][0], 'longitude': p['ll'][1]},
              'address': {'@type': 'PostalAddress', 'addressRegion': PROV[p['p']][1], 'addressCountry': 'CA'}, 'inLanguage': HTML_LANG[l]}
        if ph.get('big'): ld['image'] = ph['big']
        page(l, 'p', i, f'{name} · {S["site"]}', S['placeD'].format(name=name, prov=prov, desc=desc.rstrip('.') + '.', months=mo), art, image=ph.get('big'), jsonld=ld)
        if l == 'pt': urls.append(('p', i))
    # road trips
    for r in RT:
        name = L(r['n'], l); desc = L(r['d'], l)
        stops = []
        for s in r.get('stops', []):
            if s[0] == 'p' and s[1] < len(PL): stops.append(a('p', s[1], l, L(PL[s[1]]['n'], l)))
            elif s[0] == 'c': stops.append(esc(s[1]))
        art = f'<h1>{esc(name)}</h1><p>{r.get("days","")} {esc(S["days"])} · {r.get("km","")} km</p><p>{esc(desc)}</p><h2>{esc(S["stops"])}</h2><ol>' + ''.join(f'<li>{x}</li>' for x in stops) + '</ol>'
        page(l, 'r', r['id'], f'{name} · {S["site"]}', desc, art,
             jsonld={'@context': 'https://schema.org', '@type': 'TouristTrip', 'name': name, 'description': desc, 'url': SITE + path('r', r['id'], l), 'inLanguage': HTML_LANG[l]})
        if l == 'pt': urls.append(('r', r['id']))
    # ecozones
    for k in ECO:
        name = L(ECO[k][1], l); desc = L(ECO[k][2], l); inside = [p for p in PL if str(p['e']) == k]
        art = f'<h1>{esc(name)}</h1><p>{esc(desc)}</p>' + (f'<h2>{esc(S["places"])}</h2><ul>' + ''.join(f'<li>{a("p", p["i"], l, L(p["n"], l))}</li>' for p in inside) + '</ul>' if inside else '')
        page(l, 'e', k, f'{name} · {S["site"]}', S['ecoD'].format(name=name, desc=desc), art)
        if l == 'pt': urls.append(('e', k))
    # provinces
    for c in PROV:
        name = L(PROV[c], l); inside = sorted((p for p in PL if p['p'] == c), key=lambda p: L(p['n'], l))
        lst = ', '.join(L(p['n'], l) for p in inside[:8])
        art = f'<h1>{esc(name)}</h1><ul>' + ''.join(f'<li>{a("p", p["i"], l, L(p["n"], l))}</li>' for p in inside) + '</ul>'
        page(l, 'v', c, f'{name} · {S["site"]}', S['provD'].format(name=name, list=lst), art)
        if l == 'pt': urls.append(('v', c))

# 404: same app; it reads the address itself (localities and unknown links)
shutil.copy(f'{OUT}/index.html', f'{OUT}/404.html')
# sitemap with language alternates
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for kind, key in urls:
    for l in LANGS:
        sm.append(f'<url><loc>{SITE + path(kind, key, l)}</loc>' + ''.join(f'<xhtml:link rel="alternate" hreflang="{HTML_LANG[x]}" href="{SITE + path(kind, key, x)}"/>' for x in LANGS) + '</url>')
sm.append('</urlset>')
open(f'{OUT}/sitemap.xml', 'w').write('\n'.join(sm))
open(f'{OUT}/robots.txt', 'w').write(f'User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n')
open(f'{OUT}/.nojekyll', 'w').write('')
for f in ['google0f544ae56b141e22.html']: shutil.copy(f, f'{OUT}/{f}')  # Google Search Console ownership (keep it)
for f in ['og.jpg']:
    if os.path.exists(f'site/{f}'): shutil.copy(f'site/{f}', f'{OUT}/{f}')
# ---------- installable app (PWA) ----------
for f in ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']: shutil.copy(f, f'{OUT}/{f}')
json.dump({'name': 'Natureza do Canadá', 'short_name': 'Canadá', 'description': STR['pt']['homeD'].format(n=len(PL)), 'lang': 'pt-BR',
           'start_url': BASE, 'scope': BASE, 'id': BASE, 'display': 'standalone', 'background_color': '#16181b', 'theme_color': '#d52b1e',
           'icons': [{'src': BASE + 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': BASE + 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                     {'src': BASE + 'icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]},
          open(f'{OUT}/manifest.webmanifest', 'w'), ensure_ascii=False)
VER = h(css + js)
open(f'{OUT}/sw.js', 'w').write("""// Natureza do Canadá service worker: app opens instantly and works without signal for what was already seen.
const V='%(v)s',APP='app-'+V,RT='rt-v1',BASE=%(base)s;
const PRE=[BASE,BASE+'assets/%(css)s',BASE+'assets/%(js)s',BASE+'manifest.webmanifest',BASE+'favicon.png',BASE+'icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('app-')&&k!==APP).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// third-party content that may be kept for offline use (map style, vector tiles, fonts, elevation, photos, map library).
// Esri imagery is deliberately not stored by the app (its terms do not allow offline copies).
const RTOK=/^https:\\/\\/(tiles\\.openfreemap\\.org|s3\\.amazonaws\\.com\\/elevation-tiles-prod|upload\\.wikimedia\\.org|cdnjs\\.cloudflare\\.com|fonts\\.(googleapis|gstatic)\\.com)\\//;
let trimT=0;const trim=()=>{clearTimeout(trimT);trimT=setTimeout(async()=>{const c=await caches.open(RT),ks=await c.keys();for(let i=0;i<ks.length-1500;i++)await c.delete(ks[i])},4000)};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin&&u.pathname.startsWith(BASE)){
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();if(res.ok)caches.open(APP).then(c=>c.put(r,cp));return res}).catch(async()=>(await caches.match(r))||(await caches.match(BASE))));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&u.pathname.includes('/assets/')){const cp=res.clone();caches.open(APP).then(c=>c.put(r,cp))}return res})));return}
 if(RTOK.test(r.url)){e.respondWith(caches.open(RT).then(async c=>{const m=await c.match(r);const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){c.put(r,res.clone());trim()}return res}).catch(()=>m);return m||net}))}});
""" % {'v': VER, 'base': json.dumps(BASE), 'css': CSSN, 'js': JSN})
n = sum(len(fs) for _, _, fs in os.walk(OUT))
print('pages', len(urls) * len(LANGS), 'files', n, 'js', round(len(js) / 1e6, 2), 'MB', 'css', round(len(css) / 1e3), 'kB')
