// ---------- motion: panel transitions with direction, staggered lists, image fade-in ----------
{
 const fwd=fn=>function(...a){S._dir='fwd';return fn.apply(this,a)};
 openPlace=fwd(openPlace);openCity=fwd(openCity);openSpot=fwd(openSpot);openProv=fwd(openProv);openRoute=fwd(openRoute);openEco=fwd(openEco);
 const bk=back;back=function(...a){S._dir='back';return bk.apply(this,a)};
 
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let vinT=0;
 new MutationObserver(recs=>{
  const added=recs.flatMap(r=>[...r.addedNodes]).filter(n=>n.nodeType===1);
  // a weather card dropped into an open panel animates on its own, without replaying the panel
  if(added.length&&added.every(n=>n.classList.contains('wxc'))){added.forEach(n=>n.classList.add('pop'));return}
  body.querySelectorAll('img').forEach(i=>{if(!(i.complete&&i.naturalWidth))i.classList.add('fi')});
  const d=S._dir||'none';S._dir=null;body.classList.remove('vin-fwd','vin-back','vin-fade');
  if(d==='none'||reduce.matches)return;
  void body.offsetWidth;body.classList.add('vin-'+d);
  // drop the entry class once it has played, so rows moved later by the filters never replay it
  clearTimeout(vinT);vinT=setTimeout(()=>body.classList.remove('vin-fwd','vin-back','vin-fade'),700);
  for(const ul of body.querySelectorAll('.list'))[...ul.children].slice(0,16).forEach((li,i)=>li.style.setProperty('--i',i));
 }).observe(body,{childList:true});
 // one-shot entry classes are removed once played, so moving the element later never replays it
 body.addEventListener('animationend',e=>{const c=e.target.classList;if(c.contains('new')||c.contains('pop')){c.remove('new','pop')}});
 // photos fade in once they have loaded
 document.addEventListener('load',e=>{const t_=e.target;if(t_.tagName==='IMG')t_.classList.add('ok')},true);
 // lazily assigned photos fade in as they arrive
 new MutationObserver(rs=>{for(const r of rs){const i=r.target;if(i.tagName==='IMG'&&!(i.complete&&i.naturalWidth)){i.classList.remove('ok');i.classList.add('fi')}}}).observe(body,{subtree:true,attributes:true,attributeFilter:['src']});
 document.addEventListener('error',e=>{const t_=e.target;if(t_.tagName==='IMG')t_.classList.add('ok')},true);
 // tab changes made by clicking a tab fade, opening a detail slides in
 $('#sheet').addEventListener('click',e=>{if(e.target.closest('[data-tab]'))S._dir='fade';else if(e.target.closest('[data-m],[data-cat],[data-more],#lang'))S._dir='none'},true);
 $('#lang').addEventListener('click',()=>{S._dir='none'},true);
 requestAnimationFrame(slideInd);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>requestAnimationFrame(slideInd));
}
