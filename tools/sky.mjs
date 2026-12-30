/**
 * Bake two 180-degree sky textures. The water and sky shaders share this
 * cylindrical projection, so a turn never detaches the moon from its reflection.
 * Run npm run art when changing the skyline. No downloads or source photos.
 */
import { createCanvas } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'

const W = 8192, H = 1280, X = W / 2, Y = 610
const c = createCanvas(W, H), g = c.getContext('2d')
let seed = 23103
const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const rand = (lo, hi) => lo + r() * (hi - lo)
const mix = (a,b,t) => a + (b-a)*t
const clamp = t => Math.min(1,Math.max(0,t))
const smooth = x => x*x*(3-2*x)
const values = Float32Array.from({length:512*512},r)
function noise(x,y) {
  const a=Math.floor(x),b=Math.floor(y), k=smooth(x-a), j=smooth(y-b)
  const p=(a&511), q=((a+1)&511), s=(b&511)<<9, t=((b+1)&511)<<9
  return mix(mix(values[s+p],values[s+q],k),mix(values[t+p],values[t+q],k),j)
}
function clouds(x,y) {
  let v=0, w=.54
  for(let i=0;i<6;i++) {
    v+=w*noise(x,y)
    const nx=1.74*x+.96*y+32
    y=1.74*y-.96*x+56
    x=nx;w*=.49
  }
  return v
}
function glow(x,y,size,color,fade=0){
  const gradient=g.createRadialGradient(x,y,size*fade,x,y,size)
  gradient.addColorStop(0,color)
  gradient.addColorStop(1,color.slice(0,7)+'00')
  g.fillStyle=gradient
  g.fillRect(x-size,y-size,2*size,2*size)
}
function dot(x,y,size,col){
  g.fillStyle=col; g.beginPath();g.arc(x,y,size,0,Math.PI*2);g.fill()
}
function line(x1,y1,x2,y2,color,width=1){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()
}
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function triangle(x,y,w,h,col){g.fillStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y+h);g.lineTo(x-w,y+h);g.closePath();g.fill()}

const image = g.createImageData(W,H), pixels = image.data
for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
  const u=x/W
  const dx=x-X,dy=y-Y
  const d=Math.sqrt(dx*dx+dy*dy)
  const moon=Math.exp(-d/340)
  const b=Math.pow(clamp((y-50)/880),2.6)
  const shade=.72+.28*Math.cos(u*2*Math.PI+Math.PI)
  let R=5+30*b+moon*100, G=11+112*b*shade+moon*128, B=32+135*b*shade+moon*116
  if(y<950){
    const warp = noise(x/260,y/155)*1.08
    const n=clouds(x/420+5,y/123+warp)
    const t=clamp((n-.476)*4.7)
    const rim=clamp(1-Math.abs(n-.545)*16)*.7
    const intensity=(.32+.68*b+moon*.85)*Math.min(1,x/160,(W-x)/160)
    const m=intensity*(t*28+rim*11)*rand(.87,1)
    const shadow=t*intensity*clamp((n-.545)*7)
    R=R*(1-shadow*.55)+m; G=G*(1-shadow*.42)+m*1.22; B=B*(1-shadow*.4)+m*1.5
  }
  if(d<100) {
    const grain=clouds(x*.034,y*.035)
    const crater=clamp((grain-.49)*3)*clamp(1-(d/100)**9)
    const pattern=clamp(.67+dy/165)*crater*rand(.5,1.2)
    R=255-44*pattern;G=253-34*pattern;B=228-18*pattern
  } else if(d<300) {
    const k=Math.exp(-(d-100)/35)
    R+=70*k;G+=52*k;B+=39*k
  }
  const i=(y*W+x)*4,grain=rand(-1.6,1.6)
  pixels[i]=R+grain; pixels[i+1]=G+grain; pixels[i+2]=B+grain; pixels[i+3]=255
}
g.putImageData(image,0,0)
for(let i=0;i<5300;i++){
  const x=r()*W,y=r()*750
  if(Math.hypot(x-X,y-Y)<124)continue
  const a=r()**3
  dot(x,y,.18+.93*a,'rgba(211,244,255,'+(.22+r()*.56)+')')
  if (a>.9) glow(x,y,rand(3,7),'#83dfff49')
}

// Irregular, layered ink ridges. Their feet dissolve into bands of lake mist.
for(let layer=0;layer<6;layer++) {
  const base=layer*33+603, col=['#5896ad','#3b788e','#255b78','#19425f','#13334c','#0b2339'][layer]
  const path = new Float32Array(W)
  for(let x=0;x<W;x++) {
    const u=x/W, t=layer*2.2
    const d=Math.min(Math.abs(x-X),W/2)
    const ridge=(1-Math.abs(noise(x*.0029,t)-.5)*2)*65 + 110*noise(x*.007,t*4)+32*noise(x*.034,t*9)+10*noise(x*.17,t*7)
    const slope= Math.sin(u*8*Math.PI + t)*48
    const valley= Math.exp(-Math.pow(d/310,2))*137
    let y=base+slope+valley+rho(x,t,ridge)+rand(-2,2)
    y=mix(660+layer*32,y,Math.min(1,x/140,(W-x)/140))
    path[x]=y
  }
  g.beginPath();g.moveTo(0,H)
  for(let x=0;x<W;x++)g.lineTo(x,path[x])
  g.lineTo(W,H);g.closePath()
  const fill=g.createLinearGradient(0,base-96,0,905)
  fill.addColorStop(0,col);fill.addColorStop(1,layer<4?'#5690a9':'#234e6a')
  g.fillStyle=fill;g.fill()
  if(layer>=3) for(let i=0;i<W*1.35;i++){
    const x=Math.floor(r()*W), h=rand(2,13)*(layer-1)*.45
    triangle(x,path[x]-h+2,h*.35,h+3,col+'ba')
  }
  if(layer<5){
    for(let j=0;j<390;j++){
      g.save()
      g.scale(1,.075)
      glow(r()*W,rand(base+10,base+110)/.075,rand(55,450),'#91cbe412')
      g.restore()
    }
  }
}
function rho(x,t,ridge){return 102-ridge+noise(x*.001,t*3)*45}

// Warm windows behind a dark, curved tile roof.
function roof(x,y,w,h,alpha=1) {
  g.save();g.translate(x,y);g.globalAlpha*=alpha
  const shade='#0c1b2c'
  g.fillStyle=shade;g.beginPath()
  g.moveTo(-w,-.19*h);g.quadraticCurveTo(-.55*w,0,-.18*w,-h)
  g.lineTo(.18*w,-h);g.quadraticCurveTo(.55*w,0,w,-.19*h)
  g.lineTo(.93*w,.15*h);g.quadraticCurveTo(0,.55*h,-.93*w,.15*h);g.closePath();g.fill()
  for(let i=-20;i<21;i++) {
    const k=i/20, a=Math.abs(k)
    line(.16*w*k,-h,.92*w*k,h*(.29-a*a*.26),i%5===0?'#43728388':'#314d6a55',.8)
  }
  for(const s of [-1,1]) {
    g.strokeStyle='#6293a7';g.lineWidth=1.2;g.beginPath();g.moveTo(s*.18*w,-h)
    g.quadraticCurveTo(s*.55*w,0,s*w,-.19*h);g.stroke()
    line(s*w,-h*.18,s*w*1.02,-h*.34,'#8fb3b7',1.1)
    line(s*w*.18,-h,s*w*.24,-h*1.12,'#6f929d',.95)
  }
  g.strokeStyle='#bf925c';g.lineWidth=1.4
  g.beginPath();g.moveTo(-w*.96,.13*h);g.quadraticCurveTo(0,.53*h,.96*w,.13*h);g.stroke()
  g.restore()
}
function tower(x,y,s,levels) {
  g.save();g.translate(x,y);g.scale(s,s)
  const dark='#121e30'
  rect(-36,0,72,370,'#102638')
  let top=0
  for (let j=0;j<levels;j++){
    const w= (levels===1?rand(48,87):51-j*4), h=j===0?32:27, k=r()
    rect(-w*.85,top-3,1.7*w,6,dark)
    rect(-w*.72,top-h,w*1.44,h,'#462c2c')
    const hue=k<.38?'#f79450':'#ffca73'
    for (let u=-.61*w;u<.63*w;u+=8){
      const on=r()>.22
      rect(u,top-h+7,6,h-11,on?hue:'#795038')
      if(on){
        rect(u+2.6,top-h+7,.8,h-11,'#9a4832')
        rect(u,top-h*.48,6,1.2,'#8d422f')
        glow(u+3,top-h*.43,13,'#fd923738')
      }
    }
    for(let u=-.72*w;u<=.73*w;u+=w*.24){
      rect(u-1.2,top-h,2.4,h+2,dark)
      rect(u-1.9,top-7,3.8,1.4,'#bf7f3c')
    }
    for(const sign of [-1,1]){
      rect(sign*.81*w-1,top-h,2,h,'#182433')
      dot(sign*.86*w,top-h*.5,2.5,'#ffc478');glow(sign*.86*w,top-h*.5,11,'#ff5e1e9e')
    }
    rect(-.85*w,top-3,1.7*w,2,'#da8a45')
    top-=h
    const hh=(j===levels-1)?35:17
    roof(0,top,w*1.1,hh)
    top-=hh*.8
  }
  if(levels>2){
    triangle(0,top-32,3,33,'#17304a')
    for(let i=0;i<5;i++)dot(0,top-10-i*4,3-i*.36,'#304f61')
    dot(0,top-32,1.35,'#ffeb9e')
  }
  g.restore()
}
for(let j=0;j<2;j++){
  g.globalAlpha=j===0?.56:.76
  for(let x=60;x<W-60;x+=rand(29,85)){
    if(Math.abs(x-X)<(j===0?116:186)) continue
    tower(x,rand(835,896)+j*18,rand(.24,.72), r()<.7?1:Math.floor(rand(2,5)))
  }
}
g.globalAlpha=1
for(const [dx,s,n] of [[-3180,1.1,4],[-2350,1.05,5],[-1530,.92,6],[-860,.98,4],[-430,1.04,5],[398,1.09,4],[720,1.2,5],[1628,1.1,6],[2359,.97,4],[3163,1.1,7]]) {
  tower(X+dx,912,s,n)
  tower(X+dx-90,912,.87,2)
  tower(X+dx+85,912,.76,2)
}
for(let x=36;x<W-36;x+=rand(35,82)) {
  if(Math.abs(x-X)<180) continue
  tower(x,rand(914,934),rand(.38,.83),r()<.83?1:2)
}
for(let x=0;x<W;x+=rand(1,6)){
  if(Math.abs(x-X)<138) continue
  const y=906+noise(x*.01,77)*28
  rect(x,y,7,61,'#0a2136')
  if(r()<.48) {
    const rad=rand(1,4)
    dot(x,y+2,rad,'#ffc372')
    glow(x,y+2,rad*5,'#ef76399a')
  }
}
// A long curved stone bridge carries the skyline into the open channel.
g.fillStyle='#193d57';g.beginPath();g.moveTo(X-211,947)
g.quadraticCurveTo(X,845,X+211,947);g.lineTo(X+211,1000);g.lineTo(X+110,1000)
g.bezierCurveTo(X+85,880,X-85,880,X-110,1000);g.lineTo(X-211,1000);g.fill()
for(let i=-192;i<193;i+=8){
  const y=898+i*i*.001145
  rect(X+i,y-7,1.4,10,'#24425b');rect(X+i,y-7,8,1.2,'#24425b')
  if(i%32===0){
    rect(X+i-2,y-16,4,19,'#25435c')
    dot(X+i,y-17,2.2,'#ffe2a1');glow(X+i,y-17,17,'#ff9a5899')
  }
}
for(let i=0;i<240;i++){
  g.save();g.scale(1,.11);glow(r()*W,rand(912,953)/.11,rand(125,640),'#84d8fb14');g.restore()
}
// The visible hemisphere wraps at the back. Each texture fits the common 4096px limit.
for(const [i,name] of ['north','south'].entries()){
  const tile=createCanvas(W/2,H),ctx=tile.getContext('2d')
  for(const offset of [-W,0,W])ctx.drawImage(c,-W/4-i*W/2+offset,0)
  writeFileSync('src/art/'+name+'.webp',tile.toBuffer('image/webp',91))
}
