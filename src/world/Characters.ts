import * as T from 'three'
import { keys, people, type Person } from '../game/story'
import type { Run } from '../game/state'
import { face, male, skin, type ActorId } from './Face'
import { hairstyle } from './Hair'
import { placement } from './layout'
import { ball, batch, box, curve, gold, group, mesh, rim, rod, satin, shadow, strip, surface, tau, tube, type Paint, type Point } from './model'
import { silk } from './textiles'

type Wardrobe = { main:string; under:string; band:string; facing:string; gem:string; hem:string; scale:number }
const wardrobe:Record<ActorId,Wardrobe>={
  ali:{main:'#cc473b',under:'#f58a71',band:'#842031',facing:'#fff0d2',gem:'#76cabb',hem:'#ffca72',scale:1},
  pei:{main:'#17314a',under:'#16303b',band:'#151726',facing:'#397081',gem:'#5bbfbc',hem:'#cbac6d',scale:1.086},
  wan:{main:'#926095',under:'#c287a4',band:'#663c66',facing:'#f0dcec',gem:'#dfadc4',hem:'#ecd4a1',scale:1.025},
  chun:{main:'#559c89',under:'#bcddad',band:'#205658',facing:'#fff3ce',gem:'#dcac4e',hem:'#eddd9e',scale:.952},
  lu:{main:'#303447',under:'#322334',band:'#1d1e2a',facing:'#793845',gem:'#e1734a',hem:'#ad976e',scale:1.07},
  shen:{main:'#e9e3cc',under:'#87b5bc',band:'#1f606b',facing:'#d5efec',gem:'#b7e1d1',hem:'#d7a14e',scale:1},
}

function clothing(parent:T.Group,id:ActorId) {
  const outfit=wardrobe[id],m=male(id)
  const o=group(parent)
  const gild=gold(),gem=satin(outfit.gem,'#c3d8c3',33)
  const coat=silk(m?'clouds':'lotus',outfit.main,outfit.hem,12)
  const inner=silk('clouds',outfit.under,outfit.hem,14)
  const belt=satin(outfit.band,'#916958',12)
  const steel=satin('#233345','#a99f89',27)
  const armor=m?silk('armor',outfit.under,outfit.hem,10):inner
  const fabric=satin(outfit.facing,'#433936',19)
  const hands=satin(skin[id],'#372723',16)
  type Ring=[number,number,number,number?]
  function robe(rings:Ring[],mat:Paint,fold=.01,n=56){
    const geom=surface(n,rings.length-1,(u,v)=>{
      const [y,rx,rz,z=0]=rings[Math.round((rings.length-1)*v)]
      const a=(u-.5)*tau
      const ripple=fold*(Math.cos(a*12)+.44*Math.sin(a*6+v))*Math.pow(1-v,.75)
      return [Math.sin(a)*(rx+ripple),y,Math.cos(a)*(rz+ripple)+z]
    },true)
    mesh(o,geom,mat)
  }
  for(const s of [-1,1]){
    const shoe=group(o,s*.101,0,.018)
    ball(shoe,0,.051,.046,.089,.053,.154,outfit.band)
    ball(shoe,0,.071,.159,.067,.044,.049,outfit.main)
    box(shoe,0,.025,.039,.147,.032,.22,'#29232e')
    if(m)tube(o,s*.103,.25,0,.072,.37,belt,.091)
  }
  const ankle=m?.205:.073
  const width=m?.268:.354
  robe([[ankle,width,.239,-.033],[ankle+.043,width-.012,.224,-.03],[.44,.247,.19,-.021],[.69,.187,.145],[.867,.146,.123],[.943,.133,.113]],inner,.017)
  const skirt=surface(60,16,(u,v)=>{
    const start=(1-v)*.42+.35
    const a=start+(tau-start*2)*u
    const drape=(1-v)**1.73
    const folds=(Math.sin(a*12)+.4*Math.sin(a*21))*.016*(1-v)
    const fly=Math.cos(u*tau)**4*.052*(1-v)
    return [Math.sin(a)*(.143+drape*(width-.1)+folds),
      ankle+(.94-ankle)*v+fly, Math.cos(a)*(.129+drape*.138+folds)-drape*.033]
  })
  mesh(o,skirt,coat)
  tube(o,0,1.385,0,.086,.23,hands,.069,20)
  robe([[.865,.151,.131],[.945,.136,.114],[1.04,.153,.122],[1.156,.196,.147,.01],[1.23,.209,.136],[1.293,.215,.111],[1.335,.122,.084],[1.354,.079,.077]],coat,.0035,40)
  // Interleaved cross collars. Each curve follows the profile of the torso.
  for(const s of [1,-1]){
    const edge:Point[]=[[.071*s,1.372,.052],[.074*s,1.303,.113],[.028*s,1.213,.162],[-.054*s,1.082,.14],[-.109*s,.95,.104]]
    const lift=s===-1?.012:0
    for(const a of edge)a[2]+=lift
    const slit:Point[]=edge.map(([x,y,z],i)=>[x+s*(i===0?.024:.061),y-.008,z-(i===0?.023:.013)])
    strip(o,edge,slit,fabric,.007)
    curve(o,slit,.008,gild)
    curve(o,edge,.009,outfit.band)
    curve(o,edge.map(([x,y,z])=>[x+s*.014,y,z+.002]),.0038,gild,5)
    if(m){
      const outer:Point[]=slit.map(([x,y,z])=>[x+s*.028,y-.006,z-.002])
      strip(o,slit,outer,steel,.01)
    }
  }
  robe([[.853,.157,.136],[.907,.15,.131],[.952,.148,.133],[.975,.153,.134]],belt,0,40)
  for(const y of [.857,.965]){
    const cord=rim(o,0,y,0,.153,.006,gild)
    cord.scale.y=.89
  }
  for(let i=-3;i<=3;i++){
    const a=i*.42
    const stud=box(o,Math.sin(a)*.15,.914,Math.cos(a)*.134,.035,.035,.012,gild)
    stud.rotation.set(0,a,Math.PI/4,'YXZ')
  }
  ball(o,0,.912,.148,.047,.047,.018,gild)
  ball(o,0,.912,.163,.029,.034,.013,gem)
  const side=id==='wan'?-1:1
  curve(o,[[0,.892,.149],[side*.059,.794,.159],[side*.049,.667,.175],[side*.082,.56,.199]],.005,gild)
  const pendent=rim(o,side*.082,.542,.205,.033,.014,gem)
  pendent.rotation.x=0
  for(let k=-2;k<=2;k++)rod(o,[side*.082,.512,.213],[side*.082+k*.008,.34,.251],.004,outfit.band)
  if(!m){
    curve(o,[[-.121,1.309,.144],[-.086,1.199,.179],[0,1.164,.191],[.086,1.199,.179],[.121,1.309,.144]],.0045,gild)
    ball(o,0,1.153,.193,.018,.026,.012,gem)
  }

  for(const s of [-1,1]){
    const arm=group(o)
    const pose=m && s===1
    const cx=pose?.266:s*.118,cy=pose?.823:.992+(s===-1?.018:0),cz=pose?.068:.203
    const path=new T.CatmullRomCurve3([
      new T.Vector3(s*.153,1.257,-.009),new T.Vector3(s*.233,1.196,.017),
      new T.Vector3(s*.276,1.06,.057),new T.Vector3(pose?.285:s*.214,pose?.922:1.006,pose?.07:.147),
      new T.Vector3(cx,cy,cz),
    ])
    function sleeve(a:number,b:number,mat:Paint) {
      mesh(arm,surface(24,12,(u,v)=>{
        const t=a+(b-a)*v,pt=path.getPoint(t),theta=u*tau
        const hang=m?.045:.19
        const sweep=Math.sin(t*Math.PI*.45)**3
        const w=.099+.018*Math.sin(t*Math.PI)+sweep*(m?-.038:.023)+.004*Math.cos(theta*8)
        const drop=w+hang*sweep
        const turn=!pose?Math.max(0,t-.4)*2.45:0
        const hangSide=(1-Math.cos(theta))*.41*hang*sweep
        return [pt.x+s*(Math.cos(theta)*w*Math.cos(turn)+hangSide),
          pt.y+Math.cos(theta)*drop*Math.sin(turn)-hang*sweep*.97,
          pt.z+Math.sin(theta)*w]
      },true),mat)
    }
    sleeve(0,.81,coat)
    sleeve(.81,.84,gild)
    sleeve(.84,.976,m?steel:fabric)
    sleeve(.976,1,gild)
    ball(arm,s*.18,1.216,-.001,.102, .091,.096,coat,18)
    if(!pose){
      const lining=ball(arm,cx+s*(m?.018:.072),cy-(m?.044:.18),cz,.032,m?.108:.307,m?.067:.12,outfit.band,20)
      lining.rotation.z=s*.22
    }
    const hand=group(o,cx,cy,cz)
    if(!pose){
      ball(hand,-s*.047,.014,.018,.091,.039,.042,hands)
      for(let j=0;j<4;j++){
        const index=group(hand,-s*.099,(1.2-j)*.014,.031+j*.009)
        rod(index,[0,.016,0],[-s*(.068-.009*j),.012,.009],.012,hands,.009)
      }
      ball(hand,-s*.031,.044,.029,.05,.018,.019,hands,10).rotation.z=.28*s
    }else{
      ball(hand,-.003,-.061,0,.047,.086,.047,hands)
      for(let i=0;i<4;i++)ball(hand,(i-1.5)*.017,-.106,.027,.012,.061,.014,hands,8)
    }
    if(m){
      const plate=group(o,s*.228,1.291,-.003)
      plate.rotation.z=-s*.24
      for(let j=0;j<3;j++) {
        ball(plate,0,-j*.047,0,.136-j*.008,.048,.142-j*.007,steel,14)
        const edge=rim(plate,0,-j*.047,0,.137-j*.008,.008,gild,20)
        edge.scale.y=1.04
      }
      ball(plate,0,-.04,.134,.038,.031,.014,gild)
      ball(plate,0,-.04,.146,.024,.018,.012,gem)
      const guard=box(o,s*.174,1.011,.035,.133,.162,.085,armor)
      guard.rotation.z=s*.17
    }
  }
  if(m){
    const sword=group(o,-.162,.94,.031)
    sword.rotation.set(1.14,0,.22)
    tube(sword,0,-.404,0,.026,.828,steel,.037,9)
    box(sword,0,.018,0,.187,.026,.051,gild)
    tube(sword,0,.147,0,.024,.24,belt)
    for(let j=0;j<6;j++)rim(sword,0,.078+j*.027,0,.024,.004,gild,12)
    tube(sword,0,.274,0,.031,.048,gild,.031,10)
    ball(sword,0,.306,0,.022,.022,.022,gem)
  } else if(id!=='chun') {
    const fan=group(o,-.089,1.058,.258)
    fan.rotation.z=.62
    tube(fan,0,-.029,-.005,.01,.255,gild,.01,8)
    const edge=rim(fan,0,.22,0,.122,.006,gild,36);edge.rotation.x=0
    tube(fan,0,.22,0,.12,.005,fabric,.12,36).rotation.x=Math.PI*.5
    curve(fan,[[-.06,.117,.006],[-.034,.207,.006],[.047,.248,.006],[.073,.309,.006]],.0024,outfit.band)
    for(const [x,y] of [[-.038,.192],[.012,.23],[.056,.271]]){
      for(let j=0;j<5;j++){
        const a=tau*j/5
        ball(fan,x+.014*Math.sin(a),y+.014*Math.cos(a),.006,.008,.013,.003,outfit.main,7).rotation.z=-a
      }
      ball(fan,x,y,.009,.007,.007,.004,gild,6)
    }
  }
  batch(o)
}

export function actor(scene:T.Scene,id:ActorId,ao:T.Material) {
  const root=group(scene),body=group(root)
  const s=wardrobe[id].scale
  body.scale.set(s*(male(id)?1.085:1.028),s,s)
  const head=group(body,0,1.562,.025)
  const emote=face(head,id)
  hairstyle(head,id)
  clothing(body,id)
  const shadowObject=shadow(root,0,0,0,1.47,1.01,ao)
  shadowObject.position.y=.013
  return {root,body,head,emote,scale:s}
}

export function cast(parent:T.Scene,ao:T.Material) {
  const guests=keys(people).map((id,i)=>({id,i,...actor(parent,id,ao)}))
  const player=actor(parent,'shen',ao)
  player.root.visible=false
  let run:Run
  const vec=new T.Vector3()
  let speaker:Person|undefined, speechEnd=0
  return {
    player,
    guests,
    sync(next:Run) {
      run=next
      for(const g of guests){
        const where=placement(g.id,run)
        g.root.position.set(...where.at)
        g.root.rotation.y=where.facing??0
      }
    },
    speak(id:Person,t:number,chars:number){
      speaker=id;speechEnd=t+Math.min(chars*.075,4)
    },
    animate(t:number,camera:T.Camera,focus:Person|undefined,move:number,motion:boolean) {
      const start=motion?t:0
      for(const g of guests) {
        const {head,body,root,i,id}=g
        const phase=start+.772*i
        const talking=motion&&speaker===id&&t<speechEnd
        const faint=id==='ali'&&run.rewrite?.danger==='ali'&&!run.flags.remedy
        const awake=run.bonds[id].caution<2
        const selected=focus===id
        root.worldToLocal(vec.copy(camera.position))
        const turn=T.MathUtils.clamp(Math.atan2(vec.x,vec.z),-.47,.47)
        const attention=selected?1:Math.max(0,1-(vec.length()-1)/5)
        head.rotation.y=attention*turn+Math.sin(phase*1.67)*.027
        head.rotation.x=faint?.35:(talking?.035*Math.sin(t*9):.018*Math.cos(phase*2))-(selected?.025:0)
        head.rotation.z=faint?.32:(awake?.024:-.022)+.012*Math.sin(phase*1.5)
        body.scale.y=g.scale*(1+.0036*Math.sin(phase*2.25))
        body.rotation.x=faint?.14:0
        body.position.y=faint?-.23:0
        g.emote(!!faint||(motion&&phase%(4.3+i*.37)<.135),talking&&Math.sin(t*16)>-.11,!awake)
      }
      player.body.position.y=move*Math.abs(Math.sin(start*8.5))*.032
      player.body.rotation.z=move*Math.sin(start*8.5)*.026
    },
  }
}
