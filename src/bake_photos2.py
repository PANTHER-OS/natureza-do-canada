import json,time,urllib.request,urllib.parse,re,html
UA={'User-Agent':'NaturezaDoCanada/1.0 (https://panther-os.github.io/natureza-do-canada/; build script)'}
def get(u):
    for k in range(12):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40) as r:return json.load(r)
        except Exception as e:
            print('retry',k,str(e)[:80],flush=True);time.sleep(60)
    return None
strip=lambda h:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',h or ''))).strip()
ok=lambda th: th and '/wikipedia/commons/' in th and not re.search(r'\.svg/',th,re.I)
d=json.load(open('data.json'));P=d['places']
titles=[p['w'] for p in P];res={}
for i in range(0,len(titles),40):
    ch=titles[i:i+40]
    q=get('https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages|info&inprop=url&piprop=thumbnail|name&pithumbsize=960&pilimit=50&titles='+urllib.parse.quote('|'.join(t.replace('_',' ') for t in ch)))
    norm={x['from']:x['to'] for x in q['query'].get('normalized',[])};red={x['from']:x['to'] for x in q['query'].get('redirects',[])}
    pages={pg['title']:pg for pg in q['query']['pages'].values()}
    for t in ch:
        tt=t.replace('_',' ');tt=norm.get(tt,tt);tt=red.get(tt,tt);pg=pages.get(tt,{})
        th=(pg.get('thumbnail') or {}).get('source');res[t]={'page':pg.get('fullurl'),'img':th if ok(th) else None}
    time.sleep(1)
# fallback search for the ones without a lead image (one by one, few)
for p in P:
    r=res[p['w']]
    if r['img']:continue
    q=get('https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=1&prop=pageimages|info&inprop=url&piprop=thumbnail&pithumbsize=960&gsrsearch='+urllib.parse.quote(p['n'][1]+' Canada'))
    pg=q and q.get('query') and list(q['query']['pages'].values())[0]
    if pg:
        r['page']=r['page'] or pg.get('fullurl');th=(pg.get('thumbnail') or {}).get('source')
        if ok(th):r['img']=th
    time.sleep(.5)
files={}
for w,r in res.items():
    if r['img']:
        r['img']=r['img'].split('?')[0];files[w]=urllib.parse.unquote(r['img'].split('/')[-2])
names=list(set(files.values()));meta={}
for i in range(0,len(names),40):
    ch=names[i:i+40]
    q=get('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata&titles='+urllib.parse.quote('|'.join('File:'+n for n in ch)))
    norm={x['from']:x['to'] for x in (q or {}).get('query',{}).get('normalized',[])}
    pages={pg['title']:pg for pg in (q or {}).get('query',{}).get('pages',{}).values()}
    for n in ch:
        t=norm.get('File:'+n,'File:'+n);pg=pages.get(t,{})
        try:
            em=pg['imageinfo'][0]['extmetadata'];meta[n]=(strip((em.get('Artist') or {}).get('value'))[:80],strip((em.get('LicenseShortName') or {}).get('value')))
        except Exception:meta[n]=('','')
    time.sleep(1)
out={}
for w,r in res.items():
    if not r['img']:out[w]={'none':1,'page':r['page']};continue
    img=r['img'];f=files[w];a,l=meta.get(f,('',''))
    out[w]={'small':re.sub(r'/(\d+)px-','/330px-',img),'big':re.sub(r'/(\d+)px-','/960px-',img),'img':img,'page':r['page'],'fpage':'https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(f),'artist':a,'lic':l}
json.dump(out,open('photos.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'photos',sum(1 for v in out.values() if v.get('none')),'none',sum(1 for v in out.values() if v.get('artist')),'with author')
