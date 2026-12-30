import * as T from 'three'
import { clues, keys, type Clue } from '../game/story'
import type { Run } from '../game/state'
import { layout, placement, tableY } from './layout'
import { ball, batch, box, curve, glow, gold, group, lathe, plane, rim, rod, satin, seeded, shadow, tau, texture, tube, unlit, type Paint, type Point } from './model'
import { lanternPaper } from './textiles'

function documentFace(name: string, lines: string[], seal: string) {
  const map=texture(640,384,g=>{
    const rand=seeded(53)
    const paper=g.createLinearGradient(0,0,640,384)
    paper.addColorStop(0,'#dbaf71');paper.addColorStop(.32,'#ffefc1');paper.addColorStop(.68,'#efd4a4');paper.addColorStop(1,'#d39e63')
    g.fillStyle=paper;g.fillRect(0,0,640,384)
    for(let j=0;j<5400;j++){
      g.fillStyle=rand()>.5?'#a6743b21':'#fff5ce36'
      g.fillRect(rand()*640,rand()*384,rand()*4+1,rand()*2)
    }
    g.strokeStyle='#925d3f';g.lineWidth=2;g.strokeRect(31,22,578,340)
    g.lineWidth=1;g.strokeRect(38,30,564,324)
    g.fillStyle='#432623';g.textAlign='center'
    g.font='600 53px Song,serif'
    Array.from(name).forEach((v,i)=>g.fillText(v,535,111+i*62))
    g.font='600 26px Song,serif'
    lines.forEach((line,j)=>{
      Array.from(line).forEach((v,i)=>g.fillText(v,446-j*62,80+i*32))
    })
    g.save();g.translate(115,268);g.rotate(-.13)
    g.fillStyle='#aa3323';g.fillRect(-45,-45,90,90);g.strokeStyle='#fadfb2';g.lineWidth=2;g.strokeRect(-41,-41,82,82)
    g.fillStyle='#ffe7b4';g.font='600 65px Song,serif';g.fillText(seal,0,22);g.restore()
  })
  return new T.MeshLambertMaterial({map,side:T.DoubleSide})
}

export function evidence(parent:T.Scene,ao:T.Material,halo:T.SpriteMaterial) {
  const gild=gold()
  const ivory=satin('#f7f4dc','#ffebc2',56)
  const jade=satin('#76d6bd','#d3edfa',46)
  const turquoise=satin('#21878a','#98dad4',45)
  const wood=satin('#542129','#9b6453',26)
  const wine=satin('#883225','#ffcd85',58)
  const silk='#ae2627'
  const dark='#283136',red=satin('#a22b28','#ba4232',23)
  const bright=unlit('#fff5b6')
  const flameMat=unlit('#ffad42')
  const paper=lanternPaper()
  const groups={} as Record<Clue,T.Group>
  const staticProps=group(parent)
  const flames:T.Group[]=[]
  const swap=group(parent)
  const writTrace=group(parent)
  const lampLight=new T.PointLight('#ff9b49',1.6,4,1.55)
  parent.add(lampLight)
  const censer=(o:T.Group,y:number)=>{
    const f=group(o,0,y,0)
    ball(f,0,.066,0,.026,.068,.026,flameMat,9)
    ball(f,0,.048,.012,.018,.045,.019,bright,8)
    glow(f,0,.082,.033,.58,halo)
    flames.push(f)
  }
  function dish(p:T.Group,r:number,paint:Paint) {
    const scale=r/.25
    const o=group(p)
    lathe(o,[[0,0],[.123,0],[.126,.016],[.23,.05],[.25,.07],[.235,.07],[.195,.05],[.128,.026],[0,.025]],paint)
    rim(o,0,.07,0,.245,.006,gild)
    o.scale.setScalar(scale)
    shadow(p,0,0,0,r*2.9,r*2.5,ao)
  }
  function cup(o:T.Group,clean:boolean) {
    const tone=clean?jade:ivory
    dish(o,.17,tone)
    const c=group(o,0,.022,0)
    lathe(c,[[.001,0],[.088,0],[.091,.012],[.051,.026],[.037,.064],[.045,.08],[.09,.105],[.114,.15],[.124,.196],[.116,.2],[.104,.153],[.083,.115],[.05,.094],[0,.09]],tone)
    for(const [y,r] of [[.014,.084],[.077,.044],[.17,.119],[.195,.122]])rim(c,0,y,0,r,.0035,gild)
    tube(c,0,.177,0,.111,.001,clean?satin('#c48735','#efd087',45):wine,.111,44)
    if(!clean){
      const rand=seeded(153)
      const powder=unlit('#fff5e9')
      for(let i=0;i<29;i++){
        const a=rand()*.93-.25
        ball(c,.119*Math.sin(a),.2+rand()*.002,.119*Math.cos(a),.002+rand()*.005,.0029,.0037,powder,6)
      }
    }
  }
  function jug(o:T.Group) {
    lathe(o,[[0,0],[.136,0],[.141,.024],[.13,.043],[.157,.092],[.174,.166],[.164,.213],[.117,.28],[.078,.308],[.074,.365],[.087,.38]],jade)
    lathe(o,[[0,.375],[.1,.378],[.101,.389],[.073,.406],[.022,.417],[.013,.43]],turquoise)
    ball(o,0,.435,0,.025,.02,.025,gild,14)
    for(const [r,y] of [[.135,.027],[.14,.056],[.131,.261],[.125,.272],[.077,.321],[.085,.376]])rim(o,0,y,0,r,.004,gild)
    curve(o,[[.105,.103,0],[.236,.125,0],[.261,.224,0],[.176,.355,0],[.06,.347,0]],.027,jade,10,23)
    curve(o,[[-.124,.132,0],[-.218,.187,0],[-.261,.305,0],[-.334,.35,0]],.039,jade,12,19)
    rod(o,[-.319,.343,0],[-.335,.352,0],.045,gild,.044,16)
    rod(o,[-.332,.349,0],[-.337,.353,0],.031,dark,.031,16)
    for(let i=0;i<6;i++){
      const a=i*tau/6
      const petal=ball(o,.035*Math.sin(a),.165+.036*Math.cos(a),.171,.013,.035,.005,gild,10)
      petal.rotation.z=-a
    }
    ball(o,0,.165,.174,.012,.012,.006,ivory,10)
    shadow(o,0,.001,0,.61,.51,ao)
    o.rotation.y=-.26
  }
  function pendant(o:T.Group) {
    box(o,0,.021,0,.376,.036,.187,'#5a2031')
    box(o,0,.031,0,.354,.021,.172,'#b43732')
    const ring=group(o,-.067,.054,0)
    rim(ring,0,0,0,.051,.025,jade,28)
    rim(ring,0,.019,0,.05,.005,gild,28)
    rim(ring,0,.003,0,.077,.0028,gild,28)
    curve(ring,[[.002,.023,-.022],[.015,.027,-.039],[.002,.024,-.048],[.017,.014,-.073]],.0028,'#355e61')
    curve(o,[[.005,.056,0],[.036,.05,-.018],[.06,.053,0],[.11,.05,.018]],.007,silk)
    for(let i=0;i<7;i++)rod(o,[.083,.05,.016],[.146,.05,(i-3)*.007+.025],.0038,silk)
    ball(o,.071,.053,.013,.013,.013,.013,gild)
    shadow(o,0,.001,0,.52,.26,ao)
    o.rotation.y=-.07
  }
  function scroll(o:T.Group,night:boolean) {
    const w=.56,h=.31
    const face=night? documentFace('巡夜簿',['一更两队','二更撤东廊','更毕回府','照旧核验'],'巡'):
      documentFace('白行令',['今夜二更','撤东廊诸卫','奉令即行','不得有误'],'令')
    plane(o,0,.023,0,w,h,face).rotation.x=-Math.PI/2
    for(const s of [-1,1]){
      tube(o,s*w/2,.024,0,.023,h+.018,'#f0d09a',.023,14)
      for(const q of [-1,1])tube(o,s*w/2,.024,q*(h/2+.014),.019,.039,wood)
      for(const c of o.children.slice(-3))c.rotation.x=Math.PI*.5
    }
    shadow(o,0,0,0,.95,.43,ao);o.rotation.y=night?.18:-.18
  }
  function lantern(o:T.Group) {
    const base=group(o,0,-.98,0)
    lathe(base,[[.243,0],[.26,.083],[.159,.16],[.09,.23],[.057,.81],[.15,.89],[.215,.95],[.216,1.02],[0,1.02]],wood,10)
    for(const [y,r] of [[.08,.263],[.21,.111],[.788,.075],[.956,.226]])tube(base,0,y,0,r,.027,gild,r,10)
    tube(o,0,.357,0,.209,.674,paper,.266,8)
    for(let j=0;j<8;j++){
      const s=Math.sin(j*tau/8),c=Math.cos(j*tau/8)
      rod(o,[s*.209,0,c*.209],[s*.27,.692,c*.27],.015,wood)
    }
    tube(o,0,.694,0,.325,.039,gild,.325,8)
    tube(o,0,.77,0,.317,.13,wood,.092,8)
    ball(o,0,.87,0,.054,.068,.054,gild)
    glow(o,0,.358,.117,1.59,halo)
    shadow(base,0,0,0,1.02,.99,ao)
  }
  function mirror(o:T.Group){
    const disk=group(o,0,.244,0)
    tube(disk,0,0,0,.185,.028,satin('#a3b6b0','#ffeecc',40),.185,28)
    rim(disk,0,.009,0,.19,.018,gild)
    rim(disk,0,.012,0,.163,.004,gild)
    disk.rotation.x=1.37
    for(const path of [
      [[-.11,.016,-.12],[-.047,.017,-.032],[-.061,.017,.043],[.017,.017,.155]],
      [[.14,.016,-.081],[.051,.017,-.065],[-.047,.017,-.032],[-.158,.017,.041]],
    ] as Point[][])curve(disk,path,.0035,dark)
    box(o,0,.03,0,.42,.058,.16,wood)
    for(const x of [-.12,.12])rod(o,[x,.05,.06],[x,.14,.064],.012,gild)
    shadow(o,0,.001,0,.6,.32,ao)
  }
  function herbs(o:T.Group) {
    const parcel=group(o,0,.016,0)
    box(parcel,0,.056,0,.225,.113,.166,'#eec290')
    for(const s of [-1,1])box(parcel,s*.069,.119,0,.145,.019,.172,'#f0d1a1').rotation.z=-s*.22
    box(parcel,0,.07,0,.022,.148,.179,silk)
    box(parcel,0,.069,0,.244,.149,.022,silk)
    for(const s of [-1,1])curve(parcel,[[0,.15,0],[s*.053,.201,.014],[s*.081,.147,.03],[0,.15,0],[s*.103,.14,.083]],.007,silk)
    shadow(o,0,0,0,.43,.32,ao)
    const vase=group(o,.21,0,.01)
    lathe(vase,[[0,0],[.04,0],[.059,.07],[.05,.12],[.022,.157],[.022,.193]],ivory)
    tube(vase,0,.197,0,.025,.048,red)
    rim(vase,0,.177,0,.026,.005,gild)
  }
  function ledger(o:T.Group) {
    for(let i=0;i<3;i++){
      const b=group(o,0,i*.04+.022,0)
      box(b,0,0,0,.414,.036,.302,'#f6dda8')
      for(const s of [-1,1])box(b,0,s*.019,0,.434,.006,.318,teal)
      for(let j=-2;j<=2;j++)box(b,.184,0,j*.053,.004,.05,.01,ivory)
      b.rotation.y=(i-1)*.14
    }
    const page=documentFace('赈银',['赈银八千两','转内府私库','经手崔闻','九月初二'],'崔')
    const sheet=plane(o,-.094,.134,.043,.393,.245,page)
    sheet.rotation.order='YXZ';sheet.rotation.set(-Math.PI/2,.29,0)
    shadow(o,0,0,0,.8,.56,ao)
  }

  const teal=satin('#12354b','#7a8b8e',20)
  for(const id of keys(clues)) {
    const obj=group(parent,...layout[id].at)
    groups[id]=obj
    switch(id){
      case 'cup': cup(obj,false);cup(swap,true);swap.position.copy(obj.position);batch(swap);break
      case 'jug': jug(obj);break
      case 'jade': pendant(obj);break
      case 'writ':
        scroll(obj,false)
        writTrace.position.copy(obj.position)
        box(writTrace,0,.01,0,.12,.014,.12,silk).rotation.y=.20
        break
      case 'log':scroll(obj,true);break
      case 'lamp':lantern(obj);break
      case 'mirror':mirror(obj);break
      case 'note':{
        const page=documentFace('密信',['见盏起灭东灯','旧账随人沉水','自还汝弟'],'崔')
        plane(obj,0,.089,-.018,.373,.21,page).rotation.set(-.96,Math.PI,0,'YXZ')
        box(obj,0,-.014,0,.434,.033,.21,'#e0b27e')
        break
      }
      case 'herbs':herbs(obj);break
      case 'ledger':ledger(obj);break
      case 'cord':
        for(let j=0;j<3;j++)rim(obj,-.04+.03*j,.022+.008*j,0,.061,.009,silk,18)
        curve(obj,[[.04,.026,.023],[.081,.018,.093],[.152,.017,.079],[.18,.017,.146]],.008,silk)
        ball(obj,.133,.02,.077,.019,.015,.023,gild)
        shadow(obj,0,0,0,.48,.41,ao);break
      case 'token':
        tube(obj,0,.021,0,.123,.043,wood,.123,8)
        rim(obj,0,.043,0,.094,.009,gild,8)
        for(let j=0;j<5;j++)ball(obj,.041*Math.sin(tau*j/5),.046,.041*Math.cos(tau*j/5),.016,.006,.03,ivory,8).rotation.y=j*tau/5
        curve(obj,[[0,.05,-.114],[.023,.051,-.012],[-.014,.051,.013],[.01,.051,.119]],.005,'#120e10')
        break
    }
    batch(obj)
  }

  const rand=seeded(453)
  const orange=satin('#df7429','#ffd37d',13)
  const leaves=satin('#468058','#818840')
  for(const s of [-1,1]){
    const o=group(staticProps,s*1.35,tableY,-.316)
    dish(o,.241,ivory)
    for(let i=0;i<6;i++){
      const x=i===5?0:.126*Math.sin(tau*i/5),z=i===5?0:.126*Math.cos(tau*i/5),y=i===5?.248:.125
      if(s>0) {
        ball(o,x,y,z,.086,.079,.086,orange,14)
        tube(o,x,y+.081,z,.009,.026,wood,.006,6)
        ball(o,x+.037,y+.081,z,.04,.009,.021,leaves,8).rotation.y=rand()
      } else {
        tube(o,x,y-.018,z,.084,.103,'#f3c289',.076,10)
        for(let k=0;k<5;k++)ball(o,x+.04*Math.sin(k*tau/5),y+.029,z+.04*Math.cos(k*tau/5),.025,.014,.027,'#dc9052',8)
        ball(o,x,y+.034,z,.022,.013,.022,silk,8)
      }
    }
    const candle=group(staticProps,s*1.57,tableY,-.883)
    lathe(candle,[[0,0],[.129,0],[.134,.026],[.079,.05],[.039,.076],[.029,.22],[.052,.268],[.153,.327],[.162,.349],[0,.351]],gild)
    rim(candle,0,.245,0,.051,.012,wood)
    tube(candle,0,.49,0,.058,.29,red)
    censer(candle,.627)
    shadow(candle,0,.001,0,.54,.41,ao)
    for(let j=0;j<2;j++)rod(staticProps,[s*(.392+j*.052),tableY+.016,-.63],[s*(.288+j*.052),tableY+.016,-1.059],.012,wood,.007)
    const bowl=group(staticProps,s*.622,tableY,-.876)
    dish(bowl,.184,ivory)
    for(let i=0;i<29;i++){
      const a=rand()*tau,d=.127*rand()
      ball(bowl,Math.sin(a)*d,.07+(.127-d)*.61,Math.cos(a)*d,.034,.035,.032,i%3?red:orange,8)
    }
  }
  batch(staticProps)
  return {
    groups, swap,
    sync(run:Run) {
      groups.cup.visible=!run.flags.swap
      swap.visible=!!run.flags.swap
      groups.writ.visible=!(run.flags.hidden||run.flags.delivered)
      writTrace.visible=!groups.writ.visible
      groups.lamp.position.set(...placement('lamp',run).at)
      lampLight.position.copy(groups.lamp.position).y+=.43
      lampLight.intensity=run.flags.light?3.1:run.rewrite?.danger ? 0:1.18
      groups.lamp.visible=!(run.rewrite?.danger&&!run.flags.light)
    },
    animate(t:number){
      flames.forEach((f,i)=>{
        f.rotation.z=.08*Math.sin(t*4+i)+.03*Math.cos(t*8)
        f.scale.y=1+.093*Math.sin(t*6+i)+.047*Math.cos(t*11)
      })
    },
  }
}
