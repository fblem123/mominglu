import * as T from 'three'
import type { Person } from '../game/story'
import { mesh, surface, tau, texture } from './model'

export type ActorId = Person | 'shen'
export const male = (id:ActorId)=>id==='pei'||id==='lu'
export const skin:Record<ActorId,string>={
  ali:'#ffddc2',wan:'#ffe5d6',chun:'#ffdcba',shen:'#ffe2ca',pei:'#f6c6a4',lu:'#e6b28c',
}
const eyes:Record<ActorId,[string,string]>={
  ali:['#663435','#ea9951'],wan:['#522d4a','#d88580'],chun:['#783f22','#ebb766'],
  shen:['#53372d','#da8e52'],pei:['#1b3847','#629388'],lu:['#332728','#b77944'],
}
type G=CanvasRenderingContext2D
function draw(g:G,path:string,fill:string|CanvasGradient,outline?:string,width=1) {
  const p=new Path2D(path)
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(outline){g.lineWidth=width;g.strokeStyle=outline;g.stroke(p)}
}
function oval(g:G,x:number,y:number,w:number,h:number,c:string|CanvasGradient) {
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()
}
function haze(g:G,x:number,y:number,w:number,h:number,c:string) {
  g.save();g.translate(x,y);g.scale(1,h/w)
  const a=g.createRadialGradient(0,0,0,0,0,w)
  a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00')
  oval(g,0,0,w,w,a);g.restore()
}

function eye(g:G,id:ActorId,blink:boolean,guarded:boolean){
  const m=male(id)
  g.save()
  g.translate(126,413)
  if(m) g.scale(1,id==='lu'?.67:.76)
  if(id==='wan')g.rotate(-.13)
  if(id==='chun')g.scale(1.04,1.09)
  const [iris,accent]=eyes[id]
  haze(g,0,-25,145,100,m?'#933d2b77':'#de515972')
  haze(g,73,4,112,40,'#cb574834')
  const crease='M-76 -24 Q-9 -110 103 -38'
  draw(g,crease,'',m?'#9a583c':'#bb675e',3)
  if(blink) {
    draw(g,'M-87 6Q8 52 103 -9L123 -22 Q101 12 65 19 Q-24 50 -87 6Z','#351b22')
  }else{
    const shape='M-88 12 C-48 -56 31 -79 94 -22 C69 33 9 57 -50 32 Q-74 24 -88 12Z'
    const white=g.createLinearGradient(0,-63,0,45)
    white.addColorStop(0,'#8d676e');white.addColorStop(.56,'#fff7ea');white.addColorStop(1,'#fffaf4')
    draw(g,shape,white,'#9f5c53',3.4)
    g.save();g.clip(new Path2D(shape))
    const grad=g.createLinearGradient(0,-52,0,48)
    grad.addColorStop(0,'#170f1a');grad.addColorStop(.53,iris);grad.addColorStop(1,accent)
    const x=id==='chun'?-4:-7
    oval(g,x,-5,49,59,'#211826')
    oval(g,x,-7,44,56,grad)
    oval(g,x,-14,25,41,'#180f1b')
    oval(g,x-4,36,18,7,accent)
    oval(g,x+21,-28,14,12,'#fff7ed')
    oval(g,x-28,13,6,5,'#fff7d7')
    oval(g,x+31,-14,5,4,'#fff4e8')
    g.restore()
    draw(g,'M-90 17 C-62 -49 21 -89 92 -35 Q107 -28 129 -44 Q114 -20 85 -10 C40 -47 -23 -63 -90 17Z','#29141e')
    draw(g,'M89 -27Q89 -8 67 11Q88 -2 96 -19Z','#41212d')
    if(!m) {
      draw(g,'M53 -47Q88 -55 102 -69Q94 -45 70 -41M74 -42Q112 -54 122 -64Q111 -42 95 -39M85 -23L116 -19L83 -11Z','#2c1521')
      draw(g,'M18 40Q61 35 84 6Q70 30 18 40Z','#723d40')
      for(let i=0;i<3;i++)draw(g,'M'+(54+12*i)+' '+(30-9*i)+'l8 5','','#83493c',2.7)
    }
    draw(g,'M-41 47Q1 64 47 42','','#fff0d4aa',3)
  }
  g.restore()
  g.save()
  g.translate(122,guarded?321:304)
  if(guarded)g.rotate(-.16)
  else if(id==='chun'||id==='ali')g.rotate(.09)
  if(m){
    draw(g,'M-77 -1 C-54 0 28 -45 77 -34 Q108 -29 130 -13 Q93 -21 69 -15 C0 -2 -61 39 -77 -1Z','#37232c')
    draw(g,'M-83 0Q-71 22 3 -4','','#4f3134',4)
  }else{
    draw(g,'M-77 5Q-7 -38 57 -26Q95 -17 119 1Q55 -26 21 -15Q-4 -12 -61 12Q-78 17 -77 5Z',id==='chun'?'#613832':'#48232c')
  }
  g.restore()
}

function makeup(g:G,id:ActorId,blink:boolean,talk:boolean,guarded:boolean) {
  const m=male(id)
  g.save();g.scale(.5,.5)
  g.lineCap='round'
  g.fillStyle=skin[id];g.fillRect(0,0,2048,768)
  g.translate(1024,0)
  const contour=g.createLinearGradient(0,110,0,768)
  contour.addColorStop(0,'#ab422852');contour.addColorStop(.39,'#ff865a00')
  contour.addColorStop(.86,'#ff905023');contour.addColorStop(1,'#ae574a64')
  g.fillStyle=contour;g.fillRect(-1024,0,2048,768)
  for (const s of [1,-1]){
    g.save();g.scale(s,1)
    haze(g,187,487,153,82,m?'#cf534331':'#fd64604f')
    haze(g,137,473,88,51,'#ff916a46')
    haze(g,416,432,198,312,'#c25b4361')
    haze(g,36,518,37,30,'#d6745645')
    eye(g,id,blink,guarded)
    g.restore()
  }
  if(id==='ali'||id==='wan'){
    g.save();g.translate(0,277)
    draw(g,'M0 9Q-17 -6 0 -36Q17 -6 0 9Z','#b52c2c')
    draw(g,'M-3 14Q-28 7 -23 -9L-3 14M3 14Q28 7 23 -9L3 14','#cc4235')
    oval(g,0,22,4,5,'#d14737')
    g.restore()
  }
  if(id==='wan')oval(g,192,483,5,4.5,'#69352e')
  if(id==='lu') {
    draw(g,'M-238 224L-119 498L-159 388Z','#b66f5d')
    draw(g,'M-239 226L-120 497','','#f0c5a8',2.5)
  }
  haze(g,1,523,47,33,'#cf62485b')
  draw(g,'M-21 517Q-14 510 -7 520M7 520Q14 510 21 517','','#ae5e46',3)
  oval(g,-2,493,9,4,'#fff2ceaa')
  haze(g,0,601,83,49,m?'#be715655':'#ec555952')
  g.translate(0,599)
  if(m)g.scale(1.06,.73)
  const lips=m?'#ac5e52':id==='chun'?'#d2534c':'#bf4343'
  draw(g,'M-62 -3Q-43 2 -19 -10L0 -7L16 -10Q47 1 62 -4Q36 12 0 11Q-42 12 -62 -3Z',lips)
  draw(g,'M-52 1Q0 14 54 0Q22 39 -10 27Q-36 21 -52 1Z',m?'#d78c78':'#ef7770')
  if(talk){
    draw(g,'M-46 1Q-24 -7 0 -4Q29 -9 43 1Q6 45 -46 1Z','#742938')
    draw(g,'M-38 0Q0 -7 37 0Q0 8 -38 0Z','#fff4e6')
  }else{
    draw(g,'M-60 -4Q-25 3 0 3Q31 3 59 -4','','#843338',4)
    if(!m)oval(g,-4,17,17,3,'#ffccc2')
  }
  g.restore()
}

function headGeometry(id:ActorId) {
  const m=male(id)
  return surface(64,56,(u,v)=>{
    const a=(u-.5)*tau,c=Math.cos(a),s=Math.sin(a)
    const round=Math.sqrt(Math.max(0,1-(2*v-1)**2))
    const jaw=1-(m?.18:id==='chun'?.16:.27)*Math.exp(-v*6)
    const rx=(m?.164:.166)*round*jaw*(.94+.07*Math.sin(v*2.3))
    const rz=.161*round
    const x=rx*s,y=(v-.5)*.388
    let z=rz*c+.056*Math.exp(-v*6)-.005
    if(c>0) {
      const gaussian=(k:number,l:number)=>Math.exp(-(k*k+l*l))
      const nose=.014*gaussian(x/.017,(y+.048)/.046)+.008*gaussian(x/.024,(y+.061)/.016)
      const cheeks=.008*gaussian((Math.abs(x)-.076)/.053,(y+.053)/.037)
      const orbit=-.008*gaussian((Math.abs(x)-.061)/.046,(y+.01)/.02)
      const mouth=.012*gaussian(x/.041,(y+.107)/.025)
      z+=nose+cheeks+orbit+mouth+.009*gaussian(x/.042,(y+.155)/.018)
    }
    return [x,y,z]
  },true)
}

export function face(parent:T.Group,id:ActorId) {
  let blink=false,talk=false,guarded=false
  const map=texture(1024,384,g=>makeup(g,id,false,false,false))
  const material=new T.MeshLambertMaterial({map,emissive:'#462d2a'})
  mesh(parent,headGeometry(id),material)
  return (eyesClosed:boolean,speaking:boolean,angry:boolean) => {
    if(blink===eyesClosed&&talk===speaking&&guarded===angry)return
    blink=eyesClosed;talk=speaking;guarded=angry
    makeup((map.image as HTMLCanvasElement).getContext('2d')!,id,blink,talk,guarded)
    map.needsUpdate=true
  }
}
