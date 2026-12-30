import * as T from 'three'
import { type ActorId, male, skin } from './Face'
import { ball, batch, curve, gold, group, mesh, rim, rod, satin, strip, surface, tau, tube, type Paint, type Point } from './model'

const colors:Record<ActorId, [string,string,string,string]> = {
  ali:['#221526','#4a2531','#ff7861','#b33129'],
  wan:['#241831','#382038','#e3a4ea','#8b4173'],
  chun:['#321e23','#543130','#effb9f','#276054'],
  shen:['#15172a','#31263c','#fff7d7','#cf3f33'],
  pei:['#161625','#252737','#55c2be','#20625d'],
  lu:['#211b26','#352436','#bd6153','#aa3030'],
}

function lock(p:T.Group,points:Point[],width:number,depth:number,paint:Paint,tip=.025) {
  const spline=new T.CatmullRomCurve3(points.map(pt=>new T.Vector3(...pt)))
  const geom=surface(10,13,(u,v)=>{
    const c=spline.getPoint(v),t=spline.getTangent(v)
    const norm=Math.hypot(t.x,t.y)
    const a=u*tau
    const f=tip+(1-tip)*Math.pow(Math.max(0,Math.sin(v*Math.PI)),.52)
    const side=f*width*Math.sin(a)
    return [c.x-(norm>.03?t.y/norm:1)*side,c.y+(norm>.03?t.x/norm:0)*side,c.z+depth*f*Math.cos(a)]
  },true)
  mesh(p,geom,paint)
}

function ornament(p:T.Group,x:number,y:number,z:number,size:number,petal:Paint,gild:Paint){
  const o=group(p,x,y,z);o.scale.setScalar(size)
  for(let i=0;i<6;i++){
    const a=i*tau/6,s=Math.sin(a),c=Math.cos(a)
    ball(o,.52*s,.52*c,0,.36,.52,.21,petal,8).rotation.z=-a
    rod(o,[0,0,.26],[.62*s,.62*c,.19],.033,gild,.05,5)
  }
  ball(o,0,0,.31,.217,.22,.23,gild,10)
}

export function hairstyle(parent:T.Group,id:ActorId) {
  const o=group(parent),m=male(id),lady=id==='ali'||id==='shen',maid=id==='chun'
  const [base,high,jewel,sash]=colors[id]
  const dark=satin(base,'#393244',19)
  const silk=satin(high,'#4d4254',26)
  const gild=gold(),stone=satin(jewel,'#fff1ba',44)
  const pearl=satin('#fff3dc','#fefbdf',26)

  const cap=surface(52,22,(u,v)=>{
    const a=(u-.5)*tau, side=Math.cos(a)
    const end=2.59-1.59*Math.pow(Math.max(0,side),1.38)
    const t=.015+v*end
    const radius=.193+.0029*Math.sin(a*34+v*7)+.003*Math.cos(a*15)
    return [radius*Math.sin(t)*Math.sin(a),.224*Math.cos(t)+.01,radius*1.054*Math.sin(t)*side-.015]
  },true)
  mesh(o,cap,dark)
  const n=maid?2:1
  for(let i=0;i<n;i++){
    const side=n===1?0:i?1:-1
    const knot=group(o,side*.188,maid?.153:.22,-.094)
    const r=maid?.096:m?.083:lady?.116:.136
    knot.rotation.z=side*-.38
    ball(knot,0,.014,0,r,r*(m?1.24:.96),r*.95,dark,18)
    for(let k=0;k<6;k++){
      const a=tau*k/6
      const braid=ball(knot,Math.sin(a)*r*.51,.014,Math.cos(a)*r*.5,r*.5,r*.96,r*.56,dark,12)
      braid.rotation.z=Math.cos(a)*.25
    }
    rim(knot,0,-r*.3,0,r*.97,.011,sash,24)
    rim(knot,0,-r*.265,0,r*.98,.0036,gild,24)
  }
  if(m){
    const crown=group(o,0,.23,-.064)
    tube(crown,0,.01,0,.094,.072,id==='pei'?gild:sash,.075,12)
    rim(crown,0,.05,0,.078,.0055,gild)
    rim(crown,0,-.019,0,.095,.005,gild)
    if(id==='pei'){
      for(let k=-2;k<=2;k++) {
        const height=.089-Math.abs(k)*.014
        const x=k*.027
        rod(crown,[x,0,.064],[x*1.29,height,.07],.017,gild,.0035,7)
      }
      rod(crown,[-.17,.087,.004],[.17,.087,.004],.004,gild,.003)
      ball(crown,.171,.087,.004,.013,.013,.013,stone,9)
      ball(crown,0,.011,.09,.021,.032,.013,stone)
    } else {
      curve(o,[[-.187,.05,.038],[-.117,.046,.164],[0,.05,.19],[.117,.046,.164],[.187,.05,.038]],.012,sash)
      ball(o,0,.05,.20,.019,.022,.011,gild,8)
    }
  }else {
    if(!maid) {
      const d=id==='wan'?-1:1
      rod(o,[d*.028,.132,.007],[d*.298,.203,-.039],.0045,gild)
      for(let k=0;k<5;k++) {
        const end:Point=[d*(.173+.026*k),.247-.005*k*k,-.015]
        curve(o,[[d*.112,.114,.079],[d*(.139+.023*k),.179,.055],end],.003,gild,5,9)
        ball(o,...end,.009,.01,.011,k%2?stone:gild,8)
      }
      for(let k=0;k<3;k++){
        const x=d*(.237+.021*k),y=.163+k*.009
        const length=.21-k*.036
        rod(o,[x,y,-.022],[x,y-length,-.022],.0019,gild)
        ball(o,x,y-length,-.022,.007,.025,.007,stone,9)
        for(let j=0;j<4;j++)ball(o,x,y-j*.029,-.022,.0045,.0045,.0045,pearl,7)
      }
      if(lady){
        for(let j=-7;j<=7;j++){
          const x=j*.0192,y=.161+.05*Math.pow(j/7,2)
          ball(o,x,y,.126-Math.abs(j)*.005,.006,.007,.006,j%2?pearl:gild,8)
        }
        ornament(o,0,.172,.133,.041,stone,gild)
      }
    }
  }

  for(const s of [-1,1]){
    const skinTone=skin[id]
    ball(o,s*.161,-.031,.006,.035,.051,.024,skinTone)
    ball(o,s*.176,-.034,.023,.018,.029,.009,'#d58c79',9)
    // Side-swept fringe, followed by a finer highlight along the part.
    const fringe:Point[]=[[s*-.008,.133,.137],[s*.061,.127,.167],[s*.129,.089,.139],[s*.168,.04,.088],[s*.164,-.052,.062]]
    if((m&&s===-1)||(id==='wan'&&s===1)||maid){
      fringe[0]=[-.06*s,.159,.139]
      fringe[1]=[.016*s,.122,.176]
      fringe[2]=[.11*s,.072,.166]
    }
    lock(o,fringe,.043,.025,dark)
    const glint=fringe.slice(1,4).map(([x,y,z])=>[x,y+.009,z+.024] as Point)
    curve(o,glint,.0012,silk,5,14)
    lock(o,[[s*.015,.142,.133],[s*.087,.16,.125],[s*.159,.106,.093],[s*.193,.024,.016],[s*.17,-.064,-.041]],.046,.041,dark)
    if(!m||id==='lu'){
      lock(o,[[s*.092,.096,.149],[s*.153,.026,.099],[s*.144,-.084,.102],[s*.179,-.241,.079],[s*.139,-.376,.155]],.018,.015,dark)
      curve(o,[[s*.135,.061,.121],[s*.155,-.053,.109],[s*.18,-.167,.099],[s*.176,-.238,.096]],.0022,silk,4,12)
    }
    if(!m){
      const x=s*.185
      ball(o,x,-.065,.046,.013,.014,.012,gild)
      rod(o,[x,-.074,.046],[x,-.166,.047],.0025,gild)
      ball(o,x,-.124,.046,.008,.013,.008,pearl,9)
      ball(o,x,-.172,.047,.012,.028,.012,stone,10)
      ornament(o,s*.174,.113,.139,maid?.045:.052,stone,gild)
      if(!maid){
        ornament(o,s*.199,.076,.087,.035,pearl,gild)
        ornament(o,s*.114,.158,.094,.028,pearl,gild)
        for(let k=0;k<3;k++)ball(o,s*(.2+k*.01),.113+k*.014,.055,.007,.014,.006,gild,7).rotation.z=-s*.56
      }
    }
    if(!maid){
      const w=m?.61:1
      lock(o,[[s*.093,.147,-.114],[s*.131*w,-.003,-.166],[s*.138*w,-.26,-.174],[s*.187*w,-.54,-.162],[s*.189*w,-.84,-.248]],.086*w,.045,dark,.14)
      const ribbonPath:Point[]=[[s*.102,.208,-.121],[s*.151,-.072,-.23],[s*.204,-.341,-.231],[s*.147,-.57,-.242],[s*.263,-.79,-.294]]
      strip(o,ribbonPath,ribbonPath.map(([x,y,z])=>[x+.031*s,y+.017,z]),sash,.005)
    }
  }
  if(!maid){
    lock(o,[[0,.16,-.118],[0,-.035,-.209],[0,-.29,-.209],[.043,-.59,-.211],[-.011,-.792,-.269],[-.057,-1.02,-.241]],m?.086:.152,.058,dark,.16)
    for(let i=-2;i<=2;i++) {
      const x=i*(m?.025:.048)
      curve(o,[[x*.44,.109,-.208],[x,-.09,-.265],[x,-.35,-.263],[x+.039,-.592,-.261],[x*.79,-.802,-.305]],.003,silk,4,11)
    }
  }
  if(maid){
    for(let i=-2;i<=2;i++){
      const x=i*.041
      lock(o,[[x*.46,.166,.135],[x*.87,.111,.193],[x+.023,.023+Math.abs(i)*.013,.185]],.031,.014,dark)
    }
  }
  batch(o)
}
