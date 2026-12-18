const Meadow = (()=>{
// Low-resolution drawing vocabulary. All coordinates refer to art pixels.
const ink='#47353a'
const wood='#884931'
const cream='#fff1be'
const light='#ffe59a'
const palettes={
  noon:{sky:['#73cdec','#ffe6a4'],far:'#8bb6bd',hill:'#62aaa0',back:'#408478',shore:'#49885b',water:'#38adbc',wave:'#74d9c9',foam:'#dbf7cf',grass:'#a1ce58',hi:'#bddd65',low:'#8bbf4d',shade:'#75a948',leaf:['#295d48','#398157','#76ae3d','#b4d84f']},
}
function rand(seed){
  let n=seed>>>0
  return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
function pen(c){
  const r=(color,x,y,w=1,h=1)=>{
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  const oval=(color,x,y,w,h)=>{
    for(let i=-h;i<=h;i++){
      const a=Math.round(w*Math.sqrt(1-i*i/((h+.4)*(h+.4))))
      r(color,x-a,y+i,a*2+1,1)
    }
  }
  const box=(color,x,y,w,h,edge=ink)=>{
    r(edge,x+1,y,w-2,h);r(edge,x,y+1,w,h-2);r(color,x+1,y+1,w-2,h-2)
  }
  function line(color,x,y,u,v,size=1){
    const d=Math.max(1,Math.abs(x-u),Math.abs(y-v))
    for(let i=0;i<=d;i++)r(color,x+(u-x)*i/d,y+(v-y)*i/d,size,size)
  }
  function star(x,y,color=cream,n=2){
    r(color,x-n,y,2*n+1);r(color,x,y-n,1,2*n+1)
  }
  function move(x,y,fn,flip=false){
    c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);fn();c.restore()
  }
  return {c,r,oval,box,line,star,move}
}
function cloud(p,x,y,n){
  const {oval,r}=p
  for(let i=0;i<n;i++){
    oval('#ffedcc',x+i*10,y,13,4+i%3*3)
    oval('#fffadf',x+i*10,y-2,12,3+i%3*3)
  }
  r('#fff4d3',x-20,y+4,n*10+30,2)
}
function mill(p,x,y,t){
  const {r,line,oval}=p
  r('#7f6253',x-6,y-20,13,21);r('#fce1ac',x-5,y-20,8,20)
  for(let i=0;i<9;i++)r('#bd6540',x-i,y-28+i,2*i+1,1)
  r('#844a40',x-1,y-7,4,8)
  for(let i=0;i<4;i++){
    const a=t*.45+i*Math.PI/2,u=Math.cos(a),v=Math.sin(a)
    for(let j=-1;j<=3;j++)line(j===-1?'#97705a':'#fff2bc',x+u*6-j*v,y-18+v*6+j*u,x+u*18-j*v,y-18+v*18+j*u)
    line('#885446',x,y-18,x+u*17,y-18+v*17)
  }
  oval('#a65c41',x,y-18,2,2)
}
function vista(p,P,W,H,h,t){
  const {r,oval,c,line}=p
  const grad=c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,P.sky[0]);grad.addColorStop(1,P.sky[1]);r(grad,0,0,W,H)
  const sx=W*.62
  oval('#fff6bd',sx,h*.37,12,12)
  for(let i=0;i<8;i++)cloud(p,(i*123+t*(1+i%3)*.7)%(W+110)-55,h*(.16+i%4*.14),3+i%4)
  for(let i=0;i<3;i++){
    const col=[P.far,P.hill,P.back][i]
    for(let x=0;x<W;x+=2){
      const z=h*(.62+i*.15)+Math.sin(x*.028+2*i)*(12-3*i)+Math.cos(x*.069+i)*3+Math.sin(x*.012)*4
      r(col,x,Math.min(h,z),2,h+20)
      if(i===2)oval(col,x,z-2,3,3+Math.floor(2*Math.sin(x*3)))
    }
  }
  r(P.shore,0,h,W,8);r('#90c95d',0,h,W,2)
  mill(p,W*.39,Math.max(40,h-2),t)
  for(let x=2;x<W;x+=13){
    const y=h+Math.round(Math.sin(x*.04)*3)
    if(Math.abs(x-W*.39)>20){
      oval(P.shore,x,y-4,8,6);oval('#7fb355',x-1,y-7,6,4)
      r('#b6d060',x-3,y-10,4,1)
    }
  }
  for(let i=0;i<4;i++){
    const x=W*.48+i*9+Math.sin(t*.15)*16,y=h*.34+Math.sin(t+i)*1.5+(i%2)*4
    for(let j of [-1,1])line('#45666a',x,y,x+j*2,y-1-Math.round(Math.sin(t*4+i)))
  }
  r(P.water,0,h+6,W,H);r(P.wave,0,h+6,W,2)
  const random=rand(71)
  for(let i=0;i<W*H/800;i++){
    const x=random()*W,y=h+9+random()*(H-h)
    r(i%5===1?P.foam:P.wave,x+Math.sin(t*.85+i)*4,y,2+random()*9)
    if(i%8===0)r(P.wave,x+6,y+2,4)
  }
}
function tree(p,P,x,y,size=1,seed=47){
  const {r,oval,line,move}=p
  const [a,b,c,d]=P.leaf,random=rand(seed+478)
  move(x,y,()=>{
    oval('#44643f55',1,0,13,3)
    r('#583938',-4,-28,8,29);r('#a86940',-3,-21,3,21)
    line('#583938',-1,-7,-8,-17,2);r('#593934',-6,0,12,2)
    for(let j=0;j<size;j++){
      for(const [u,v,w] of [[-9,-18,10],[9,-19,10],[0,-23,12],[-7,-29,9],[6,-30,10],[0,-37,8]]){
        const k=v-j*12
        oval(a,u,k,w+1,w-1);oval(b,u,k-2,w,w-2);oval(c,u-1,k-4,w-1,w-4)
        oval(d,u-2,k-6,w-4,2)
        for(let i=0;i<10;i++)r(i%2?c:b,u+random()*14-7,k-5+random()*9,2,2)
      }
    }
    for(let i=0;i<25;i++){
      const u=random()*30-15,v=-17-random()*(size*10+8)
      r(i%3?d:c,u,v,2,1)
    }
    if(seed%3===1)for(let i=0;i<6;i++){
      const u=random()*25-13,v=-15-random()*18
      oval('#b54130',u,v,2,2);r('#ffc55b',u-1,v-1,2)
    }
  })
}
function blossoms(p,x,y,color=cream){
  const {r}=p
  r('#4e933e',x,y,1,4);r('#649d39',x-2,y+1,2,1)
  r(color,x-2,y-1,5,1);r(color,x-1,y-2,3,3);r('#ffad34',x,y-1)
}
function fence(p,x,y,width){
  const {r,box}=p
  for(const k of [4,9]){
    r('#825034',x,y-k,width,4);r('#eda65e',x,y-k,width,2);r('#ffe8a3',x,y-k,width)
  }
  for(let i=0;i<=width;i+=16){
    box('#bf7440',x+i-2,y-12,5,14,'#744831');r('#ffcc78',x+i-1,y-11,2,11);r(cream,x+i-1,y-11,3)
  }
}
function rim(p,P,x,y,w,h){
  const {r,oval}=p
  for(const [color,dy,extra] of [[P.wave,7,5],[P.foam,7,2],['#774436',5,1],['#b7713d',4,0],['#edaa51',2,0],['#507736',0,0],[P.shade,-2,0],[P.grass,-4,0]]){
    const b=8+extra
    r(color,x-b,y+dy,w+b*2,h)
    r(color,x,y+dy-b,w,h+b*2)
    for(const u of [x,x+w])for(const v of [y,y+h])oval(color,u,v+dy,b,b)
  }
}
const roofs={home:['#933438','#d64632','#ff8045'],shop:['#21485d','#326988','#49aaa9']}
function roof(p,x,y,w,H,colors){
  const {r}=p
  for(let i=0;i<H;i++){
    const n=Math.floor((H-i)*.7)
    r(ink,x+n-2,y+i,w-2*n+4,2)
    r(colors[i%5===4?0:i%5===0?2:1],x+n,y+i,w-2*n)
    for(let j=6-(Math.floor(i/5)%2)*3;j<w-2*n-1;j+=7)r(colors[i%5===0?1:0],x+n+j,y+i)
    r(colors[2],x+n,y+i,2);r(colors[0],x+w-n-4,y+i,4)
  }
  r(wood,x,y+H,w,2);r('#f79c4d',x,y+H,w)
}
function smoke(p,x,y,t){
  for(let i=0;i<4;i++){
    const m=(i*.25+t*.38)%1
    p.oval('#fff9de99',x+Math.sin(m*5+t)*2+m*6,y-m*17,Math.round(1+2*m),Math.round(1+2*m))
  }
}
function cottage(p,key,t){
  const {r,oval,box,line,move}=p,colors=roofs[key]
  box('#edaa5f',-26,-29,53,32);r('#ffdd8e',-24,-25,47,23)
  for(let y=-20;y<=0;y+=5)r('#f6c177',-24,y,47)
  for(const x of [-25,-9,7,22]){
    r('#7c402e',x,-28,4,30);r('#bf6e36',x,-24,2,25)
  }
  r(wood,-24,-2,49,4)
  box('#c95932',12,-51,10,22);r('#ff9554',14,-50,3,14)
  box('#97513c',10,-52,14,6);r('#ffa955',11,-51,11,2)
  smoke(p,17,-53,t)
  roof(p,-29,-45,59,20,colors)
  for(let i=0;i<15;i++){
    r(ink,-i-2,-40+i,2*i+5,2);r(colors[2],-i,-40+i,2*i+1,2)
    if(i>3)r('#ffdc9b',-i+3,-40+i,2*i-5,5)
  }
  oval(ink,0,-28,5,5);oval('#e58d38',0,-28,4,4);oval('#ffe962',0,-29,3,3)
  box(wood,-6,-18,13,20);r('#984830',-5,-16,10,17)
  for(let x=-4;x<6;x+=3)r('#c16b39',x,-16,1,17)
  box('#ffdc6a',-4,-15,9,7);r(light,3,-5,2,2)
  box('#ac7351',-9,0,19,5);r('#f9c783',-8,1,17)
  for(const x of [-16,16]){
    box('#458186',x-5,-19,11,12);r('#ffdd65',x-4,-18,7,9)
    r('#fff0a0',x-4,-18,7,3);r(wood,x,-18,1,10);r(wood,x-4,-14,9)
    box('#c86a3d',x-6,-8,13,5)
    for(let i=-4;i<=4;i+=3)blossoms(p,x+i,-9,i%2?'#ff7560':cream)
  }
  if(key==='home'){
    for(let j=0;j<5;j++){
      const u=-25+j*3,v=-5+2*(j%2)
      oval('#a93931',u,v,2,3);r('#ffad5d',u-1,v-2,2)
    }
    box('#d9823d',-28,-3,18,8);r('#ffc569',-27,-2,16,2);r(wood,-27,1,16)
    for(let i=0;i<8;i++)r('#a85526',Math.cos(i*.785)*7,Math.sin(i*.785)*7-28,1,2)
  }
}
function well(p,t){
  const {r,box,oval}=p
  box('#837566',-12,-8,25,11)
  for(let i=-10;i<11;i+=7){r('#b89b76',i,-6,6,3);r('#e4c28c',i+1,-2,5,3)}
  oval(ink,0,-8,12,5);oval('#5bced3',0,-8,10,3);r(cream,Math.sin(t)*4-3,-8,6)
  for(const x of [-10,8])box('#c67b3f',x,-25,4,20)
  box('#a55930',-13,-19,27,5);r('#edb052',0,-17,1,10)
  box('#ad5c34',-4,-13,9,7);r('#ffcb6e',-3,-12,7)
  roof(p,-14,-31,29,10,roofs.shop)
}
return {pen,rand,P:palettes.noon,ink,cream,wood,vista,tree,blossoms,fence,rim,cottage,well}
})()
