let pinClickAt=0;
const dk=()=>{const t_=document.documentElement.dataset.theme;return t_?t_==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
// ================= Leaflet engine (works without WebGL and with blocked outside images) =================
// ================= MapLibre engine (browser with WebGL and open internet: Google-like) =================
async function MLEngine(){
 loadCSS('https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/5.6.0/maplibre-gl.min.css');
 await loadJS('https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/5.6.0/maplibre-gl.js');
 const ML=maplibregl,LL=a=>[a[1],a[0]];
 const s=await (await fetch('https://tiles.openfreemap.org/styles/liberty')).json();
 s.projection={type:'globe'};
 const DEM='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
 // On the globe, the area past 85° N/S is painted by stretching the outermost pixel row of each raster tile, which
 // shows as radial streaks around the poles. For the top/bottom tile rows, make that edge row uniform before use.
 let SATU=window.__esriBad?ESRI_LEG:ESRI,DEMU=DEM;
 if(ML.addProtocol&&window.createImageBitmap){
  const edge=async(kind,params,ac)=>{const m=params.url.match(/:\/\/(\d+)\/(\d+)\/(\d+)/),z=+m[1],x=+m[2],y=+m[3],n=2**z;
   const T=u=>u.replace('{z}',z).replace('{x}',x).replace('{y}',y),key=kind==='sat'&&ESRI!==ESRI_LEG&&!window.__esriBad;
   let r=await fetch(T(kind==='sat'?(key?ESRI:ESRI_LEG):DEM),{signal:ac&&ac.signal});
   if(key&&(!r.ok||!/image/.test(r.headers.get('content-type')||''))){window.__esriBad=true;r=await fetch(T(ESRI_LEG),{signal:ac&&ac.signal})}
   const img=b=>{if(b.byteLength<100)return false;const u=new Uint8Array(b,0,2);return (u[0]===255&&u[1]===216)||(u[0]===137&&u[1]===80)};
   if(!r.ok)throw new Error('HTTP '+r.status);let buf=await r.arrayBuffer();
   if(!img(buf)){r=await fetch(r.url,{signal:ac&&ac.signal});buf=r.ok?await r.arrayBuffer():new ArrayBuffer(0);if(!img(buf))throw new Error('bad tile')}
   if(y!==0&&y!==n-1)return {data:buf};
   try{const bmp=await createImageBitmap(new Blob([buf])),W=bmp.width,H=bmp.height,c=document.createElement('canvas');c.width=W;c.height=H;
    const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bmp,0,0);const im=g.getImageData(0,0,W,H),d=im.data,B=kind==='sat'?28:40;
    const fix=(top)=>{const row=k=>top?k:H-1-k;
     if(kind==='sat'){const C=top?[20,84,101]:[232,236,240];
      for(let k=0;k<B;k++){const a=k<2?1:1-(k-1)/(B-1),o=row(k)*W*4;for(let i=0;i<W;i++){const p=o+i*4;for(let j=0;j<3;j++)d[p+j]=Math.round(C[j]*a+d[p+j]*(1-a))}}}
     else{const dec=p=>d[p]*256+d[p+1]+d[p+2]/256-32768,h0=top?-3000:2800;
      for(let k=0;k<B;k++){const a=k<2?1:1-(k-1)/(B-1),o=row(k)*W*4;for(let i=0;i<W;i++){const p=o+i*4,h=Math.max(-32767,h0*a+dec(p)*(1-a))+32768;
       d[p]=Math.floor(h/256);d[p+1]=Math.floor(h)%256;d[p+2]=Math.floor((h-Math.floor(h))*256)}}}};
    if(y===0)fix(true);if(y===n-1)fix(false);g.putImageData(im,0,0);
    const out=await new Promise(res=>c.toBlob(res,kind==='sat'?'image/jpeg':'image/png',.92));return {data:await out.arrayBuffer()}}
   catch(_){return {data:buf}}};
  try{ML.addProtocol('capsat',(p,ac)=>edge('sat',p,ac));ML.addProtocol('capdem',(p,ac)=>edge('dem',p,ac));SATU='capsat://{z}/{x}/{y}';DEMU='capdem://{z}/{x}/{y}'}catch(_){}
 }
 s.sources.esri={type:'raster',tiles:[SATU],tileSize:256,maxzoom:19,attribution:ESRI_ATT};
 s.sources.dem={type:'raster-dem',tiles:[DEMU],encoding:'terrarium',tileSize:256,maxzoom:14,attribution:'Terrain: Mapzen/AWS'};
 s.sources.dem3={type:'raster-dem',tiles:[DEMU],encoding:'terrarium',tileSize:256,maxzoom:14};
 const ti=s.layers.findIndex(l=>l['source-layer']==='transportation'||l['source-layer']==='aeroway');
 s.layers.splice(ti,0,{id:'hillshade',type:'hillshade',source:'dem',paint:{'hillshade-exaggeration':.3,'hillshade-shadow-color':'#5a6b5a'}},{id:'sat',type:'raster',source:'esri',paint:{'raster-opacity':S.base==='sat'?1:0,'raster-opacity-transition':{duration:650},'raster-fade-duration':260,'raster-saturation':.08,'raster-contrast':.04}});
 const mob=isMob(),cb=mob?CANM:CANB;
 const map=new ML.Map({container:'map',style:s,bounds:[LL(cb[0]),LL(cb[1])],attributionControl:false,maxPitch:75,minZoom:1.3,renderWorldCopies:false});window.__mlMap=map;
 map.addControl(new ML.AttributionControl({compact:true}),'bottom-right');
 if(!mob)map.addControl(new ML.NavigationControl({showZoom:false,visualizePitch:true}),'top-right');
 map.addControl(new ML.ScaleControl({maxWidth:90,unit:'metric'}),'bottom-left');
 await new Promise(res=>map.once('style.load',res));
 // camera helper: fit with padding but never leave padding on the map (globe markers drift when padding persists)
 const cam=(b,p)=>{const c=map.cameraForBounds(b,{padding:p});return c?{center:c.center,zoom:c.zoom}:null};
 {const c0=cam([LL(cb[0]),LL(cb[1])],{top:10,left:10,right:10,bottom:mob?200:10});if(c0)map.jumpTo(c0)}
 document.querySelectorAll('.maplibregl-ctrl-attrib').forEach(e=>e.classList.remove('maplibregl-compact-show'));
 document.querySelectorAll('.maplibregl-ctrl-attrib').forEach(el=>el.addEventListener('click',()=>setTimeout(()=>el.classList.toggle('uo',el.classList.contains('maplibregl-compact-show')))));
 const ev={};const emit=(n,a)=>(ev[n]||[]).forEach(f=>f(a));
 const ECOGJ={type:'FeatureCollection',features:Object.keys(DATA.eco).map(k=>({type:'Feature',properties:{k:+k,col:ECO[k][0]},geometry:{type:'MultiPolygon',coordinates:DATA.eco[k].map(p=>p.map(r=>decR(r,1000,true)))}}))};
 const ecoBB={};for(const f of ECOGJ.features){let b=[999,999,-999,-999];for(const p of f.geometry.coordinates)for(const [x,y] of p[0]){b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)]}ecoBB[f.properties.k]=[[b[0],b[1]],[b[2],b[3]]]}
 const before=map.getStyle().layers.find(l=>l.type==='symbol'||l['source-layer']==='transportation');
 map.addSource('eco',{type:'geojson',data:ECOGJ});
 map.addLayer({id:'eco-fill',type:'fill',source:'eco',paint:{'fill-color':['get','col'],'fill-opacity':.4,'fill-opacity-transition':{duration:350}}},before&&before.id);
 map.addLayer({id:'eco-line',type:'line',source:'eco',paint:{'line-color':['get','col'],'line-width':1,'line-opacity':.8}},before&&before.id);
 map.addLayer({id:'eco-sel',type:'line',source:'eco',filter:['==',['get','k'],-1],paint:{'line-color':'#d52b1e','line-width':3}});
 map.addSource('route',{type:'geojson',data:{type:'FeatureCollection',features:[]}});
 map.addLayer({id:'route-case',type:'line',source:'route',layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':'#fff','line-width':['interpolate',['linear'],['zoom'],4,6,12,11]}});
 map.addLayer({id:'route',type:'line',source:'route',layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':'#1a73e8','line-width':['interpolate',['linear'],['zoom'],4,3.5,12,7]}});
 try{map.setSky({'sky-color':'#0b1626','horizon-color':'#9ccbf0','fog-color':'#dbeaf6','sky-horizon-blend':.5,'horizon-fog-blend':.6,'fog-ground-blend':.9,'atmosphere-blend':['interpolate',['linear'],['zoom'],0,1,5,1,8,0]})}catch(e){}

 // Apple Maps–like light palette for the normal map
 const AP={background:['background-color','#f4f2ed'],park:['fill-color','#cde8bf'],park_outline:['line-color','#bfe0ae'],landcover_wood:['fill-color','rgba(178,219,158,.55)'],landcover_grass:['fill-color','#d3ebc4'],landcover_ice:['fill-color','#ffffff'],landcover_sand:['fill-color','#f3ebcf'],landuse_residential:['fill-color','rgba(235,232,226,.65)'],water:['fill-color','#9dd3f5'],waterway_river:['line-color','#9dd3f5'],waterway_other:['line-color','#9dd3f5'],waterway_tunnel:['line-color','#9dd3f5'],building:['fill-color','#e6e2dc'],
  road_motorway:['line-color','#f7d26a'],road_motorway_casing:['line-color','#e2a93f'],road_motorway_link:['line-color','#f9dc86'],road_motorway_link_casing:['line-color','#e2a93f'],bridge_motorway:['line-color','#f7d26a'],bridge_motorway_casing:['line-color','#e2a93f'],
  road_trunk_primary:['line-color','#ffffff'],road_trunk_primary_casing:['line-color','#dcd3c2'],road_secondary_tertiary:['line-color','#ffffff'],road_secondary_tertiary_casing:['line-color','#e0dbd2'],road_link:['line-color','#ffffff'],road_link_casing:['line-color','#e0dbd2'],
  bridge_trunk_primary:['line-color','#ffffff'],bridge_trunk_primary_casing:['line-color','#dcd3c2'],bridge_secondary_tertiary:['line-color','#ffffff'],bridge_secondary_tertiary_casing:['line-color','#e0dbd2'],road_minor_casing:['line-color','#e3dfd8'],
  boundary_2:['line-color','#9b95a6'],boundary_3:['line-color','#c3bdcc']};
 const APD={background:['background-color','#25272b'],park:['fill-color','#22382a'],park_outline:['line-color','#2a4432'],landcover_wood:['fill-color','rgba(36,62,44,.6)'],landcover_grass:['fill-color','#283d2e'],landcover_ice:['fill-color','#3b4047'],landcover_sand:['fill-color','#3a372f'],landuse_residential:['fill-color','rgba(50,52,57,.6)'],water:['fill-color','#1b3247'],waterway_river:['line-color','#1b3247'],waterway_other:['line-color','#1b3247'],waterway_tunnel:['line-color','#1b3247'],building:['fill-color','#33363b'],'building-3d':['fill-extrusion-color','#3a3e44'],
  road_motorway:['line-color','#8c6c2a'],road_motorway_casing:['line-color','#5a4620'],road_motorway_link:['line-color','#7d6230'],road_motorway_link_casing:['line-color','#5a4620'],bridge_motorway:['line-color','#8c6c2a'],bridge_motorway_casing:['line-color','#5a4620'],
  road_trunk_primary:['line-color','#4a4d54'],road_trunk_primary_casing:['line-color','#2e3034'],road_secondary_tertiary:['line-color','#44474d'],road_secondary_tertiary_casing:['line-color','#2e3034'],road_link:['line-color','#44474d'],road_link_casing:['line-color','#2e3034'],
  bridge_trunk_primary:['line-color','#4a4d54'],bridge_trunk_primary_casing:['line-color','#2e3034'],bridge_secondary_tertiary:['line-color','#44474d'],bridge_secondary_tertiary_casing:['line-color','#2e3034'],road_minor:['line-color','#3d4045'],road_minor_casing:['line-color','#2c2e32'],road_service_track:['line-color','#37393e'],road_service_track_casing:['line-color','#2c2e32'],road_path_pedestrian:['line-color','#3a3c40'],bridge_street:['line-color','#3d4045'],bridge_street_casing:['line-color','#2c2e32'],tunnel_minor:['line-color','#3a3c41'],
  boundary_2:['line-color','#7b7684'],boundary_3:['line-color','#5b5764']};
 const ORIG={};for(const id of new Set([...Object.keys(AP),...Object.keys(APD)])){if(!map.getLayer(id))continue;const pr=(AP[id]||APD[id])[0];try{ORIG[id]=[pr,map.getPaintProperty(id,pr)]}catch(_){}}
 const dmq=matchMedia('(prefers-color-scheme: dark)');const dark=()=>dmq.matches;
 function palette(){const d=dark();for(const id in ORIG){const v=(d&&APD[id])||AP[id]||ORIG[id];if(v[1]==null)continue;try{map.setPaintProperty(id,v[0],v[1])}catch(_){}}}
 palette();
 const satIdx=map.getStyle().layers.findIndex(l=>l.id==='sat'),BELOW=map.getStyle().layers.slice(0,satIdx).filter(l=>l.id!=='background'&&l.type!=='background').map(l=>l.id);let belowT=0;
 // Hide the vector map under the satellite by opacity, not visibility: toggling visibility makes the map re-parse
 // every vector tile (about a second on a phone when switching back); an opacity change is instant.
 const OPA={fill:'fill-opacity',line:'line-opacity','fill-extrusion':'fill-extrusion-opacity',circle:'circle-opacity'},BOP={};
 for(const id of BELOW){const ly=map.getLayer(id),pr=ly&&OPA[ly.type];if(pr){let v;try{v=map.getPaintProperty(id,pr)}catch(_){}BOP[id]=[pr,v==null?1:v]}}
 function belowSat(hide,anim){clearTimeout(belowT);const go=()=>{for(const id of BELOW)try{const o=BOP[id];if(o){map.setPaintProperty(id,o[0]+'-transition',{duration:0,delay:0});map.setPaintProperty(id,o[0],hide?0:o[1])}else map.setLayoutProperty(id,'visibility',hide?'none':'visible')}catch(_){}};if(hide&&anim)belowT=setTimeout(go,450);else go()}
 belowSat(S.base==='sat',false);
 const SYM=map.getStyle().layers.filter(l=>l.type==='symbol').map(l=>({id:l.id,sl:l['source-layer'],tc:map.getPaintProperty(l.id,'text-color'),hc:map.getPaintProperty(l.id,'text-halo-color'),hw:map.getPaintProperty(l.id,'text-halo-width')}));
 const ROADS=map.getStyle().layers.filter(l=>l.type==='line'&&l['source-layer']==='transportation').map(l=>l.id);
 function labelStyle(sat){for(const s of SYM){const water=s.sl==='water_name'||s.sl==='waterway',place=s.sl==='place';
   const dk=!sat&&dark();const tc=sat?(water?'#bfe4ff':'#ffffff'):dk?(water?'#7fb6e6':'#e4e6e9'):(water?'#3f86c2':place?'#2b2b2b':s.tc),hc=sat?(water?'rgba(0,35,70,.6)':'rgba(0,0,0,.6)'):dk?'#1d1f22':(s.hc||'#fff'),hw=sat?1.3:(s.hw??1);
   try{if(tc)map.setPaintProperty(s.id,'text-color',tc);map.setPaintProperty(s.id,'text-halo-color',hc);map.setPaintProperty(s.id,'text-halo-width',hw);map.setPaintProperty(s.id,'text-halo-blur',sat?.8:.3)}catch(_){}}
  for(const id of ROADS)try{map.setPaintProperty(id,'line-opacity',sat?.62:1)}catch(_){}
  try{map.setPaintProperty('background','background-color',sat?'#0c2033':dark()?'#25272b':'#f4f2ed')}catch(_){}
  try{map.setLayoutProperty('building-3d','visibility',sat?'none':'visible')}catch(_){}}
 dmq.addEventListener&&dmq.addEventListener('change',()=>{palette();labelStyle(base==='sat');cityPaint();pinPaint()});
 const LANGF={pt:'name:pt',en:'name:en',es:'name:es',fr:'name:fr'};
 function setLang(l){for(const ly of map.getStyle().layers){if(ly.type!=='symbol')continue;const tf=map.getLayoutProperty(ly.id,'text-field');if(tf&&JSON.stringify(tf).includes('name'))map.setLayoutProperty(ly.id,'text-field',['coalesce',['get',LANGF[l]],['get','name:latin'],['get','name']])}}
 setLang(L_);
 let base=S.base,showLbl=true;
 const OWNL=new Set(['label_city','label_city_capital','label_town','label_village']);
 function symbols(){for(const l of map.getStyle().layers){if(l.type!=='symbol')continue;const poi=l['source-layer']==='poi';map.setLayoutProperty(l.id,'visibility',showLbl&&!OWNL.has(l.id)&&!(poi&&base==='sat')?'visible':'none')}}
 function eco(){const z=map.getZoom(),sm=base==='sat',op=sm?(z>=6.5?0:z>=5?.1:.2):(z>=8?0:z>=6.5?.12:.38);
  map.setLayoutProperty('eco-fill','visibility',S.showEco?'visible':'none');map.setLayoutProperty('eco-line','visibility',S.showEco&&(z<6.5||S.eco)?'visible':'none');
  map.setPaintProperty('eco-fill','fill-opacity',S.eco?['case',['==',['get','k'],+S.eco],Math.min(op+.15,.6),op*.25]:op);map.setFilter('eco-sel',['==',['get','k'],S.eco?+S.eco:-1])}
 map.on('zoomend',()=>{eco();emit('zoomend')});map.on('moveend',()=>emit('moveend'));
 // city names drawn by the map itself (no DOM): they stay glued to the map while dragging and zooming
 function mkImg(draw){const s=2,n=24,c=document.createElement('canvas');c.width=c.height=n*s;const g=c.getContext('2d');g.scale(s,s);draw(g,n/2);return {width:n*s,height:n*s,data:g.getImageData(0,0,n*s,n*s).data}}
 const IMG={'c-dot':g=>{g.beginPath();g.arc(12,12,4.2,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=1.6;g.strokeStyle='#3b4249';g.stroke()},
  'c-ring':g=>{g.beginPath();g.arc(12,12,5.6,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=1.6;g.strokeStyle='#3b4249';g.stroke();g.beginPath();g.arc(12,12,2.4,0,7);g.fillStyle='#3b4249';g.fill()},
  'c-star':g=>{g.beginPath();g.arc(12,12,9,0,7);g.fillStyle='#d52b1e';g.fill();g.lineWidth=2;g.strokeStyle='#fff';g.stroke();g.beginPath();for(let k=0;k<10;k++){const r=k%2?2.4:5.6,a=-Math.PI/2+k*Math.PI/5;g.lineTo(12+r*Math.cos(a),12+r*Math.sin(a))}g.closePath();g.fillStyle='#fff';g.fill()}};
 for(const k in IMG)if(!map.hasImage(k))map.addImage(k,mkImg(IMG[k]),{pixelRatio:2});
 let cityOn=false;
 function cityPaint(){if(!map.getLayer('cities'))return;const sat=base==='sat',dk=!sat&&dark();
  map.setPaintProperty('cities','text-color',sat?'#ffffff':dk?'#e9ecef':'#1f2328');map.setPaintProperty('cities','text-halo-color',sat?'rgba(0,0,0,.75)':dk?'#16181b':'rgba(255,255,255,.95)');
  map.setPaintProperty('cities','text-halo-width',sat?1.4:1.6);map.setPaintProperty('cities','text-halo-blur',sat?.6:.3)}
 map.on('click',e=>{if(Date.now()-pinClickAt<350)return;const f=S.showEco&&map.queryRenderedFeatures(e.point,{layers:['eco-fill']})[0];emit('mapclick',f?f.properties.k:null)});
 map.on('mouseenter','eco-fill',()=>{if(map.getZoom()<7)map.getCanvas().style.cursor='pointer'});map.on('mouseleave','eco-fill',()=>{map.getCanvas().style.cursor=''});
 // ---------- places drawn by the map itself: GPU clusters, pins, route stops (no DOM markers) ----------
 const DPR=Math.min(3,Math.max(2,Math.round(window.devicePixelRatio||2)));
 const svgImg=(svg,w,h)=>new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=w*DPR;c.height=h*DPR;const g=c.getContext('2d');g.drawImage(im,0,0,c.width,c.height);res({width:c.width,height:c.height,data:g.getImageData(0,0,c.width,c.height).data})};im.onerror=()=>res(null);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
 const pinSvg=c=>`<svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="-3 -2 36 44"><defs><filter id="s" x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.3" flood-color="#000" flood-opacity=".35"/></filter></defs><path filter="url(#s)" d="M15 37C15 37 2 23.5 2 14a13 13 0 0 1 26 0c0 9.5-13 23-13 23z" fill="${CAT[c][0]}" stroke="#fff" stroke-width="2"/><g transform="translate(7.5 6.5) scale(.625)" fill="#fff">${ICON[c]}</g></svg>`;
 const pinsReady=Promise.all([svgImg('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><defs><filter id="s"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-color="#000" flood-opacity=".4"/></filter></defs><circle filter="url(#s)" cx="24" cy="24" r="20.5" fill="#1f2328" fill-opacity=".93" stroke="#fff" stroke-width="3"/></svg>',48,48).then(im=>{if(im&&!map.hasImage('clu'))map.addImage('clu',im,{pixelRatio:DPR})}),...Object.keys(CAT).map(async c=>{const im=await svgImg(pinSvg(c),36,44);if(im&&!map.hasImage('pin-'+c))map.addImage('pin-'+c,im,{pixelRatio:DPR})})]);
 const EMPTY={type:'FeatureCollection',features:[]};let pinsOn=false,hovI=null,selI=null,pinH={};
 const PINLAY=['pl-clu','pl-pin','pl-hov','pl-sel'];
 function pinPaint(){if(!pinsOn)return;const sat=base==='sat',dk=!sat&&dark();
  for(const id of ['pl-pin','pl-hov','pl-sel']){map.setPaintProperty(id,'text-color',sat?'#ffffff':dk?'#eef0f2':'#1f2328');map.setPaintProperty(id,'text-halo-color',sat?'rgba(0,0,0,.78)':dk?'#16181b':'rgba(255,255,255,.96)');map.setPaintProperty(id,'text-halo-width',sat?1.5:1.7);map.setPaintProperty(id,'text-halo-blur',sat?.6:.3)}}
 const pinLayout=(size,label)=>({'icon-image':['concat','pin-',['get','c']],'icon-anchor':'bottom','icon-offset':[0,4],'icon-size':size,'icon-allow-overlap':true,'icon-ignore-placement':size>1,
  'text-field':label,'text-font':['literal',['Noto Sans Bold']],'text-size':size>1?14:12.5,'text-anchor':'left','text-offset':[1.35,-1.75],'text-optional':true,'text-max-width':12,'symbol-sort-key':['get','r']});
 function setupPins(){if(pinsOn)return;pinsOn=true;const R=isMob()?44:50;
  map.addSource('pl',{type:'geojson',data:EMPTY,cluster:true,clusterRadius:R,clusterMaxZoom:8,clusterMinPoints:2});
  map.addSource('pl-one',{type:'geojson',data:EMPTY});map.addSource('pl-all',{type:'geojson',data:EMPTY});map.addSource('stops',{type:'geojson',data:EMPTY});
  // clusters are symbols (not circles) so they take part in label collision: city names never sit on top of them
  map.addLayer({id:'pl-clu',type:'symbol',source:'pl',filter:['has','point_count'],layout:{'icon-image':'clu','icon-size':['/',['+',30,['min',14,['*',1.4,['get','point_count']]]],44],'icon-allow-overlap':true,
   'text-field':['get','point_count_abbreviated'],'text-font':['literal',['Noto Sans Bold']],'text-size':13,'text-allow-overlap':true},paint:{'text-color':'#ffffff'}});
  map.addLayer({id:'pl-pin',type:'symbol',source:'pl',filter:['!',['has','point_count']],layout:pinLayout(1,['step',['zoom'],'',7,['get','n']])});
  map.addLayer({id:'pl-hov',type:'symbol',source:'pl-all',filter:['==',['get','i'],-1],layout:pinLayout(1.22,['step',['zoom'],'',7,['get','n']])});
  map.addLayer({id:'pl-sel',type:'symbol',source:'pl-one',filter:['==',['get','sel'],1],layout:{...pinLayout(1.22,['get','n']),'text-allow-overlap':true},paint:{'icon-translate':[0,0],'icon-translate-anchor':'viewport'}});
  map.addLayer({id:'stop-dot',type:'circle',source:'stops',paint:{'circle-color':'#1a73e8','circle-radius':11,'circle-stroke-color':'#ffffff','circle-stroke-width':2.5,'circle-pitch-alignment':'viewport'}});
  map.addLayer({id:'stop-n',type:'symbol',source:'stops',layout:{'text-field':['get','n'],'text-font':['literal',['Noto Sans Bold']],'text-size':12,'text-allow-overlap':true,'text-ignore-placement':true},paint:{'text-color':'#ffffff'}});
  pinPaint();
  const cur=v=>()=>{map.getCanvas().style.cursor=v};
  for(const id of ['pl-clu','pl-pin','pl-hov','pl-sel','stop-dot']){map.on('mouseenter',id,cur('pointer'));map.on('mouseleave',id,cur(''))}
  map.on('click','pl-clu',async ev=>{pinClickAt=Date.now();const f=ev.features[0];if(!f)return;const src=map.getSource('pl');
   try{const r=src.getClusterLeaves(f.properties.cluster_id,1000,0);const lv=r&&r.then?await r:r;if(lv&&lv.length&&pinH.onCluster){const la=lv.map(x=>x.geometry.coordinates[1]),lo=lv.map(x=>x.geometry.coordinates[0]);
     pinH.onCluster([[Math.min(...la),Math.min(...lo)],[Math.max(...la),Math.max(...lo)]]);return}}catch(_){}
   map.easeTo({center:f.geometry.coordinates,zoom:Math.min(map.getZoom()+2,12),duration:700})});
  const hit=ev=>{const f=ev.features&&ev.features[0];return f&&f.properties.i!=null?+f.properties.i:null};
  for(const id of ['pl-pin','pl-hov','pl-sel'])map.on('click',id,ev=>{const i=hit(ev);if(i!=null){pinClickAt=Date.now();pinH.onPlace&&pinH.onPlace(i)}});
  map.on('click','stop-dot',ev=>{const f=ev.features[0];pinClickAt=Date.now();if(f&&f.properties.i>=0)pinH.onPlace&&pinH.onPlace(+f.properties.i)});
  const PINF=['!',['has','point_count']];
  const hover=i=>{if(i===hovI)return;hovI=i;map.setFilter('pl-hov',['==',['get','i'],i==null?-1:i]);map.setFilter('pl-pin',i==null?PINF:['all',PINF,['!=',['get','i'],i]]);if(i==null){pinH.onLeave&&pinH.onLeave();return}
   const f=PL[i];if(!f)return;const p=map.project(LL(f.ll)),r=map.getContainer().getBoundingClientRect();pinH.onHover&&pinH.onHover(i,{left:r.left+p.x-18,right:r.left+p.x+18,top:r.top+p.y-46,bottom:r.top+p.y,width:36,height:46})};
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){let raf=0;
   map.on('mousemove',ev=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(!pinsOn||map.isMoving())return;const f=map.queryRenderedFeatures(ev.point,{layers:['pl-hov','pl-sel','pl-pin']})[0];hover(f&&f.properties.i!=null?+f.properties.i:null)})});
   map.getCanvas().addEventListener('mouseleave',()=>hover(null));map.on('movestart',()=>hover(null))}}
 // the selected place's name goes to whichever side of the pin has room (never under the right-hand buttons)
 function selSide(){if(!pinsOn||selI==null||selI<0||!PL[selI])return;const p=map.project(LL(PL[selI].ll)),W=map.getContainer().clientWidth,right=p.x>W-200;
  if(right!==selSide.r){selSide.r=right;map.setLayoutProperty('pl-sel','text-anchor',right?'right':'left');map.setLayoutProperty('pl-sel','text-offset',right?[-1.35,-1.75]:[1.35,-1.75])}}
 map.on('moveend',selSide);
 async function setPins(o){await pinsReady;setupPins();pinH=o;
  map.getSource('pl').setData(o.fc||EMPTY);map.getSource('pl-all').setData(o.all||EMPTY);const one=o.one||EMPTY;map.getSource('pl-one').setData(one);map.getSource('stops').setData(o.stops||EMPTY);
  const s=o.sel==null?-1:o.sel;if(s!==selI){selI=s;if(s>=0){map.setPaintProperty('pl-sel','icon-translate-transition',{duration:0,delay:0});map.setPaintProperty('pl-sel','icon-translate',[0,-16]);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{map.setPaintProperty('pl-sel','icon-translate-transition',{duration:420,delay:0});map.setPaintProperty('pl-sel','icon-translate',[0,0])}))}}
  hovI=null;map.setFilter('pl-hov',['==',['get','i'],-1]);map.setFilter('pl-pin',['!',['has','point_count']]);selSide();for(const id of PINLAY)map.setLayoutProperty(id,'visibility',o.stops?'none':'visible')}
 const pad=b=>({top:0,left:0,right:0,bottom:b||0});
 return {name:'maplibre',has3d:true,setPins,
  getZoom:()=>map.getZoom(),project:ll=>{const p=map.project(LL(ll));return [p.x,p.y]},
  hidden:ll=>{try{const tr=map.transform;return !!(tr.isLocationOccluded&&tr.isLocationOccluded(new ML.LngLat(ll[1],ll[0])))}catch(_){return false}},
  marker(ll,el,o){el.addEventListener('click',e=>{pinClickAt=Date.now();e.stopPropagation();o.onClick&&o.onClick()});if(o.onEnter){el.addEventListener('mouseenter',o.onEnter);el.addEventListener('mouseleave',o.onLeave)}
   const m=new ML.Marker({element:el,anchor:o.anchor,opacityWhenCovered:'0'}).setLngLat(LL(ll)).addTo(map);return {remove:()=>m.remove()}},
  flyTo(ll,z,o={}){map.flyTo({center:LL(ll),zoom:z,offset:[0,-(o.bottom||0)/2],pitch:o.pitch??map.getPitch(),duration:1400,essential:true})},
  panTo(ll,o={}){map.easeTo({center:LL(ll),offset:[0,-(o.bottom||0)/2],duration:600})},
  fit(b,o={}){const p=o.pad||40,m=isMob(),c=cam([LL(b[0]),LL(b[1])],{top:p+(m?56:20),left:p+(m?56:0),right:p+(m?56:50),bottom:p+(o.bottom||0)});if(c)map.flyTo({...c,zoom:Math.min(c.zoom,o.maxZoom||13),duration:1000,essential:true})},
  fitEco(k,o={}){const m=isMob(),c=cam(ecoBB[k],{top:m?80:40,left:m?80:24,right:m?80:70,bottom:24+(o.bottom||0)});if(c)map.flyTo({...c,duration:1100,pitch:0,essential:true})},
  fitCanada(a){const m=isMob(),c=m?CANM:CANB,k=cam([LL(c[0]),LL(c[1])],{top:10,left:10,right:10,bottom:m?200:10});if(k)map.flyTo({...k,duration:a?1100:0,pitch:0,bearing:0,essential:true})},
  zoomBy:d=>map.easeTo({zoom:map.getZoom()+d,duration:300}),resize:()=>map.resize(),
  setBase(b){base=b;labelStyle(b==='sat');cityPaint();pinPaint();belowSat(b==='sat',true);map.setPaintProperty('sat','raster-opacity-transition',{duration:260,delay:0});map.setPaintProperty('sat','raster-opacity',b==='sat'?1:0);map.setPaintProperty('hillshade','hillshade-exaggeration',b==='sat'?0:.3);symbols();eco()},
  setEco:eco,setLabels(on){showLbl=on;symbols()},
  setRoute(line){map.getSource('route').setData(line?{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:line.map(LL)}}:{type:'FeatureCollection',features:[]})},
  set3d(on){if(on){map.setTerrain({source:'dem3',exaggeration:1.35});map.easeTo({pitch:62,bearing:map.getBearing()||-15,zoom:Math.max(map.getZoom(),9),duration:1200})}else{map.setTerrain(null);map.easeTo({pitch:0,bearing:0,duration:900})}},
  setCities(fc,onClick){const src=map.getSource('cities');if(src){src.setData(fc);return}
   map.addSource('cities',{type:'geojson',data:fc});
   map.addLayer({id:'cities',type:'symbol',source:'cities',minzoom:2.2,filter:['>=',['zoom'],['get','mz']],layout:{'icon-image':['match',['get','k'],'C','c-star','A','c-ring','c-dot'],'icon-size':1,
    'text-field':['get','n'],'text-font':['case',['<=',['get','t'],2],['literal',['Noto Sans Bold']],['literal',['Noto Sans Regular']]],'text-size':['match',['get','t'],1,15,2,14,3,13.5,4,12.5,11.5],
    'text-anchor':'left','text-offset':['match',['get','k'],'C',['literal',[1.05,0]],['literal',[.75,0]]],'text-justify':'left','symbol-sort-key':['-',1000,['get','r']],'text-padding':3,'icon-padding':1,'visibility':showLbl?'visible':'none'},paint:{}});
   cityPaint();map.on('click','cities',ev=>{const f=ev.features&&ev.features[0];if(f){pinClickAt=Date.now();onClick(f.properties.i)}});
   map.on('mouseenter','cities',()=>{map.getCanvas().style.cursor='pointer'});map.on('mouseleave','cities',()=>{map.getCanvas().style.cursor=''})},
  ready(){return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res()}};if(map.areTilesLoaded&&map.areTilesLoaded())return setTimeout(fin,80);map.once('idle',fin);setTimeout(fin,3500)})},
  setLang,preload(){},center(){const c=map.getCenter();return [c.lat,c.lng]},bounds(){const b=map.getBounds();return [[b.getSouth(),b.getWest()],[b.getNorth(),b.getEast()]]},on(n,f){(ev[n]=ev[n]||[]).push(f)}};
}
