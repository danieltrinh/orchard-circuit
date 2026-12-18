const F=Field, $=x=>document.getElementById(x), map=farmView($('field'));
let s=F.fresh(), tab='plant', sel='radish', bld=null, place=null, hover=null, flash='', until=0, contextId=null;
try{const raw=JSON.parse(localStorage.getItem(F.KEY)||'null');if(raw&&raw.game===F.KEY&&raw.state?.version===2&&Array.isArray(raw.state.structures)&&raw.state.structures.some(x=>x.type==='stand')&&Array.isArray(raw.state.beds)){s=raw.state;F.advance(s,Math.max(0,(Date.now()-raw.saved)/1000))}}catch{}
function save(){try{localStorage.setItem(F.KEY,JSON.stringify({game:F.KEY,state:s,saved:Date.now()}))}catch{}}
function tell(t){flash=t;until=performance.now()+4500;refresh()}
const btn=(name,fn,{icon,disabled=false,on=false,extra=''}={})=>{const b=document.createElement('button');b.disabled=disabled;b.type='button';b.setAttribute('aria-pressed',on);if(icon){const i=document.createElement('img');i.alt='';i.src=artPath(icon);b.append(i)}const label=document.createElement('span');label.textContent=name;if(extra){const br=document.createElement('br'), sm=document.createElement('small');sm.textContent=extra;label.append(br,sm)}b.append(label);b.onclick=fn;$('panel').append(b);return b};
function text(t,css){const d=document.createElement('div');if(css)d.className=css;d.textContent=t;$('panel').append(d)}
function stats(){
 $('wallet').textContent=s.coins+' Coins · '+s.xp+' XP';
 $('hint').textContent=performance.now()<until?flash:tab==='plant'?'Choose a crop, then tap an empty bed. Harvests earn XP; the stand sells for Coins.':tab==='build'?'Choose a structure, then tap an empty tile. Bot stations show their coverage.':tab==='tree'?'Spend XP once per blueprint. Two discoveries in a tier open the next.':tab==='inspect'?'Tap a bed, bot station, or the Farm Stand.':'Place and grow a farm at your pace.';
}
function refresh(){
 stats();$('panel').replaceChildren();
 document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tab===tab));
 if(tab==='plant')for(const c of Object.values(F.crops).filter(x=>F.known(s,x.id)))btn(c.name,()=>{sel=c.id;refresh()},{icon:c.icon,on:c.id===sel,extra:c.seed+(c.seed===1?' Coin':' Coins')+' to plant · sells '+c.sale+' · '+c.picks+' harvest'+(c.picks===1?'':'s')});
 if(tab==='build')for(const b of Object.values(F.builds).filter(x=>x.price&&F.known(s,x.id)))btn(b.name,()=>{place=b.id;refresh()},{icon:b.icon,on:b.id===place,extra:b.price+' Coins'});
 if(tab==='tree')for(let t=1;t<=4;t++){
  text('Tier '+t+' · '+F.tiers[t-1]+(t>F.tier(s)?' · Locked':''),'tier');
  for(const b of F.blueprints.filter(x=>x.tier===t))btn(b.name,()=>{if(F.buy(s,b.id)){save();tell(b.name+' blueprint unlocked.')}},{icon:b.icon,disabled:t>F.tier(s)||F.known(s,b.id)||s.xp<b.xp,extra:F.known(s,b.id)?'Unlocked':b.xp+' XP'});
 }
 if(tab==='inspect'){
  const o=[...s.structures,...s.beds].find(x=>x.id===contextId);
  if(o?.type){
   text(F.builds[o.type].name+' · '+F.builds[o.type].info,'tier');
   for(const u of Object.values(F.upgrades).filter(u=>u.type===o.type))btn(u.name,()=>{if(F.buy(s,u.id,o.id)){save();tell(u.name+' applied to all of this type.')}},{disabled:s.known.includes(u.id)||u.tier>F.tier(s)||s.xp<u.xp,extra:s.known.includes(u.id)?'Active':u.info+' · '+u.xp+' XP'});
  }else if(o){
   text(o.crop?F.crops[o.crop].name+(o.left===0?' · Ready to harvest':' · Growing'):'Empty bed','tier');
   if(F.known(s,'seed')){
    btn('No crop assignment',()=>{F.assign(s,o,null);save();refresh()},{on:o.assigned===null});
    for(const c of Object.values(F.crops).filter(x=>F.known(s,x.id)))btn('Assign '+c.name,()=>{F.assign(s,o,c.id);save();refresh()},{icon:c.icon,on:o.assigned===c.id});
   }
  }
 }
 if(tab==='help')text('Bramble tends the starter crops and carries them to the stand. Plant for a steady supply, then unlock water, harvesting and seeding automation with XP. Save and offline progress stay in this browser.');
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;place=null;refresh()});
$('plus').onclick=()=>map.changeZoom(.25);$('minus').onclick=()=>map.changeZoom(-.25);
let drag=null;
$('field').onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0};$('field').setPointerCapture(e.pointerId)};
$('field').onpointermove=e=>{hover=map.hit(e.clientX,e.clientY);if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.dist+=Math.hypot(dx,dy);if(drag.dist>7)map.pan(dx,dy);drag.x=e.clientX;drag.y=e.clientY}};
$('field').onpointerup=e=>{if(!drag||drag.dist>7){drag=null;return}drag=null;const a=map.hit(e.clientX,e.clientY),o=F.at(s,a.x,a.y);if(tab==='build'&&place){if(F.place(s,place,a.x,a.y)){save();tell(F.builds[place].name+' placed.')}else tell('Cannot build on this tile or with these Coins.');return}if(tab==='plant'&&o&&!o.type&&!o.crop){if(F.plant(s,o,sel)){save();tell(F.crops[sel].name+' planted.')}else tell('Not enough Coins to plant.');return}if(o){contextId=o.id;bld=o;tab='inspect';refresh()}};
$('field').onpointercancel=()=>{drag=null};
new ResizeObserver(()=>map.size()).observe($('field'));
let prev=performance.now(),acc=0,lastSave=prev,lastUi=prev,digest='',pausedAt=null;
document.addEventListener('visibilitychange',()=>{if(document.hidden){pausedAt=Date.now();save()}else if(pausedAt!==null){F.advance(s,(Date.now()-pausedAt)/1000);pausedAt=null;prev=performance.now();refresh();save()}});
window.addEventListener('pagehide',save);
function frame(now){if(!document.hidden){const dt=Math.min(.25,(now-prev)/1000);F.advance(s,dt,map.emit);map.draw(s,{hover,selected:bld,build:tab==="build"&&hover?place:null},now/1000,dt);if(now-lastSave>3000){save();lastSave=now}if(now-lastUi>350){const currency=s.coins+' '+s.xp+' '+F.tier(s);if(currency!==digest&&(tab==='tree'||tab==='build'||tab==='inspect'))refresh();else stats();lastUi=now;digest=currency}}prev=now;requestAnimationFrame(frame)}
refresh();requestAnimationFrame(frame);
