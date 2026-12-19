// ---------- extras: live weather (Open-Meteo), recents & suggestions, keyboard navigation ----------
const TX2={
pt:{wxNow:'Tempo agora',wxF:'Próximos dias',rec:'Recentes',clr:'Limpar',caps:'Capitais',wxSrc:'Previsão: Open-Meteo',wx:['Céu limpo','Poucas nuvens','Parcialmente nublado','Nublado','Neblina','Garoa','Chuva','Neve','Pancadas de chuva','Pancadas de neve','Tempestade'],feels:'agora',today:'Hoje'},
en:{wxNow:'Weather now',wxF:'Next days',rec:'Recent',clr:'Clear',caps:'Capitals',wxSrc:'Forecast: Open-Meteo',wx:['Clear sky','Mostly clear','Partly cloudy','Overcast','Fog','Drizzle','Rain','Snow','Rain showers','Snow showers','Thunderstorm'],feels:'now',today:'Today'},
fr:{wxNow:'Météo actuelle',wxF:'Prochains jours',rec:'Récents',clr:'Effacer',caps:'Capitales',wxSrc:'Prévisions : Open-Meteo',wx:['Ciel dégagé','Peu nuageux','Partiellement nuageux','Couvert','Brouillard','Bruine','Pluie','Neige','Averses','Averses de neige','Orage'],feels:'maintenant',today:'Aujourd\'hui'},
es:{wxNow:'Tiempo ahora',wxF:'Próximos días',rec:'Recientes',clr:'Borrar',caps:'Capitales',wxSrc:'Pronóstico: Open-Meteo',wx:['Despejado','Poco nuboso','Parcialmente nublado','Nublado','Niebla','Llovizna','Lluvia','Nieve','Chubascos','Chubascos de nieve','Tormenta'],feels:'ahora',today:'Hoy'}};
for(const l in TX2)Object.assign(T[l],TX2[l]);
T.pt.aboutB+='<p><b>Clima:</b> Open-Meteo (CC BY 4.0), só no navegador.</p>';T.en.aboutB+='<p><b>Weather:</b> Open-Meteo (CC BY 4.0), browser only.</p>';T.es.aboutB+='<p><b>Tiempo:</b> Open-Meteo (CC BY 4.0), solo en el navegador.</p>';
function wmo(c,day=1){const k=c===0?0:c===1?1:c===2?2:c===3?3:c<=48?4:c<=57?5:c<=67?6:c<=77?7:c<=82?8:c<=86?9:10;
 const ic=[day?'☀️':'🌙',day?'🌤️':'🌙','⛅','☁️','🌫️','🌦️','🌧️','🌨️','🌧️','🌨️','⛈️'][k];return [ic,t().wx[k]]}
const WXC=new Map();
function wxGet(ll){const k=ll[0].toFixed(1)+','+ll[1].toFixed(1),c=WXC.get(k);if(c&&Date.now()-c.t<20*60e3)return c.p;
 const p=jget(`https://api.open-meteo.com/v1/forecast?latitude=${ll[0].toFixed(3)}&longitude=${ll[1].toFixed(3)}&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=6`);
 WXC.set(k,{t:Date.now(),p});p.catch(()=>WXC.delete(k));return p}
// weather card in the detail panels
function wxCard(ll,token){if(!S.online)return;wxGet(ll).then(w=>{if(token()!==true)return;const a=body.querySelector('.acts');if(!a||!w||!w.current)return;
  const [ic,lb]=wmo(w.current.weather_code,w.current.is_day);const d=w.daily||{};const df=new Intl.DateTimeFormat(t().lang,{weekday:'short',timeZone:'UTC'});
  const days=(d.time||[]).map((s,j)=>`<li><span>${j===0?esc(t().today):esc(df.format(new Date(s+'T12:00:00Z')).replace('.',''))}</span><i>${wmo(d.weather_code[j])[0]}</i><b>${Math.round(d.temperature_2m_max[j])}°</b><small>${Math.round(d.temperature_2m_min[j])}°</small></li>`).join('');
  const el=document.createElement('div');el.className='card wxc';el.innerHTML=`<h3>${esc(t().wxNow)}</h3><div class="wxn"><span class="wi">${ic}</span><b>${Math.round(w.current.temperature_2m)}°C</b><span>${esc(lb)}</span></div><ul class="wxd">${days}</ul><p class="note">${esc(t().wxSrc)}</p>`;
  const old=body.querySelector('.wxc');if(old)old.remove();a.after(el)}).catch(()=>{})}
// weather chip on the map for the area in view (like Apple Maps)
let wxT=0;
function nearestTown(ll,maxKm){let best=-1,bd=1e9;for(let i=0;i<GZ.n.length;i++){const k=GZ.k[i];if(!(k==='C'||k==='A'||(k==='P'&&GZ.q[i]>=1000)))continue;const la=GZ.a[i]/1e4,lo=GZ.o[i]/1e4;if(Math.abs(la-ll[0])>2||Math.abs(lo-ll[1])>3.5)continue;const d=hav(ll,[la,lo]);if(d<bd){bd=d;best=i}}return bd<=maxKm?best:-1}
function wxChip(){clearTimeout(wxT);wxT=setTimeout(()=>{const c=$('#wx');if(!c||!E||!E.center)return;if(!S.online||E.getZoom()<4.5){c.hidden=true;return}
  const ll=E.center();if(ll[0]<41.5||ll[0]>84||ll[1]<-141.5||ll[1]>-52){c.hidden=true;return}
  const ti=nearestTown(ll,E.getZoom()>=9?40:150);
  wxGet(ll).then(w=>{if(!w||!w.current)return;const [ic,lb]=wmo(w.current.weather_code,w.current.is_day);
   c.innerHTML=`<span class="wi">${ic}</span><b>${Math.round(w.current.temperature_2m)}°</b>${ti>=0?`<span class="wl">${esc(gName(ti))}</span>`:''}`;c.title=lb;c.dataset.g=ti>=0?ti:'';c.hidden=false}).catch(()=>{c.hidden=true})},900)}
{const c=document.createElement('button');c.id='wx';c.hidden=true;$('#mapwrap').appendChild(c);c.onclick=()=>{if(c.dataset.g!=='')openCity(+c.dataset.g)}}
// recents
const recGet=()=>{try{return JSON.parse(localStorage.getItem('rec2'))||[]}catch(e){return []}};
function recPush(r){try{const a=recGet().filter(x=>!(x[0]===r[0]&&x[1]===r[1]));a.unshift(r);localStorage.setItem('rec2',JSON.stringify(a.slice(0,8)))}catch(e){}}
// hook detail panels
{const op=openPlace;openPlace=function(i,fly){op(i,fly);recPush(['p',i]);const p=PL[i];wxCard(p.ll,()=>S.place===i)};
 const oc=openCity;openCity=function(i,fly){oc(i,fly);recPush(['g',i]);wxCard(gLL(i),()=>S.city===i)};
 const os=openSpot;openSpot=function(j){os(j);const f=PHR[j];if(f){const ll=[f.geometry.coordinates[1],f.geometry.coordinates[0]];wxCard(ll,()=>S.city===-1)}}}
// suggestions when the search box is focused and empty
function idle(){return !S.q&&S.place===null&&S.city==null&&S.tab==='places'&&!S.route&&!S.eco}
function listSuggest(){S.sug=true;const r=recGet().filter(x=>x[0]==='p'?PL[x[1]]:GZ.n[x[1]]!=null);
 const caps=[];for(let i=0;i<GZ.n.length;i++)if(GZ.k[i]==='C'||GZ.k[i]==='A')caps.push(i);caps.sort((a,b)=>GZ.k[a]==='C'?-1:GZ.k[b]==='C'?1:gName(a).localeCompare(gName(b),t().lang));
 body.innerHTML=(r.length?`<div class="sech"><h3 class="sec">${esc(t().rec)}</h3><button class="lnk" data-clr>${esc(t().clr)}</button></div><ul class="list">${r.map(([k,i])=>k==='p'?rowHTML(PL[i]):gRow(i,'')).join('')}</ul>`:'')
 +`<h3 class="sec">${esc(t().caps)}</h3><ul class="list">${caps.map(i=>gRow(i,'')).join('')}</ul>${foot()}`;lazyThumbs()}
qi.addEventListener('focus',()=>{if(idle())listSuggest()});
qi.addEventListener('blur',()=>setTimeout(()=>{if(S.sug&&idle()&&document.activeElement!==qi){S.sug=false;listPlaces()}},260));
$('#sheet').addEventListener('click',e=>{if(e.target.closest('[data-clr]')){try{localStorage.removeItem('rec2')}catch(_){}listSuggest();qi.focus()}},true);
// arrow keys move through results, Enter opens the highlighted one
qi.addEventListener('keydown',e=>{const rows=[...body.querySelectorAll('.row')];if(!rows.length)return;let j=rows.findIndex(r=>r.classList.contains('kf'));
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(j>=0)rows[j].classList.remove('kf');j=e.key==='ArrowDown'?Math.min(rows.length-1,j+1):Math.max(0,j-1);rows[j].classList.add('kf');rows[j].scrollIntoView({block:'nearest'})}
 else if(e.key==='Enter'&&j>=0){e.preventDefault();e.stopImmediatePropagation();qi.blur();rows[j].click()}},true);
