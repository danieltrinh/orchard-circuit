const artPath = icon => icon==='stand' ? 'art/stand.svg' : 'icons/'+icon+'.png'
function farmView(canvas){
  const {P,pen,rand,ink,wood,cream,tree,blossoms,fence,rim,vista,cottage,well}=Meadow
  const {WIDTH,HEIGHT,crops,builds,covers,at,valid}=Field
  const ctx=canvas.getContext('2d',{alpha:false})
  const back=document.createElement('canvas'), layer=document.createElement('canvas')
  const c=layer.getContext('2d'), p=pen(c), {r,oval,box,star,move,line}=p
  const images={}
  function load(id,src){const i=new Image();i.onload=()=>images[id]=i;i.src=src}
  for(const item of Object.values(Field.items))load(item.icon,artPath(item.icon))
  load('bramble','art/bramble.svg')
  const TW=32
  let TH,W,H,X,Y,scale,zoom=1,dx=0,dy=0,rect,dirty=true
  const posX=x=>Math.round((x+.5)*TW),posY=y=>Math.round((y+.5)*TH)
  const offsets=new Map(),effects=[]
  function size(){
    rect=canvas.getBoundingClientRect()
    const {width:w,height:h}=rect
    if(!w||!h)return
    const dpr=Math.min(devicePixelRatio||1,2)
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    const top=h>375?66:36, bottom=h>375?72:38
    scale=Math.max(.64,Math.min(w/(TW*WIDTH+34),(h-top-bottom)/206))*zoom
    W=Math.round(w/scale);H=Math.round(h/scale)
    TH=Math.max(25,Math.min(37,Math.floor(((h-top-bottom)/scale*zoom-22)/HEIGHT)))
    back.width=layer.width=W;back.height=layer.height=H
    c.imageSmoothingEnabled=false
    position()
  }
  function position(){
    const clamp=(v,m)=>Math.max(-m,Math.min(v,m))
    dx=clamp(dx,Math.max(0,(TW*WIDTH-W)/2+14))
    dy=clamp(dy,Math.max(0,(TH*HEIGHT-H)/2+72/scale))
    X=Math.round((W-TW*WIDTH)/2+dx)
    Y=Math.round((H-TH*HEIGHT)/2+dy+Math.min(13,H*.042))
    dirty=true
  }
  function changeZoom(n){
    zoom=n?Math.max(1,Math.min(2.2,zoom+n)):1
    if(zoom===1)dx=dy=0
    size()
    return zoom
  }
  function pan(x,y){dx+=x/scale;dy+=y/scale;position()}
  function hit(x,y){
    const a=canvas.getBoundingClientRect()
    return {x:Math.floor(((x-a.left)*W/a.width-X)/TW),y:Math.floor(((y-a.top)*H/a.height-Y)/TH)}
  }
  function background(){
    const g=back.getContext('2d'), q=pen(g), {r,oval,move}=q
    const rng=rand(346), w=WIDTH*TW,h=HEIGHT*TH
    vista(q,P,W,H,Math.max(24,Y-24),0)
    move(X,Y,()=>{
      for(const side of [-1,1]){
        const u=side<0?-98:w+98
        for(let i=0;i<5;i++){
          const v=i*60+18, a=u+side*(rng()*28-14)
          oval(P.wave,a,v+7,62,48);oval(P.shore,a,v+4,62,48);oval(P.grass,a,v,62,48)
          for(let j=0;j<6;j++)tree(q,P,a+rng()*68-34,v+j*10-26,1+j%2,37*i+j)
        }
        for(let j=0;j<11;j++){
          const x=u-side*(80-rng()*25),y=rng()*h
          oval('#247d79',x,y+1,4,2);oval('#98ca4f',x,y,4,2);r(P.water,x+1,y,4)
          if(j%3===0){oval('#ed6894',x,y-2,3,2);r('#ffedef',x-1,y-4,2,2)}
        }
      }
      rim(q,P,0,0,w,h)
      for(let i=0;i<1350;i++){
        const x=rng()*w,y=rng()*h
        r(i%3?P.hi:P.low,x,y,1+rng()*3)
        if(i%4===0){r(P.low,x,y-1);r(P.low,x+2,y-2)}
      }
      function path(x,y){
        oval('#deb465',x,y+1,10,7);oval('#f6d589',x,y-1,10,7)
        for(let j=0;j<15;j++)r(j%2?'#eac16f':'#ffe4a1',x+rng()*16-8,y+rng()*10-6,2)
      }
      for(let x=posX(1.5);x<=posX(7.5);x+=6)path(x,posY(2))
      for(let x of [1.5,4,7.5])for(let j=0;j<TH;j+=5)path(posX(x),posY(2)-j)
      for(let i=0;i<35;i++){
        const x=rng()*(w-12)+6,y=rng()*(h-10)+5
        if(y>TH&&y<TH*3&&x>50&&x<270)continue
        for(let j=0;j<3;j++)blossoms(q,x+rng()*10-5,y+rng()*8-4,[cream,'#ffce49','#ff8c72'][j])
      }
      for(const a of [2,w-98])fence(q,a,0,96)
      for(const a of [1,w-65])fence(q,a,h+1,64)
      for(const [x,y] of [[1,10],[w-2,11],[2,h-4],[w-5,h-3]]){
        for(let j=0;j<11;j++){
          const u=x+(rng()*14-2)*(x<10?1:-1),v=y+rng()*11-5
          oval('#3e8043',u,v,6,4);oval('#74af3a',u,v-2,5,3);r('#bbdc53',u-3,v-4,4)
          blossoms(q,u,v-3,j%2?'#ff7755':cream)
        }
        r('#428847',x,y-19,2,16)
        oval('#eba02c',x,y-19,6,6);oval('#ffdb3e',x,y-20,5,5);oval(wood,x,y-20,3,3)
      }
    })
    dirty=false
  }
  function sprite(key,x,y,n){
    if(images[key])c.drawImage(images[key],Math.round(x-n/2),Math.round(y-n/2),n,n)
  }
  function crate(x,y,stock){
    if(!stock.length)return
    move(x,y,()=>{
      box('#bd6d38',-8,-8,17,10);r('#ffd072',-7,-7,15,2);r(wood,-7,-3,15)
      sprite(crops[stock[0]].icon,0,-9,13)
    })
  }
  function stand(o){
    for(let x of [-23,19]){box('#b86836',x,-30,5,34);r('#ffbd5c',x+1,-28,2,27)}
    box('#a55833',-26,-10,53,15);r('#f79e42',-24,-9,49,9)
    for(let j=-22;j<25;j+=6)r('#c57a39',j,-9,1,10)
    box('#ffca68',-28,-12,57,5)
    for(let j=0;j<13;j++){
      const n=Math.round(j*.42)
      r(ink,-23-n,-36+j,47+n*2,3)
      for(let k=0;k<7;k++){
        const w=(45+n*2)/7
        r(k%2?'#ffeeb7':j<3?'#ff8961':'#eb513c',-22-n+k*w,-35+j,w+.5)
      }
    }
    for(let j=0;j<7;j++){
      oval(ink,-24+j*8,-21,4,4);oval(j%2?'#ffd88a':'#b73238',-24+j*8,-22,4,4)
    }
    for(let j=0;j<5;j++)sprite(['field-tomato','field-carrot','cabbage','field-corn','radish'][j],j*8-16,-14,11)
    oval(ink,0,-3,6,6);oval('#ffac23',0,-3,5,5);oval('#ffed77',0,-4,4,4);r('#c4731a',-1,-6,2,5)
    crate(22,5,o.stock)
  }
  const accent={water:'#53caff',seed:'#a7ea4f',harvest:'#ff7958',haul:'#ffce48'}
  function structure(o,t){
    const kind=o.type
    move(posX(o.x),posY(o.y)+8,()=>{
      oval('#3d692c66',0,1,o.w===2?31:14,5)
      if(kind==='home'){cottage(p,'home',t);crate(22,6,o.stock)}
      else if(kind==='well')well(p,t)
      else if(kind==='stand')stand(o)
      else if(kind==='storage'){sprite('depot',0,-11,31);crate(6,3,o.stock)}
      else{
        box('#686579',-13,-7,27,12);r(accent[kind],-10,0,21,2)
        box('#fff0be',-10,-20,21,16);sprite(builds[kind].icon,0,-14,17)
      }
    })
  }
  function plot(b,t){
    const h=TH-4, y=-Math.floor(h/2)
    move(posX(b.x),posY(b.y),()=>{
      box('#904329',-15,y,31,h+2);r('#ffbe64',-14,y+1,29,h-3)
      box(b.wet?'#7b4939':'#b56c40',-13,y+2,27,h-5,'#753e2e')
      for(let i=0;i<3;i++)r(b.wet?'#60382e':'#904a2c',-11,(i-1)*5,23,2)
      for(let x of [-12,11])r('#ffe891',x,y+h-3,2,2)
      if(!b.crop){
        r(cream,-4,-1,9,3);r(cream,-1,-4,3,9)
      }else{
        const progress=1-b.left/crops[b.crop].seconds
        if(progress<.32){
          for(let x of [-5,4]){
            r('#234932',x,0,2,4);oval('#386333',x-2,0,3,2);oval('#71b845',x+2,-2,3,2)
            r('#d2ec76',x+1,-3,3)
          }
        }else{
          const n=b.left?Math.floor(13+progress*11):27
          oval('#52281977',0,5,10,3)
          sprite(crops[b.crop].icon,0,b.left?-3:-5+Math.sin(t*4),n)
        }
        if(!b.wet){
          oval(ink,10,y+4,4,4);oval('#53dbff',10,y+4,3,3);r(cream,9,y+3,2,1)
        }else if(!b.left){
          star(10,y+3,'#ffff87',2+Math.round(Math.sin(t*5)))
          star(-10,0,cream,1)
        }else{
          r('#582d24',-11,y+h-5,23,3);r('#a1e660',-10,y+h-4,Math.round(progress*21))
        }
      }
      if(b.assigned){box(cream,-15,y-1,11,11);sprite(crops[b.assigned].icon,-10,y+4,10)}
    })
  }
  function outline(x,y,w,h,color){
    const a=x*TW+1,b=y*TH+1,u=w*TW-2,v=h*TH-2
    r(color,a,b,u,2);r(color,a,b+v-2,u,2);r(color,a,b,2,v);r(color,a+u-2,b,2,v)
  }
  function overlay(s,ui){
    const o=ui.build?{type:ui.build,...ui.hover}:ui.selected
    if(!o)return
    if(ui.build||builds[o.type]?.range){
      for(let x=0;x<WIDTH;x++)for(let y=0;y<HEIGHT;y++){
        const inside=builds[o.type]?.range&&covers(s,o,{x,y})
        if(inside)r('#57e9fd50',x*TW,y*TH,TW,TH)
        if(inside||ui.build&&!at(s,x,y))outline(x,y,1,1,inside?'#e2fffcad':'#fffeed66')
      }
    }
    if(ui.build){
      const n=ui.build==='patch'?4:1, ok=valid(s,ui.build,o.x,o.y)
      r(ok?'#defc9266':'#db332b77',o.x*TW,o.y*TH,TW*n,TH*n)
      outline(o.x,o.y,n,n,ok?'#ffffd2':'#ff4d32')
      sprite(builds[o.type].icon,posX(o.x),posY(o.y),24)
    }else outline(o.x-((o.w||1)-1)/2,o.y-(o.h||1)+1,o.w||1,o.h||1,'#fff8a3')
  }
  function draw(s,ui,t,dt){
    if(!W)return
    if(dirty)background()
    c.drawImage(back,0,0)
    for(let i=0;i<60;i++){
      const x=(i*97+Math.sin(t+i)*4+W)%W,y=(i*73)%H
      if(y>Y-14&&(x<X-11||x>X+TW*WIDTH+12||y>Y+TH*HEIGHT+16))r('#affce499',x,y,3+i%5)
    }
    move(X,Y,()=>{
      for(const b of s.beds)plot(b,t)
      for(const o of s.structures)structure(o,t)
      overlay(s,ui)
      for(const w of s.workers){
        const pt=offsets.get(w)||{x:w.x,y:w.y}
        offsets.set(w,pt)
        for(const a of ['x','y'])pt[a]+=(w[a]-pt[a])*Math.min(1,dt*11)
        const bob=w.job?Math.abs(Math.sin(t*10))*3:Math.sin(t*3)
        move(posX(pt.x),posY(pt.y)+6,()=>{
          oval('#4a472f66',0,3,10,3)
          move(0,-bob,()=>{
            if(w.type==='bramble'){
              if(images.bramble)sprite('bramble',0,-10,32)
              else{
                oval(ink,-9,-9,6,9);oval('#d15b32',-9,-9,5,8)
                oval(ink,2,-7,9,9);oval('#d15b32',2,-7,8,8);oval(cream,5,-4,5,4)
                for(let x of [-2,7]){oval(wood,x,-15,2,4);oval(ink,x,-8,1,2)}
              }
            }else sprite(builds[w.type].icon,0,-7,21)
            crate(-9,0,w.bag)
          },w.face<0)
        })
      }
      for(let i=0;i<3;i++){
        const x=150+Math.sin(t*.32+i*7)*138,y=TH*(4+Math.sin(t*.6+i*9)*2)+3*Math.sin(t*4)
        for(let j of [-1,1])oval(i===1?'#fff4d8':'#ff9c3c',x+j*(1+Math.sin(t*12)),y,1,2)
        r(wood,x,y,1,3)
      }
    })
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(layer,0,0,canvas.width,canvas.height)
    ctx.save()
    ctx.scale(canvas.width/W,canvas.height/H)
    ctx.textAlign='center';ctx.lineJoin='round'
    const font=Math.max(8,15/scale)
    ctx.font='900 '+font+'px system-ui'
    ctx.lineWidth=font*.27;ctx.strokeStyle='#4a3025'
    for(let i=effects.length-1;i>=0;i--){
      const e=effects[i]
      e.life-=dt
      if(e.life<=0){effects.splice(i,1);continue}
      ctx.globalAlpha=Math.min(1,e.life*3)
      ctx.fillStyle=e.kind==='xp'?'#d7ceff':'#ffe673'
      const x=X+posX(e.x),y=Y+posY(e.y)-15-(1.45-e.life)*16
      ctx.strokeText(e.msg,x,y);ctx.fillText(e.msg,x,y)
    }
    ctx.restore()
  }
  size()
  return {draw,size,pan,hit,changeZoom,emit(o,msg,kind){
    if(kind)effects.push({x:o.x,y:o.y,msg,kind,life:1.45})
  }}
}
