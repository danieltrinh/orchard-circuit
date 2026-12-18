// All coordinates, task timers, inventories and economy live in this model.
// Commands and ticks mutate only their supplied farm. No clock, DOM, or RNG.
const Field = (() => {
  const KEY = 'orchard-circuit.field-v2', STEP = 0.2, LIMIT = 7200
  const WIDTH = 12, HEIGHT = 7, XP = 2
  const tiers = ['Market Garden','Harvest Crew','Seed Library','Field Show']
  const crops = {}, builds = {}, upgrades = {}
  function crop(id,name,icon,tier,xp,seed,sale,picks,seconds) {
    crops[id]={id,name,icon,tier,xp,seed,sale,picks,seconds}
  }
  crop('wheat','Wheat','wheat',0,0,1,4,1,13)
  crop('radish','Radish','radish',0,0,1,3,1,7)
  crop('cabbage','Cabbage','cabbage',0,0,2,8,1,22)
  crop('carrot','Carrot','field-carrot',1,4,2,6,1,11)
  crop('peas','Green Peas','green-peas',1,6,3,4,3,14)
  crop('bok','Bok Choy','bok',1,4,1,5,1,9)
  crop('chard','Swiss Chard','chard',1,5,2,4,2,10)
  crop('corn','Corn','field-corn',2,8,3,8,2,18)
  crop('pumpkin','Pumpkin','pumpkin',2,9,4,15,1,30)
  crop('okra','Okra','okra',2,10,4,5,4,13)
  crop('garlic','Garlic','garlic',3,12,3,12,1,13)
  crop('tomato','Tomato','field-tomato',3,14,5,7,4,17)
  crop('fava','Fava Beans','fava',3,12,4,10,2,18)
  crop('pepper','Red Bell Pepper','red-bell-pepper',4,20,6,9,5,19)
  crop('melon','Watermelon','watermelon',4,22,6,30,1,44)
  crop('edamame','Edamame','edamame',4,18,4,6,4,10)
  crop('romanesco','Romanesco','romanesco',4,20,5,20,1,24)
  crop('squash','Butternut Squash','squash',4,22,6,14,3,25)
  function build(id,name,icon,tier,xp,price,info,range=0) {
    builds[id]={id,name,icon,tier,xp,price,info,range}
  }
  build('pot','Plant Pot 1 × 1','pot',0,0,5,'One independent bed.')
  build('storage','Storage Unit','depot',0,0,12,'Stores 18 more crops near the beds.')
  build('well','Water Well','well',0,0,10,'A closer refill stop for Bramble and Water Bots.')
  build('water','Water Bot','spray',1,6,14,'Waters nearby beds and refills at a well.',3)
  build('harvest','Harvest Bot','pick',2,10,20,'Picks nearby crops and takes them to storage.',3)
  build('haul','Market Hauler','haul',2,9,16,'Collects from storage in range and takes produce to the stand.',4)
  build('patch','Crop Patch 4 × 4','large',3,14,42,'Sixteen independent beds.')
  build('seed','Seeding Bot','soil',3,14,24,'Unlocks crop assignments. Plants assigned beds in range using Coins.',3)
  build('home','Bramble’s Cottage','home',0,0,0,'Bramble lives here. Stores up to 10 harvested crops.')
  build('stand','Farm Stand','stand',0,0,0,'Delivered produce sells automatically every 4 seconds.')
  function upgrade(id,type,name,tier,xp,info){ upgrades[id]={id,type,name,tier,xp,info} }
  upgrade('tank','water','Larger Tank',1,5,'3 → 6 beds per refill')
  upgrade('travel','water','Faster Travel',1,6,'50% faster travel')
  upgrade('rack','harvest','Crate Rack',4,16,'2 → 4 crops per trip')
  upgrade('delivery','harvest','Faster Delivery',2,9,'50% faster travel')
  upgrade('range','seed','Wider Range',3,12,'3 → 4 tiles of reach')
  upgrade('tray','seed','Double Tray',4,16,'2 beds per trip')
  upgrade('expand','stand','Expansion',4,18,'2 → 6 sales per batch')
  const items = {...crops,...builds}
  const blueprints = Object.values(items).filter(i=>i.tier)
  function tier(s){
    let t=1
    while(t<4 && blueprints.filter(b=>b.tier===t && s.known.includes(b.id)).length>=2) t++
    return t
  }
  function known(s,id){return !!items[id]?.name && (!items[id].tier || s.known.includes(id))}
  function buy(s,id,building){
    const u=upgrades[id], b=u||items[id]
    if(!b?.xp || b.tier>tier(s) || s.xp<b.xp || s.known.includes(id)) return false
    if(u && !s.structures.some(o=>o.id===building && o.type===u.type)) return false
    s.known.push(id)
    s.xp-=b.xp
    return true
  }
  function worker(type,base){
    return {type,base:base.id,x:base.x,y:base.y,water:3,bag:[],job:null,cycle:0,tray:1,face:1}
  }
  function structure(s,type,x,y,w=1,h=1){
    const o={type,x,y,w,h,id:s.next++,stock:[]}
    s.structures.push(o)
    if(builds[type].range) s.workers.push(worker(type,o))
    return o
  }
  function bed(s,x,y){
    const b={x,y,id:s.next++,crop:null,assigned:null,wet:false,left:0,picks:0}
    s.beds.push(b)
    return b
  }
  function fresh(){
    const s={version:2,next:1,coins:32,xp:0,known:[],workers:[],beds:[],structures:[],
      harvested:0,sold:0,revenue:0,batch:0,ticks:0,remainder:0}
    const home=structure(s,'home',1.5,1,2,2)
    structure(s,'well',4,1)
    structure(s,'stand',7.5,1,2,2)
    s.workers.push(worker('bramble',home))
    const initial=['radish','wheat','cabbage',null,'wheat','radish',null,null]
    initial.forEach((id,i)=>{
      const b=bed(s,2+i%4,3+Math.floor(i/4))
      if(id){
        sow(b,id)
        b.wet=i!==4
        b.left=[2,6,13,0,13,5][i]
      }
    })
    return s
  }
  function at(s,x,y){
    return s.beds.find(b=>b.x===x&&b.y===y) ||
      s.structures.find(o=>Math.abs(o.x-x)<o.w/2 && y<=o.y && y>o.y-o.h)
  }
  function valid(s,id,x,y){
    const n=id==='patch'?4:1
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+n>WIDTH||y+n>HEIGHT) return false
    for(let j=y;j<y+n;j++)for(let i=x;i<x+n;i++) if(at(s,i,j))return false
    return true
  }
  function place(s,id,x,y){
    const p=builds[id]?.price
    if(!p || !known(s,id) || s.coins<=p || !valid(s,id,x,y))return false
    s.coins-=p // Always leave a Coin for a starter seed.
    if(id==='patch'){
      for(let j=y;j<y+4;j++)for(let i=x;i<x+4;i++)bed(s,i,j)
    }else if(id==='pot')bed(s,x,y)
    else structure(s,id,x,y)
    return true
  }
  function sow(b,id){
    Object.assign(b,{crop:id,picks:crops[id].picks,left:crops[id].seconds,wet:false})
  }
  function plant(s,b,id){
    if(!s.beds.includes(b)||b.crop||!crops[id]?.seed||!known(s,id)||s.coins<crops[id].seed)return false
    s.coins-=crops[id].seed
    sow(b,id)
    return true
  }
  function assign(s,b,id){
    if(!known(s,'seed')||!s.beds.includes(b)||(id!==null&&(!crops[id]?.seed||!known(s,id))))return false
    b.assigned=id
    return true
  }
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const range=(s,type)=>builds[type].range + (type==='seed'&&s.known.includes('range')?1:0)
  const covers=(s,o,b)=>distance(o,b)<=range(s,o.type)
  const capacity=o=>o.type==='home'?10:o.type==='storage'?18:0
  const tank=(s,w)=>w.type==='water'&&s.known.includes('tank')?6:3
  const rack=s=>s.known.includes('rack')?4:2
  const batchSize=s=>s.known.includes('expand')?6:2
  const speed=(s,w)=>w.type==='bramble'?2.8:
    (w.type==='water'&&s.known.includes('travel')||w.type==='harvest'&&s.known.includes('delivery'))?6:4
  function nearest(w,options,can){
    let best=null,d=Infinity
    for(const o of options)if(can(o)){
      const r=distance(w,o)
      if(r<d){d=r;best=o}
    }
    return best
  }
  const baseOf=(s,w)=>s.structures.find(o=>o.id===w.base)
  function plan(s,w,busy){
    const base=baseOf(s,w), bramble=w.type==='bramble'
    const stores=s.structures, station=o=>o.type==='stand'
    const go=(action,o)=>{
      w.job={action,id:o.id,x:o.x,y:o.y,wait:2}
      busy.add(o.id)
    }
    const local=o=>!busy.has(o.id)&&(bramble||covers(s,base,o))
    const ripe=b=>b.crop && b.left===0 && local(b)
    if(w.bag.length){
      if(w.carryingToStand) return go('deliver',stores.find(station))
      const next=w.type==='harvest'&&w.bag.length<rack(s)&&nearest(w,s.beds,ripe)
      if(next) return go('pick',next)
      const store=nearest(w,stores,o=>capacity(o)>o.stock.length)
      // A full stash must not strand the only courier.
      return store?go('store',store):go('deliver',stores.find(station))
    }
    const actions=bramble?['harvest','haul','water']:[w.type]
    for(let i=0;i<actions.length;i++){
      const index=(w.cycle+i)%actions.length
      switch(actions[index]){
        case 'harvest':{
          const b=nearest(w,s.beds,ripe)
          if(b)go('pick',b)
          break
        }
        case 'water':{
          const b=nearest(w,s.beds,b=>b.crop&&!b.wet&&local(b))
          if(b)w.water?go('water',b):go('refill',nearest(w,stores,o=>o.type==='well'))
          break
        }
        case 'haul':{
          const o=nearest(w,stores,o=>capacity(o)&&o.stock.length&&local(o))
          if(o)go('collect',o)
          break
        }
        case 'seed':{
          const b=nearest(w,s.beds,b=>!b.crop&&b.assigned&&s.coins>=crops[b.assigned].seed&&local(b))
          if(b)w.tray?go('plant',b):go('restock',base)
          break
        }
      }
      if(w.job){w.cycle=(index+1)%actions.length;return}
    }
    if(distance(w,base)>.1)go('return',base)
  }
  function finish(s,w,emit){
    const {action,id}=w.job
    w.job=null
    const b=s.beds.find(b=>b.id===id),o=s.structures.find(o=>o.id===id)
    switch(action){
      case 'pick':
        if(!b.crop||b.left!==0)break
        w.bag.push(b.crop)
        s.harvested++
        s.xp+=XP
        emit?.(b,'+'+XP+' XP','xp')
        b.wet=false
        if(--b.picks)b.left=Math.ceil(crops[b.crop].seconds*.66)
        else b.crop=null
        break
      case 'water':
        if(!b.wet&&b.crop&&w.water){w.water--;b.wet=true;emit?.(b,'water')}
        break
      case 'refill': w.water=tank(s,w);break
      case 'store':
        o.stock.push(...w.bag.splice(0,capacity(o)-o.stock.length))
        break
      case 'collect':
        w.bag=o.stock.splice(0,4)
        w.carryingToStand=true
        break
      case 'deliver':
        o.stock.push(...w.bag.splice(0));w.carryingToStand=false
        if(!s.batch)s.batch=20
        break
      case 'restock':w.tray=s.known.includes('tray')?2:1;break
      case 'plant':
        if(b.assigned && plant(s,b,b.assigned)){w.tray--;emit?.(b,'−'+crops[b.crop].seed,'cost')}
        break
    }
  }
  function tick(s,emit){
    s.ticks++
    if(s.batch && --s.batch===0){
      const o=s.structures.find(o=>o.type==='stand')
      const sold=o.stock.splice(0,batchSize(s))
      const amount=sold.reduce((n,id)=>n+crops[id].sale,0)
      s.coins+=amount;s.revenue+=amount;s.sold+=sold.length
      if(o.stock.length)s.batch=20
      emit?.(o,'+'+amount+' Coins','sale')
    }
    for(const b of s.beds)if(b.wet&&b.left>0)b.left=Math.max(0,Math.round(b.left*5-1)/5)
    const busy=new Set()
    for(const w of s.workers)if(w.job&&['pick','water','collect','plant'].includes(w.job.action))busy.add(w.job.id)
    // Specialists claim local work first. Bramble fills gaps anywhere.
    for(let i=s.workers.length-1;i>=0;i--){
      const w=s.workers[i]
      if(!w.job||w.job.action==='return')plan(s,w,busy)
      const j=w.job
      if(!j)continue
      const d=distance(w,j)
      if(d>.0001){
        const portion=Math.min(1,speed(s,w)*STEP/d)
        if(Math.abs(j.x-w.x)>.01)w.face=Math.sign(j.x-w.x)
        w.x+=(j.x-w.x)*portion
        w.y+=(j.y-w.y)*portion
      }else if(--j.wait<=0)finish(s,w,emit)
    }
  }
  function advance(s,seconds,emit){
    if(!Number.isFinite(seconds)||seconds<=0)return
    const total=s.remainder+Math.min(LIMIT,seconds)
    const count=Math.floor(total/STEP+1e-8)
    s.remainder=Math.max(0,total-count*STEP)
    for(let i=0;i<count;i++){
      tick(s,emit)
      if(!s.batch && !s.beds.some(b=>b.crop) && !s.workers.some(w=>w.job||w.bag.length) && !s.structures.some(o=>o.stock.length)){
        s.ticks+=count-i-1
        break
      }
    }
  }
  return {KEY,STEP,LIMIT,WIDTH,HEIGHT,XP,tiers,crops,builds,items,upgrades,blueprints,
    tier,known,buy,fresh,at,valid,place,plant,assign,range,covers,capacity,tank,rack,batchSize,speed,advance}
})()
if(typeof module!=='undefined')module.exports=Field
