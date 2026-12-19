// ---------- gazetteer: cities, towns, neighbourhoods, parks (GeoNames, CC BY 4.0) ----------
const TX={
pt:{sNat:'Lugares de natureza',sPl:'Cidades, vilas e bairros',sOn:'Ruas, endereços e pontos (OpenStreetMap)',more:'Ver mais resultados',none2:'Nada encontrado. Tente outro nome.',gC:'Capital do Canadá',gcity:'Cidade',gtown:'Cidade pequena',gvillage:'Vila',gL:'Localidade',gX:'Bairro',gXof:c=>`Bairro ${/^Cidade /.test(c)?'da':'de'} ${c}`,gN:'Parque nacional',gR:'Parque provincial',hab:n=>`${n} hab.`,popL:'População',partOf:'Faz parte de',natNear:'Natureza perto daqui',citNear:'Cidades próximas',addr:'Endereço',place:'Lugar',srch:'Buscando mais resultados…'},
en:{sNat:'Nature spots',sPl:'Cities, towns & neighbourhoods',sOn:'Streets, addresses & places (OpenStreetMap)',more:'Show more results',none2:'Nothing found. Try another name.',gC:'Capital of Canada',gcity:'City',gtown:'Town',gvillage:'Village',gL:'Locality',gX:'Neighbourhood',gXof:c=>`Neighbourhood in ${c}`,gN:'National park',gR:'Provincial park',hab:n=>`pop. ${n}`,popL:'Population',partOf:'Part of',natNear:'Nature nearby',citNear:'Nearby cities',addr:'Address',place:'Place',srch:'Looking for more results…'},
fr:{sNat:'Lieux de nature',sPl:'Villes, villages et quartiers',sOn:'Rues, adresses et lieux (OpenStreetMap)',more:'Plus de résultats',none2:'Aucun résultat. Essayez un autre nom.',gC:'Capitale du Canada',gcity:'Ville',gtown:'Petite ville',gvillage:'Village',gL:'Localité',gX:'Quartier',gXof:c=>`Quartier de ${c}`,gN:'Parc national',gR:'Parc provincial',hab:n=>`${n} hab.`,popL:'Population',partOf:'Fait partie de',natNear:'Nature à proximité',citNear:'Villes proches',addr:'Adresse',place:'Lieu',srch:'Recherche de plus de résultats…'},
es:{sNat:'Lugares de naturaleza',sPl:'Ciudades, pueblos y barrios',sOn:'Calles, direcciones y puntos (OpenStreetMap)',more:'Ver más resultados',none2:'Sin resultados. Prueba otro nombre.',gC:'Capital de Canadá',gcity:'Ciudad',gtown:'Pueblo',gvillage:'Aldea',gL:'Localidad',gX:'Barrio',gXof:c=>`Barrio de ${c}`,gN:'Parque nacional',gR:'Parque provincial',hab:n=>`${n} hab.`,popL:'Población',partOf:'Forma parte de',natNear:'Naturaleza cerca',citNear:'Ciudades cercanas',addr:'Dirección',place:'Lugar',srch:'Buscando más resultados…'}};
Object.assign(TX.pt,{sPv:'Províncias e territórios',prv:'Província',terr:'Território',prvC:'Província do Canadá',terrC:'Território do Canadá',capL:'Capital',bigC:'Maior cidade',bigCs:'Maiores cidades'});Object.assign(TX.en,{sPv:'Provinces & territories',prv:'Province',terr:'Territory',prvC:'Province of Canada',terrC:'Territory of Canada',capL:'Capital',bigC:'Largest city',bigCs:'Largest cities'});Object.assign(TX.fr,{sPv:'Provinces et territoires',prv:'Province',terr:'Territoire',prvC:'Province du Canada',terrC:'Territoire du Canada',capL:'Capitale',bigC:'Plus grande ville',bigCs:'Plus grandes villes'});Object.assign(TX.es,{sPv:'Provincias y territorios',prv:'Provincia',terr:'Territorio',prvC:'Provincia de Canadá',terrC:'Territorio de Canadá',capL:'Capital',bigC:'Ciudad más grande',bigCs:'Ciudades más grandes'});
for(const l in TX)Object.assign(T[l],TX[l]);
T.pt.aboutB+='<p><b>Cidades, vilas e bairros:</b> GeoNames (CC BY 4.0). <b>Ruas e endereços:</b> Photon / OpenStreetMap (ODbL), só no navegador.</p>';T.en.aboutB+='<p><b>Cities, towns & neighbourhoods:</b> GeoNames (CC BY 4.0). <b>Streets & addresses:</b> Photon / OpenStreetMap (ODbL), browser only.</p>';T.fr.aboutB+='<p><b>Villes, villages et quartiers :</b> GeoNames (CC BY 4.0). <b>Rues et adresses :</b> Photon / OpenStreetMap (ODbL).</p>';T.es.aboutB+='<p><b>Ciudades, pueblos y barrios:</b> GeoNames (CC BY 4.0). <b>Calles y direcciones:</b> Photon / OpenStreetMap (ODbL), solo en el navegador.</p>';
const GPK=['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT'];
const nrm=s=>String(s).toLowerCase().replace(/['’`]/g,'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const GN=GZ.n.map(nrm);
const GOV={'A:Québec':['Cidade de Quebec','Quebec City','Ciudad de Quebec','Québec'],'P:Montréal':['Montreal','Montreal','Montreal','Montréal']};
const capOf=pk=>{const n=PROV[pk][li()];if(L_==='en')return 'Capital of '+n;
 if(L_==='fr'){const a={NT:'des ',YT:'du ',NU:'du ',NB:'du ',MB:'du ',QC:'du ',NL:'de '}[pk]||({AB:'de l\'',ON:'de l\'',PE:'de l\''}[pk])||'de la ';return 'Capitale '+a+n}
 if(L_==='pt'){const a={BC:'da ',NS:'da ',PE:'da ',NT:'dos ',YT:'do ',NB:'do '}[pk]||'de ';return 'Capital '+a+n}
 return 'Capital '+({NT:'de los ',YT:'del '}[pk]||'de ')+n};
function parkName(n,l){if(l==='en')return n;let m;const P=l==='fr'?['Réserve de parc national ','Parc national ','Parc provincial ','Parc territorial ']:l==='pt'?['Reserva do Parque Nacional ','Parque Nacional ','Parque Provincial ','Parque Territorial ']:['Reserva del Parque Nacional ','Parque Nacional ','Parque Provincial ','Parque Territorial '];
 if(m=n.match(/^(.*) National Park Reserve$/))return P[0]+m[1];if(m=n.match(/^(.*) National Park(?: and Reserve)?$/))return P[1]+m[1];
 if(m=n.match(/^(.*) Provincial Park$/))return P[2]+m[1];if(m=n.match(/^(.*) Territorial Park$/))return P[3]+m[1];return n}
function gName(i){const n=GZ.n[i],k=GZ.k[i],o=GOV[k+':'+n];if(o)return o[li()];if(k==='N'||k==='R')return parkName(n,L_);return n}
// extra search keys (translated park names, Quebec City…)
const GA={};GZ.k.split('').forEach((k,i)=>{const o=GOV[k+':'+GZ.n[i]];if(o)GA[i]=o.map(nrm);else if(k==='N'||k==='R')GA[i]=['pt','es'].map(l=>nrm(parkName(GZ.n[i],l)))});
const gLL=i=>[GZ.a[i]/1e4,GZ.o[i]/1e4];
const gProv=i=>GPK['abcdefghijklm'.indexOf(GZ.p[i])];
function gKind(i){const k=GZ.k[i],q=GZ.q[i];if('CAXLNR'.includes(k))return k;return q>=10000?'city':q>=1000?'town':'village'}
const fmtPop=q=>{try{return new Intl.NumberFormat(t().lang,{notation:'compact',maximumFractionDigits:1}).format(q)}catch(e){return String(q)}};
function gType(i){const k=gKind(i);if(k==='C')return t().gC;if(k==='A')return capOf(gProv(i));if(k==='X'){const r=GZ.r[i];return r!=null?t().gXof(gName(r)):t().gX}return t()['g'+k]}
function gSub(i,extra){const k=gKind(i),q=GZ.q[i],a=[gType(i)];if(k!=='A')a.push(PROV[gProv(i)][li()]);if(q>0&&k!=='X')a.push(t().hab(fmtPop(q)));if(extra)a.push(extra);return a.join(' · ')}
function gImp(i){const k=GZ.k[i],q=GZ.q[i];return (k==='C'?420:k==='A'?320:k==='N'?170:k==='R'?60:k==='L'?-15:0)+Math.log10(q+1)*38}
const STAR='<path d="M12 2.6l2.85 5.95 6.55.8-4.83 4.5 1.25 6.5L12 17.2l-5.82 3.15 1.25-6.5L2.6 9.35l6.55-.8z"/>';
const GICO={C:STAR,A:STAR,city:'<path d="M3.5 21V10.5L9 7.5v3l5-3V21zM15.5 21V4h5v17z"/>',town:'<path d="M3 21v-9l6-5 6 5v9h-4v-5H7v5zM16 21V10h5v11z"/>',village:'<path d="M4 21v-9l8-7 8 7v9h-6v-6h-4v6z"/>',L:'<circle cx="12" cy="12" r="5"/>',X:'<path d="M4 21v-9l8-7 8 7v9h-6v-6h-4v6z"/>',N:ICON.flor,R:ICON.flor,
 road:'<path d="M9 3h2l-1 18H7zM13 3h2l2 18h-3zM11.3 6h1.4v3h-1.4zM11.3 11h1.4v3h-1.4zM11.3 16h1.4v3h-1.4z"/>',poi:'<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>',water:'<path d="M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z"/>',mtn:ICON.mont};
const GCOL={C:'#d52b1e',A:'#e8590c',city:'#4c5866',town:'#66727e',village:'#7e8a95',L:'#8d98a2',X:'#7a55c2',N:'#2b8a3e',R:'#40a05a',road:'#7d8791',poi:'#e03131',water:'#1c7ed6',mtn:'#7b62c4'};
const gsvg=(k,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor">${GICO[k]||GICO.L}</svg>`;
function hl(s,q){if(!q)return esc(s);let ns='',map=[];for(let i=0;i<s.length;i++){const c=s[i].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,' ');for(const ch of c){ns+=ch;map.push(i)}}
 const j=ns.indexOf(q);if(j<0)return esc(s);const a=map[j],b=map[j+q.length-1]+1;return esc(s.slice(0,a))+'<mark>'+esc(s.slice(a,b))+'</mark>'+esc(s.slice(b))}
function mscore(n,q,toks){if(n===q)return 1000;if(n.startsWith(q))return 700;if((' '+n).includes(' '+q))return 480;if(toks.length>1&&toks.every(w=>(' '+n).includes(' '+w)))return 420;if(q.length>=3&&n.includes(q))return 160;return 0}
function gSearch0(q,lim=60){const out=[],toks=q.split(' ');for(let i=0;i<GN.length;i++){let s=mscore(GN[i],q,toks);const al=GA[i];if(al)for(const a of al)s=Math.max(s,mscore(a,q,toks));
  if(!s)continue;if(q.length<3&&s<700)continue;out.push([i,s+gImp(i)-GN[i].length*.4])}
 out.sort((a,b)=>b[1]-a[1]);return arguments[2]?out.slice(0,lim):out.slice(0,lim).map(x=>x[0])}
const PAB={AB:['ab','alta'],BC:['bc','cb'],MB:['mb','man'],NB:['nb'],NL:['nl','nfld','newfoundland','terra nova','terranova'],NS:['ns'],NT:['nt','nwt','tno'],NU:['nu'],ON:['on','ont'],PE:['pe','pei','ipe'],QC:['qc','que','pq','quebec'],SK:['sk','sask'],YT:['yt','yk','yukon']};
const PNAMES=Object.fromEntries(GPK.map(k=>[k,[...new Set([...PROV[k].map(nrm),...PAB[k]])]]));
function provOf(tail){for(const k of GPK)if(PNAMES[k].includes(tail))return k;return null}
function lev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const cur=[i];let mn=i;for(let j=1;j<=b.length;j++){const v=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));cur.push(v);if(v<mn)mn=v}if(mn>max)return max+1;prev=cur}return prev[b.length]}
const GNS=GN.map(n=>n.replace(/ /g,''));
function gFuzzy(q,lim){const qs=q.replace(/ /g,''),L=qs.length;if(L<4)return [];const max=L<=5?1:2,out=[];
 for(let i=0;i<GNS.length;i++){const k=GZ.k[i];if(!(k==='C'||k==='A'||k==='N'||(k==='P'&&GZ.q[i]>=300)||k==='X'))continue;const n=GNS[i];if(n.length<L-1)continue;
  let d=n===qs?0:lev(qs,n.slice(0,L),max);if(d>max&&n.length<=L+max)d=lev(qs,n,max);if(d<=max)out.push([i,300-d*90+gImp(i)])}
 out.sort((a,b)=>b[1]-a[1]);return out.slice(0,lim)}
// returns [index, score] pairs
function gScored(q,lim=60){let r=gSearch0(q,lim,true);
 const toks=q.split(' ');if(r.length<5&&toks.length>1){for(let n=Math.min(3,toks.length-1);n>=1;n--){const pk=provOf(toks.slice(-n).join(' '));if(!pk)continue;
   const rest=toks.slice(0,-n).filter(w=>!['de','do','da','em','in','en','of'].includes(w)).join(' ');if(!rest)break;
   const r2=gSearch0(rest,200,true).filter(([i])=>gProv(i)===pk).map(([i,sc])=>[i,sc+200]);const seen=new Set(r.map(x=>x[0]));r=[...r2.filter(x=>!seen.has(x[0])),...r];break}}
 if(r.length<3){const seen=new Set(r.map(x=>x[0]));r=[...r,...gFuzzy(q,lim).filter(x=>!seen.has(x[0]))]}
 r.sort((a,b)=>b[1]-a[1]);return r.slice(0,lim)}
function gSearch(q,lim=60){return gScored(q,lim).map(x=>x[0])}
let ND=null;
function natSearch(q){const r=[],toks=q.split(' ');for(const p of PL){let s=0;for(const n of p.n)s=Math.max(s,mscore(nrm(n),q,toks));
  if(!s&&q.length>=3&&(PROV[p.p].some(x=>(' '+nrm(x)).includes(' '+q))||ECO[p.e][1].some(x=>nrm(x).includes(q))))s=100;
  if(!s&&q.length>=4){ND=ND||PL.map(x=>x.d.map(nrm).join(' '));if((' '+ND[p.i]).includes(' '+q))s=90}
  if(!s&&q.length>=4){const qs=q.replace(/ /g,'');for(const n of p.n){const m=nrm(n).replace(/ /g,'');if(lev(qs,m.slice(0,qs.length),qs.length<=5?1:2)<=(qs.length<=5?1:2)){s=250;break}}}
  if(s)r.push([p,s])}
 r.sort((a,b)=>b[1]-a[1]||nm(a[0]).localeCompare(nm(b[0]),t().lang));return r}
const PCAP={};for(let i=0;i<GZ.n.length;i++)if(GZ.k[i]==='A'||GZ.k[i]==='C'){const pk=gProv(i);if(GZ.k[i]==='A'||!PCAP[pk])PCAP[pk]=i}
const TERR=new Set(['NT','NU','YT']);
const PICO='<path d="M3 6l6-2.5 6 2.5 6-2.5v14.5L15 20l-6-2.5L3 20z" opacity=".35"/><path d="M9 3.5v14M15 6v14" stroke="currentColor" stroke-width="2" fill="none"/>';
function pRow(k,q){return `<li><button class="row g" data-pv="${k}"><span class="gi" style="--c:#3b5bdb"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">${PICO}</svg></span><span class="tx"><b>${hl(PROV[k][li()],q||'')}</b><small>${esc(TERR.has(k)?t().terr:t().prv)}${PCAP[k]!=null?' · '+esc(t().capL)+': '+esc(gName(PCAP[k])):''}</small></span>${SVG.chev}</button></li>`}
function openProv(k){clearRoute();clearCity();S.place=null;S.eco=null;S.city=-2;S.prov=k;S.tab='places';tabs();
 const idx=[];for(let i=0;i<GZ.n.length;i++)if(gProv(i)===k&&'CAP'.includes(GZ.k[i]))idx.push(i);
 const la=idx.map(i=>GZ.a[i]/1e4).sort((a,b)=>a-b),lo=idx.map(i=>GZ.o[i]/1e4).sort((a,b)=>a-b),pc=(a,f)=>a[Math.max(0,Math.min(a.length-1,Math.round(f*(a.length-1))))];
 const nat=PL.filter(p=>p.p===k);for(const p of nat){la.push(p.ll[0]);lo.push(p.ll[1])}la.sort((a,b)=>a-b);lo.sort((a,b)=>a-b);
 const bb=[[pc(la,.01),pc(lo,.01)],[pc(la,.99),pc(lo,.99)]];const top=idx.filter(i=>GZ.q[i]>0).sort((a,b)=>GZ.q[b]-GZ.q[a]).slice(0,8);
 body.innerHTML=`<div class="ghead"><button class="bk2" data-back aria-label="${esc(t().back)}">${SVG.back}</button><span class="gi big" style="--c:#3b5bdb"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">${PICO}</svg></span><div class="gt"><h2>${esc(PROV[k][li()])}</h2><small>${esc(TERR.has(k)?t().terrC:t().prvC)}</small></div></div>
 <div class="card"><h3>${esc(t().info)}</h3><dl class="kv">${PCAP[k]!=null?`<dt>${esc(t().capL)}</dt><dd><button class="chip" data-g="${PCAP[k]}" style="min-height:28px">${esc(gName(PCAP[k]))}</button></dd>`:''}${top[0]!=null?`<dt>${esc(t().bigC)}</dt><dd>${esc(gName(top[0]))}</dd>`:''}<dt>${esc(t().sNat)}</dt><dd>${nat.length}</dd></dl></div>
 ${nat.length?`<h3 class="sec">${esc(t().sNat)} (${nat.length})</h3><ul class="list">${nat.sort((a,b)=>nm(a).localeCompare(nm(b),t().lang)).map(p=>rowHTML(p)).join('')}</ul>`:''}
 <h3 class="sec">${esc(t().bigCs)}</h3><ul class="list">${top.map(i=>gRow(i,'')).join('')}</ul>${foot()}`;
 body.scrollTop=0;setSheet('half');setHash('prov-'+k);renderPins();lazyThumbs();if(E)E.fit(bb,{pad:30,bottom:sheetPad(),maxZoom:8})}
function gRow(i,q,extra){const k=gKind(i);return `<li><button class="row g" data-g="${i}"><span class="gi" style="--c:${GCOL[k]}">${gsvg(k)}</span><span class="tx"><b>${hl(gName(i),q)}</b><small>${esc(gSub(i,extra))}</small></span>${SVG.chev}</button></li>`}
function listSearch(){const q=S.q,nat=natSearch(q),gs=gScored(q,S.more?60:10),g=gs.map(x=>x[0]),eco=Object.keys(ECO).filter(k=>ECO[k][1].some(n=>nrm(n).includes(q)));
 const pv=GPK.filter(k=>PNAMES[k].some(n=>n===q||(q.length>=3&&(' '+n).includes(' '+q))));
 const natH=nat.length?`<h3 class="sec">${esc(t().sNat)}</h3><ul class="list">${nat.slice(0,S.more?20:5).map(([p])=>rowHTML(p)).join('')}</ul>`:'';
 const gH=g.length?`<h3 class="sec">${esc(t().sPl)}</h3><ul class="list">${g.map(i=>gRow(i,q)).join('')}</ul>${!S.more&&g.length>=10?`<button class="more" data-more>${esc(t().more)}</button>`:''}`:'';
 const pvH=pv.length?`<h3 class="sec">${esc(t().sPv)}</h3><ul class="list">${pv.map(k=>pRow(k,q)).join('')}</ul>`:'';
 const natTop=nat.length?nat[0][1]+250:0,gTop=gs.length?gs[0][1]:0;
 body.innerHTML=pvH+(natTop>=gTop?natH+gH:gH+natH)
 +(eco.length?`<h3 class="sec">${esc(t().eco)}</h3><ul class="list">${eco.map(k=>`<li><button class="row g" data-eco="${k}"><span class="gi" style="--c:${ECO[k][0]}"></span><span class="tx"><b>${hl(ECO[k][1][li()],q)}</b><small>${esc(t().ecoz)}</small></span>${SVG.chev}</button></li>`).join('')}</ul>`:'')
 +`<div id="phr"></div>`+(!nat.length&&!g.length&&!eco.length?`<p class="note" id="nores">${esc(S.online?t().srch:t().none2)}</p>`:'')+foot();
 lazyThumbs();photon(q)}
// online extra results: streets, addresses, lakes, points of interest (Photon / OpenStreetMap)
let phT=0,PHR=[];
const PHSKIP=new Set(['city','town','village','hamlet','suburb','neighbourhood','quarter','state','country','county','district','borough','province','territory','municipality']);
function phKind(p){const k=p.osm_key,v=p.osm_value;if(k==='highway')return 'road';if(k==='natural'&&/peak|volcano|ridge|mountain/.test(v))return 'mtn';if(k==='natural'||k==='waterway'||v==='water')return 'water';if(k==='leisure'&&/park|nature_reserve/.test(v)||k==='boundary')return 'N';return 'poi'}
function photon(q){clearTimeout(phT);if(!S.online||q.length<3)return;const raw=qi.value.trim();
 phT=setTimeout(async()=>{let r;try{r=await jget('https://photon.komoot.io/api/?q='+encodeURIComponent(raw)+'&limit=12&lang='+(L_==='en'||L_==='fr'?L_:'default')+'&bbox=-141.1,41.6,-52.5,83.2')}catch(e){r=null}
  if(S.q!==q||S.place!==null||S.city!=null)return;const box=$('#phr');if(!box)return;const nr=$('#nores');
  const shown=new Set(gSearch(q,60).map(i=>nrm(GZ.n[i])));
  PHR=((r&&r.features)||[]).filter(f=>{const p=f.properties||{};return p.countrycode==='CA'&&p.name&&!(p.osm_key==='place'&&PHSKIP.has(p.osm_value))&&!(p.osm_key==='boundary'&&p.osm_value==='administrative')&&!shown.has(nrm(p.name))}).slice(0,8);
  if(!PHR.length){if(nr)nr.textContent=t().none2;return}if(nr)nr.remove();
  box.innerHTML=`<h3 class="sec">${esc(t().sOn)}</h3><ul class="list">${PHR.map((f,j)=>{const p=f.properties,k=phKind(p);return `<li><button class="row g" data-ph="${j}"><span class="gi" style="--c:${GCOL[k]}">${gsvg(k)}</span><span class="tx"><b>${hl(p.name,q)}</b><small>${esc(phSub(p))}</small></span>${SVG.chev}</button></li>`}).join('')}</ul>`},380)}
function phSub(p){const a=[];if(p.street&&p.street!==p.name)a.push((p.housenumber?p.housenumber+' ':'')+p.street);const c=p.city||p.town||p.village||p.county;if(c&&c!==p.name)a.push(c);if(p.state)a.push(p.state);return a.join(' · ')||t().place}
// selected spot pin (Apple-style red pin)
let spotH=null;
function spotPin(ll,k,label){if(spotH){spotH.remove();spotH=null}if(!E)return;const el=document.createElement('div');el.className='gpin';el.style.setProperty('--c',GCOL[k]||'#e03131');
 el.innerHTML=`<svg width="34" height="44" viewBox="0 0 34 44"><path d="M17 43S2 27.5 2 16.5a15 15 0 0 1 30 0C32 27.5 17 43 17 43z" fill="${GCOL[k]||'#e03131'}" stroke="#fff" stroke-width="2.5"/><g transform="translate(8 7.5) scale(.75)" fill="#fff">${GICO[k]||GICO.poi}</g></svg><span class="pl"></span>`;
 el.querySelector('.pl').textContent=label;spotH=E.marker(ll,el,{anchor:'bottom',onClick:()=>{}})}
function clearCity(){const had=S.city!=null;S.city=null;if(spotH){spotH.remove();spotH=null}if(had)cityLabels()}
function spotHTML(o){const [la,lo]=o.ll;const nearN=PL.map(p=>[p,hav(o.ll,p.ll)]).sort((a,b)=>a[1]-b[1]).slice(0,5);
 return `<div class="ghead"><button class="bk2" data-back aria-label="${esc(t().back)}">${SVG.back}</button><span class="gi big" style="--c:${GCOL[o.k]||'#e03131'}">${gsvg(o.k,26)}</span><div class="gt"><h2>${esc(o.name)}</h2><small>${esc(o.sub)}</small></div></div>
 <figure class="gph" id="gph" hidden><img id="gimg" alt="${esc(o.name)}"><figcaption class="credit" id="gcred"></figcaption></figure>
 <div class="acts"><a class="p" href="https://www.google.com/maps/dir/?api=1&destination=${la},${lo}" target="_blank" rel="noopener"><i>${SVG.dir}</i>${esc(t().dir)}</a><button data-gz="${la},${lo},${o.zc}"><i>${SVG.zoom}</i>${esc(t().zoom)}</button><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.gq||(la+','+lo))}" target="_blank" rel="noopener"><i>${SVG.pin}</i>${esc(t().gm)}</a><a id="gwl" href="https://${L_}.wikipedia.org/w/index.php?search=${encodeURIComponent(o.wq)}" target="_blank" rel="noopener"><i>${SVG.wiki}</i>${esc(t().wiki)}</a></div>
 <div class="card"><h3>${esc(t().info)}</h3><dl class="kv">${o.kv.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${b}</dd>`).join('')}<dt>${esc(t().coords)}</dt><dd>${la.toFixed(4)}, ${lo.toFixed(4)}</dd></dl></div>
 <h3 class="sec">${esc(t().natNear)}</h3><ul class="list">${nearN.map(([q,d])=>rowHTML(q,PROV[q.p][li()]+' · '+t().kma(Math.round(d)))).join('')}</ul>${o.extra||''}${foot()}`}
const GZOOM={C:11,A:11,city:11.5,town:12.5,village:13.5,L:13.5,X:14,N:8.5,R:11};
function openCity(i,fly=true){clearRoute();clearCity();S.place=null;S.eco=null;S.city=i;S.tab='places';tabs();
 const k=gKind(i),ll=gLL(i),pk=gProv(i),nm_=gName(i),q=GZ.q[i];
 const nearC=[];for(let j=0;j<GZ.n.length;j++){const kj=GZ.k[j];if(j===i||!(kj==='C'||kj==='A'||(kj==='P'&&GZ.q[j]>=3000)))continue;const la=GZ.a[j]/1e4,lo=GZ.o[j]/1e4;if(Math.abs(la-ll[0])>3||Math.abs(lo-ll[1])>5)continue;const d=hav(ll,[la,lo]);if(d>1)nearC.push([j,d])}
 nearC.sort((a,b)=>a[1]-b[1]);
 const kv=[[t().cat,esc(gType(i))],[t().prov,esc(PROV[pk][li()])]];if(q>0)kv.push([t().popL,q.toLocaleString(t().lang)]);
 if(k==='X'&&GZ.r[i]!=null)kv.push([t().partOf,`<button class="chip" data-g="${GZ.r[i]}" style="min-height:28px">${esc(gName(GZ.r[i]))}</button>`]);
 const sub=gType(i)+(k!=='A'?' · '+PROV[pk][li()]:'');
 body.innerHTML=spotHTML({ll,k,name:nm_,sub,zc:Math.min(GZOOM[k]+2.5,16),kv,wq:GZ.n[i]+(k==='N'||k==='R'?'':' '+PROV[pk][1]),gq:GZ.n[i]+', '+PROV[pk][1]+', Canada',
  extra:nearC.length?`<h3 class="sec">${esc(t().citNear)}</h3><ul class="list">${nearC.slice(0,4).map(([j,d])=>gRow(j,'',t().kma(Math.round(d)))).join('')}</ul>`:''});
 body.scrollTop=0;setSheet('half');setHash('local-'+i);renderPins();lazyThumbs();spotPin(ll,k,nm_);cityLabels();
 if(E){if(fly)E.flyTo(ll,GZOOM[k],{bottom:sheetPad()});else E.panTo(ll,{bottom:sheetPad()})}
 cityPhoto(i,ll)}
function openSpot(j){const f=PHR[j];if(!f)return;const p=f.properties,k=phKind(p),ll=[f.geometry.coordinates[1],f.geometry.coordinates[0]];
 clearRoute();clearCity();S.place=null;S.eco=null;S.city=-1;S.tab='places';tabs();
 const kv=[[t().addr,esc(phSub(p))]];
 body.innerHTML=spotHTML({ll,k,name:p.name,sub:phSub(p),zc:17,kv,wq:p.name+' '+(p.state||''),gq:p.name+', '+[p.city,p.state].filter(Boolean).join(', ')});
 body.scrollTop=0;setSheet('half');renderPins();lazyThumbs();spotPin(ll,k,p.name);
 if(E){const x=p.extent;if(x&&Math.abs(x[2]-x[0])>.002)E.fit([[x[3],x[0]],[x[1],x[2]]],{pad:60,bottom:sheetPad(),maxZoom:16});else E.flyTo(ll,16,{bottom:sheetPad()})}}
// photo of a city from Wikipedia (only where the page may reach it)
function cityPhoto(i,ll){if(!S.online)return;const k=GZ.k[i],pk=gProv(i),en=GOV[k+':'+GZ.n[i]];
 const titles=(k==='N'||k==='R')?[GZ.n[i]]:[GZ.n[i]+', '+PROV[pk][1],...(en?[en[1]]:[]),...(k==='C'||k==='A'||GZ.q[i]>=100000?[GZ.n[i]]:[])];
 (async()=>{for(const ti of titles){try{const s=await jget('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(ti.replace(/ /g,'_')));
   if(s.type==='disambiguation'||!s.thumbnail)continue;if(s.coordinates&&hav(ll,[s.coordinates.lat,s.coordinates.lon])>60)continue;
   const th=s.thumbnail.source;if(!th.includes('/wikipedia/commons/')||/\.svg\//i.test(th))continue;if(S.city!==i)return;
   const big=th.replace(/\/(\d+)px-/,'/960px-'),im=$('#gimg'),box=$('#gph');if(!im)return;im.onload=()=>{box.hidden=false};im.onerror=()=>{if(im.src!==th)im.src=th};im.src=big;
   const file=decodeURIComponent(th.split('/').slice(-2,-1)[0]);$('#gcred').innerHTML=`${esc(t().photo)}: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
   if(s.content_urls&&L_==='en')$('#gwl').href=s.content_urls.desktop.page;return}catch(e){}}})()}
// ---------- city names drawn on the map (used where the map has no label tiles of its own) ----------
let lblH=[],lblT=0;
let lblAt=null;
function cityLabels(ev){clearTimeout(lblT);lblT=setTimeout(()=>{
 // Leaflet: only rebuild when zoom changed or the view moved far; labels are drawn for a margin around the screen so panning never shows gaps
 if(ev==='move'&&E&&E.name==='leaflet'&&lblAt&&Math.abs(E.getZoom()-lblAt.z)<.01){const W=$('#mapwrap').getBoundingClientRect(),p=E.project(lblAt.c);if(Math.abs(p[0]-W.width/2)<W.width*.35&&Math.abs(p[1]-W.height/2)<W.height*.35)return}
 drawLabels();if(E&&E.center)lblAt={z:E.getZoom(),c:E.center()}},90)}
let cityLang=null;
function cityFC(){const f=[];for(let i=0;i<GZ.n.length;i++){const k=GZ.k[i],q=GZ.q[i];if(!'CAPL'.includes(k))continue;
 const mz=k==='C'||k==='A'?0:k==='L'?13:q>=5e5?0:q>=1.2e5?4.5:q>=4e4?5.5:q>=1.2e4?6.5:q>=4000?7.5:q>=1500?8.5:q>=600?9.5:q>=300?10.5:q>=80?11.5:12.5;
 const t=k==='C'?1:(k==='A'||q>=5e5)?2:q>=1e5?3:q>=1e4?4:5;
 f.push({type:'Feature',geometry:{type:'Point',coordinates:[GZ.o[i]/1e4,GZ.a[i]/1e4]},properties:{i,k,t,mz,r:Math.round(gImp(i)),n:gName(i)}})}
 return {type:'FeatureCollection',features:f}}
function drawLabels(){if(!E)return;const ml=E.name==='maplibre';
 if(ml){if(E.setCities&&cityLang!==L_){cityLang=L_;E.setCities(cityFC(),i=>openCity(i))}lblH.forEach(h=>h.remove());lblH=[];return}lblH.forEach(h=>h.remove());lblH=[];if(!S.showLbl)return;
 const z=E.getZoom(),b=E.bounds(),W=$('#mapwrap').getBoundingClientRect();
 const min=z<4.5?5e5:z<5.5?1.2e5:z<6.5?4e4:z<7.5?1.2e4:z<8.5?4000:z<9.5?1500:z<10.5?600:z<11.5?300:z<12.5?80:0;
 const padLa=(b[1][0]-b[0][0])*.45,padLo=(b[1][1]-b[0][1])*.45;const cand=[];
 for(let i=0;i<GN.length;i++){const k=GZ.k[i],q=GZ.q[i];
  if(k==='N'||k==='R')continue;if(k==='C'){}else if(k==='A'){}else if(k==='X'){if(ml||z<13)continue}else if(k==='L'){if(z<13)continue}else if(q<min||(q===0&&z<12.5))continue;if(i===S.city)continue;
  const la=GZ.a[i]/1e4,lo=GZ.o[i]/1e4;if(la<b[0][0]-padLa||la>b[1][0]+padLa||lo<b[0][1]-padLo||lo>b[1][1]+padLo)continue;cand.push(i)}
 cand.sort((a,c)=>gImp(c)-gImp(a));const boxes=[];const out=[];
 for(const i of cand){if(out.length>=180)break;const [x,y]=E.project(gLL(i));if(x<-W.width*.4||y<-W.height*.4||x>W.width*1.4||y>W.height*1.4)continue;
  const k=gKind(i),tier=k==='C'?1:k==='A'||GZ.q[i]>=5e5?2:GZ.q[i]>=1e5?3:GZ.q[i]>=1e4?4:k==='X'?6:5;const fs=[0,15,14,13.5,12.5,11.5,10.5][tier];
  const w=gName(i).length*fs*(k==='X'?.68:.56)+14,bx=k==='X'?[x-w/2,y-8,x+w/2,y+8]:[x-6,y-fs*.75,x+w,y+fs*.75];
  if(boxes.some(o=>bx[0]<o[2]&&bx[2]>o[0]&&bx[1]<o[3]&&bx[3]>o[1]))continue;boxes.push(bx);out.push([i,k,tier])}
 for(const [i,k,tier] of out){const el=document.createElement('div');el.className=`cl k${k} t${tier}`;el.innerHTML='<i></i><span></span>';el.querySelector('span').textContent=gName(i);el.title=gSub(i);
  lblH.push(E.marker(gLL(i),el,{anchor:'center',onClick:()=>openCity(i)}))}}

$('#sheet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pv){e.stopImmediatePropagation();openProv(b.dataset.pv);return}
 if(b.dataset.tab&&qi.value){qi.value='';S.q='';S._forceTab=true;$('#sbox').classList.remove('has')}},true);

$('#lang').addEventListener('click',()=>{if(S.city===-2&&S.prov)openProv(S.prov)});
