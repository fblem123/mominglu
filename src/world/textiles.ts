import * as T from 'three'
import { seeded, tau, texture } from './model'

type Ctx = CanvasRenderingContext2D
function stroke(g: Ctx, path: string, color: string, width=1) {
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=color;g.lineWidth=width;g.stroke(new Path2D(path))
}
export function blossom(g: Ctx,x: number,y: number,r: number,color: string,ink: string) {
  g.save();g.translate(x,y);g.scale(r/24,r/24)
  for(let n=0;n<5;n++) {
    g.rotate(tau/5)
    const p=new Path2D('M0 0C-18 -16 -5 -29 0 -22C9 -28 16 -11 0 0Z')
    g.fillStyle=color;g.fill(p)
    g.strokeStyle=ink;g.lineWidth=1.1;g.stroke(p)
    stroke(g,'M0 -2L2 -12M-2 -2L-4 -9',ink,1.3)
  }
  g.fillStyle=ink;g.beginPath();g.arc(0,0,3.5,0,tau);g.fill();g.restore()
}
function cloud(g: Ctx,x: number,y: number,s: number,color: string) {
  g.save();g.translate(x,y);g.scale(s,Math.abs(s))
  stroke(g,'M-52 11Q-22 11 -16 -4C-1 -44 27 -22 17 -8C12 -2 4 -5 8 -11C10 -13 13 -12 12 -10M19 -14C44 -30 47 1 27 0C18 0 19 -8 25 -8Q28 -8 26 -5M37 -2C73 -12 42 13 24 9Q-4 5 -15 15L-28 25Q-9 14 17 18Q39 22 54 13M-8 3C-1 -20 7 7 -8 3',color,2.5)
  g.restore()
}

function grain(g: Ctx,w: number,h: number, strength=.19) {
  const r = seeded(w+h)
  for(let i=0;i<4600;i++) {
    g.fillStyle=r()>.5?'#ffe5b5':'#182332';g.globalAlpha=r()*strength
    g.fillRect(r()*w,r()*h,1+r()*4,.8)
  }
  g.globalAlpha=1
}
function border(g: Ctx,y: number,w: number,ink: string) {
  g.fillStyle=ink
  for(const [i,b] of [[-14,3],[-9,1],[8,1],[11,3]])g.fillRect(0,y+i,w,b)
  g.save();g.translate(0,y)
  for(let i=0;i<w;i+=32) {
    stroke(g,'M0 6V-6H13V3H6V-2H9M32 -6V6H19V-3H26V2H23',ink,2.4)
    g.translate(32,0)
  }
  g.restore()
}

export function silk(pattern: 'lotus' | 'clouds' | 'armor', tone: string, edge: string, pleats=14) {
  const rand=seeded(453)
  const map=texture(512,512,g=>{
    g.fillStyle=tone;g.fillRect(0,0,512,512)
    const shade=g.createLinearGradient(0,0,0,512)
    shade.addColorStop(0,'#13091833');shade.addColorStop(.32,'#fff8d414');shade.addColorStop(.82,'#16223815');shade.addColorStop(1,'#0e171f55')
    g.fillStyle=shade;g.fillRect(0,0,512,512)
    for(let j=0;j<6;j++)for(let i=0;i<6;i++) {
      const x=40+i*85+(j%2)*-24, y=52+j*75
      if(pattern==='lotus'){
        blossom(g,x,y,rand()*13+8,edge+'15',edge+'99')
        cloud(g,x+23,y+20,.46,edge+'66')
      } else cloud(g,x,y,(i%2 ? -1 : 1)*.68,edge+'9a')
    }
    if(pattern==='armor') {
      for(let j=0;j<17;j++)for(let i=-1;i<17;i++) {
        g.save();g.translate(i*32+(j%2)*16,j*28)
        stroke(g,'M0 0V18L16 29L32 18V0M2 5L16 14L30 5',edge+'8a',1.8);g.restore()
      }
    }
    border(g,487,512,edge)
    border(g,22,512,edge+'d1')
    const folds=g.createLinearGradient(0,0,512,0)
    for(let i=0;i<pleats;i++){
      folds.addColorStop(i/pleats,'#06081b3d')
      folds.addColorStop((i+.25)/pleats,'#ffefc32c')
      folds.addColorStop((i+.65)/pleats,'#fffeef00')
    }
    folds.addColorStop(1,'#06081b3d')
    g.fillStyle=folds;g.fillRect(0,0,512,512)
    grain(g,512,512,.12)
  })
  return new T.MeshPhongMaterial({map,shininess:17,specular:'#252324',side:T.DoubleSide})
}

export function floorWood() {
  const rand=seeded(86)
  const map = texture(1024,512,g=>{
    g.fillStyle='#26131a';g.fillRect(0,0,1024,512)
    for(let j=0;j<8;j++){
      const y=64*j
      g.fillStyle=['#73443a','#6b3e38','#774336','#643839'][Math.floor(rand()*4)]
      g.fillRect(0,y,1024,62)
      g.fillStyle='#d3976f75';g.fillRect(0,y,1024,1)
      for(let i=0;i<95;i++) {
        const h=rand()*62+y
        g.strokeStyle=rand()>.3?'#39182755':'#ffa0562a'
        g.lineWidth=.4+rand()*.8;g.beginPath();g.moveTo(-5,h)
        g.bezierCurveTo(rand()*512,h+rand()*9-4,730,h+rand()*4-2,1030,h)
        g.stroke()
      }
      g.fillStyle='#371a2088';g.fillRect(rand()*1024,y,2,63)
    }
    grain(g,1024,512,.15)
  })
  map.repeat.set(2,3.5)
  return new T.MeshPhongMaterial({map,specular:'#453432',shininess:13})
}

export function brocade(tone: string, edge: string) {
  const map=texture(1024,512,g=>{
    g.fillStyle=tone;g.fillRect(0,0,1024,512)
    for(let j=0;j<6;j++)for(let i=0;i<15;i++){
      const x=i*80+(j%2===0 ? -40 : 0),y=70+j*76
      cloud(g,x,y,.68,edge+'5a')
      blossom(g,x+38,y+30,10,edge+'18',edge+'66')
    }
    border(g,27,1024,edge);border(g,485,1024,edge)
    for(const x of [26,998]) {
      g.save();g.translate(x,0);g.rotate(Math.PI*.5);border(g,0,512,edge);g.restore()
    }
    for(const rad of [105,110,115]){
      g.beginPath();g.arc(512,256,rad,0,tau);g.strokeStyle=edge+'ae';g.lineWidth=2;g.stroke()
    }
    blossom(g,512,256,88,edge+'25',edge)
    grain(g,1024,512)
  })
  return new T.MeshPhongMaterial({map,side:T.DoubleSide,specular:'#2a2820'})
}

export function painting() {
  const rand=seeded(992)
  const map=texture(1024,660,g=>{
    const paper=g.createLinearGradient(0,0,0,660)
    paper.addColorStop(0,'#988366');paper.addColorStop(.36,'#ffeac2');paper.addColorStop(1,'#82998c')
    g.fillStyle=paper;g.fillRect(0,0,1024,660)
    g.fillStyle='#be5442';g.beginPath();g.arc(695,223,69,0,tau);g.fill()
    for(let j=0;j<4;j++){
      const fill=g.createLinearGradient(0,250+j*72,0,622)
      fill.addColorStop(0,['#90a29a','#727f77','#365961','#213038'][j])
      fill.addColorStop(1,'#d0b79400');g.fillStyle=fill
      g.beginPath();g.moveTo(0,660)
      for(let x=0;x<=1024;x+=2)g.lineTo(x,244+j*82+Math.sin(x*.019+j)*75+Math.cos(x*.062+j*.4)*18-rand()*19)
      g.lineTo(1024,660);g.closePath();g.fill()
    }
    function branch(x:number,y:number,h:number,a:number,width:number) {
      const nx=x+h*Math.sin(a), ny=y-h*Math.cos(a)
      g.strokeStyle='#352626';g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(nx-16,ny+33,nx,ny);g.stroke()
      if(width>3){
        branch(nx,ny,h*.79,a+rand()*.83,width*.61)
        branch(nx,ny,h*.85,a-rand()*.94,width*.68)
      }else for(let i=0;i<11;i++)blossom(g,nx+rand()*65-32,ny+rand()*55-23,4+rand()*12,'#ac3a38','#e6997e')
    }
    branch(-18,620,166,.15,34)
    for(const x of [580,784,844]){
      g.save();g.translate(x,146+rand()*123);g.scale(.45,.45);stroke(g,'M-55 -28Q-29 -33 0 6Q12 -19 62 -30Q16 -8 1 15Q-26 -17 -55 -28','#472e2c',4);g.restore()
    }
    grain(g,1024,660,.3)
  })
  return new T.MeshBasicMaterial({map,side:T.DoubleSide})
}

export function lanternPaper() {
  const map=texture(512,256,g=>{
    const grad=g.createLinearGradient(0,0,0,256)
    for(const [t,c] of [[0,'#ab231d'],[.14,'#f14a22'],[.43,'#ffb445'],[.62,'#ffcd5c'],[.86,'#f95127'],[1,'#a51d18']] as const)grad.addColorStop(t,c)
    g.fillStyle=grad;g.fillRect(0,0,512,256)
    for(let i=0;i<256;i+=9){g.fillStyle='#b74b2569';g.fillRect(0,i,512,1.8)}
    for(let i=0;i<512;i+=64){g.fillStyle='#b9372277';g.fillRect(i,0,1.65,256);blossom(g,i+32,126,19,'#f5872925','#fff6b984')}
    border(g,31,512,'#ffda76d4');border(g,225,512,'#ffda76d4')
    grain(g,512,256)
  })
  return new T.MeshBasicMaterial({map,side:T.DoubleSide})
}
