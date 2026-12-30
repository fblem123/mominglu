import * as T from 'three'
import {
  ball, batch, box, bronze, curve, glow, gold, group, lathe, mesh, plane, rim, rod, satin,
  seeded, shadow, surface, tau, texture, tube, unlit, type Point,
} from './model'
import { deck, pillars } from './layout'
import { blossom, brocade, floorWood, lanternPaper, painting } from './textiles'

export function salon(parent: T.Object3D, halo: T.SpriteMaterial, ao: T.Material) {
  const gild = gold(), ochre = bronze()
  const beams = satin('#722328','#b46743',20)
  const lacquer = satin('#642528','#875535',19)
  const wood = satin('#451e22','#7a4535')
  const teal = satin('#164450','#8b7853')
  const plum='#301e29'
  const paper=lanternPaper(), shine=unlit('#ffe292')
  const floor=floorWood(), carpet=brocade('#692b2a','#c58348')
  const screenMat=painting()
  const runner=brocade('#164450','#edb765')
  function column(p:T.Group,x:number,z:number,h=3.91) {
    tube(p,x,h*.5,z,.147,h,beams,.14,20)
    const base=group(p,x,0,z)
    lathe(base,[[.224,0],[.224,.095],[.17,.144],[.179,.151],[.204,.198],[.204,.253],[.16,.31],[.158,.47]],plum,16)
    for(const [y,r,h] of [[.09,.224,.021],[.25,.21,.026],[.47,.168,.047],[.54,.154,.018],[3.04,.154,.026],[3.18,.162,.059],[3.4,.18,.026]])tube(p,x,y,z,r,h,ochre)
    box(p,x,h-.46,z,.39,.18,.39,teal)
    box(p,x,h-.37,z,.5,.055,.5,ochre)
    box(p,x,h-.235,z,.69,.17,.59,lacquer)
    shadow(p,x,0,z,.95,.96,ao)
  }
  function railing(p:T.Group,x:number,z:number,length:number,side=false) {
    const o=group(p,x,0,z);if(side)o.rotation.y=Math.PI/2
    const count=Math.max(1,Math.round(length/1.54)),half=length/2
    box(o,0,.11,0,length,.14,.12,wood)
    box(o,0,.702,0,length+.09,.092,.162,beams)
    box(o,0,.637,0,length,.026,.14,ochre)
    box(o,0,.52,0,length,.05,.048,wood)
    box(o,0,.268,0,length,.046,.05,wood)
    for(let j=0;j<=count;j++){
      const w=length/count, dx=-half+w*j
      box(o,dx,.44,0,.137,.88,.137,lacquer)
      box(o,dx,.837,0,.199,.064,.19,ochre)
      box(o,dx,.759,0,.173,.048,.158,teal)
      tube(o,dx,.922,0,.13,.11,ochre,.036,4).rotation.y=Math.PI/4
      if(j===count)continue
      const c=dx+w/2
      for(const s of [-1,1]){
        box(o,c+s*.26,.4,0,.04,.48,.045,wood)
        box(o,c+s*.37,.4,0,.04,.28,.045,wood)
      }
      for(const a of [-1,1]){
        box(o,c+a*.084,.398,0,.035,.224,.037,lacquer).rotation.z=Math.PI/4
        box(o,c+a*.084,.398,0,.035,.224,.037,lacquer).rotation.z=-Math.PI/4
      }
    }
  }
  function lantern(p:T.Group,x:number,z:number,top:number,drop:number,scale:number) {
    const y=top-drop
    tube(p,x,top-drop/2,z,.013,drop,plum,.013,6)
    const o=group(p,x,y,z)
    o.scale.setScalar(scale)
    lathe(o,[[.112,-.35],[.206,-.3],[.278,-.185],[.31,-.04],[.31,.073],[.268,.211],[.195,.3],[.105,.342]],paper,24)
    for(const s of [-1,1]){
      tube(o,0,.35*s,0,.152,.077,wood)
      tube(o,0,.366*s,0,.157,.017,gild)
      tube(o,0,.307*s,0,.195,.017,ochre)
    }
    tube(o,0,-.48,0,.012,.24,gild)
    ball(o,0,-.464,0,.043,.054,.043,gild,8)
    tube(o,0,-.709,0,.061,.32,'#c5312a',.025,10)
    tube(o,0,-.555,0,.044,.036,gild)
    glow(o,0,-.035,0,1.78,halo)
  }
  function beamsAt(p:T.Group,cx:number,z:number,width:number){
    box(p,cx,3.79,z,width+.64,.34,.32,wood)
    box(p,cx,3.59,z,width+.44,.056,.3,ochre)
    box(p,cx,3.48,z,width,.17,.23,teal)
    for(const s of [-1,1]){
      const offset=cx+s*width/2
      const shape:Point[]=[[offset,2.58,z],[offset-s*.36,3.05,z],[offset-s*.95,3.34,z],[offset-s*1.6,3.5,z]]
      curve(p,shape,.078,beams)
      curve(p,shape.map(([x,y,z])=>[x,y-.057,z]),.023,ochre)
      for(let n=0;n<3;n++)box(p,offset-(n*.16+.08)*s,3.03+n*.11,z,.31,.085,.19,n===1?ochre:teal)
    }
  }
  function roof(p:T.Group,cx:number,cz:number,w:number,d:number) {
    const o=group(p,cx,3.93,cz)
    const roofMat=satin('#192739','#7ca5b2',18)
    for(const s of [-1,1]) {
      const patch=(u:number,v:number):Point=> {
        const k=u*2-1
        return [k*(w*.5+.59-v*d*.2),v*v*1.64+Math.abs(k)**4*.6*(1-v),s*(1-v)*(d*.5+.6)]
      }
      mesh(o,surface(22,10,patch),roofMat)
      for(let i=0;i<=36;i++) {
        curve(o,[patch(i/36,0),patch(i/36,.33),patch(i/36,.66),patch(i/36,1)],.035,roofMat,5,7)
      }
      curve(o,[0,.17,.34,.5,.66,.83,1].map(u=>patch(u,0)),.127,wood,6,15)
      curve(o,[0,.17,.34,.5,.66,.83,1].map(u=>{ const [x,y,z]=patch(u,0);return [x,y-.085,z+s*.08] }),.025,ochre)
    }
    box(o,0,1.59,0,w-.9,.2,.23,teal)
    box(o,0,-.048,0,w,.066,d,plum)
    for(let i=-2;i<=2;i++){
      box(o,i*w/5,-.13,0,.16,.18,d+.31,beams)
      box(o,0,-.22,i*d/5,w+.31,.11,.12,wood)
    }
  }
  function table(p:T.Group,x:number,z:number,width:number,height:number,depth:number, cloth:boolean) {
    const o=group(p,x,0,z)
    shadow(o,0,0,0,width*1.68,depth*2.34,ao)
    for(const s of [-1,1])for(const q of [-1,1]){
      const dx=s*(width/2-.15),dz=q*(depth/2-.12)
      box(o,dx,height*.45,dz,.11,height*.9,.1,wood)
      for(const y of [.11,height-.23])box(o,dx,y,dz,.12,.04,.114,ochre)
      shadow(o,dx,0,dz,.45,.45,ao)
    }
    box(o,0,height-.16,0,width-.16,.155,depth-.12,lacquer)
    box(o,0,height-.214,0,width-.13,.023,depth-.093,ochre)
    box(o,0,height-.096,0,width+.05,.056,depth+.04,wood)
    box(o,0,height-.066,0,width+.094,.02,depth+.066,gild)
    box(o,0,height-.029,0,width+.1,.052,depth+.08,lacquer)
    if(cloth){
      box(o,0,height-.14,depth/2-.048,width-.32,.106,.01,teal)
      for(let i=-4;i<=4;i++)box(o,i*.342,height-.14,depth/2-.036,.071,.071,.012,ochre).rotation.z=.785
      plane(o,0,height-.001,0,width*.72,depth+.08,runner).rotation.x=-Math.PI*.5
    }
  }
  function screen(p:T.Group,x:number,z:number,w:number) {
    const o=group(p,x,0,z)
    plane(o,0,1.31,0,w,1.82,screenMat)
    for(const y of [.16,.37,2.24,2.4])box(o,0,y,0,w+.1,.07,.08,wood)
    for(const y of [.42,2.2])box(o,0,y,0,w,.02,.086,ochre)
    for(let i=-2;i<=2;i++){
      box(o,i*w/4,1.24,.018,.063,2.43,.074,wood)
      box(o,i*w/4,2.47,.018,.082,.061,.089,ochre)
      if(i%2===0)box(o,i*w/4,.056,0,.21,.1,.44,wood)
    }
    for(let j=0;j<26;j++)box(o,(j/26-.48)*w,.265,0,.021,.21,.024,ochre)
    shadow(o,0,0,0,w*1.4,1.05,ao)
  }
  function pole(p:T.Group,x:number,z:number) {
    tube(p,x,.46,z,.105,.86,wood,.086,10)
    tube(p,x,.13,z,.23,.26,plum,.165,8)
    tube(p,x,.236,z,.2,.025,ochre,.19,8)
    tube(p,x,.862,z,.155,.055,ochre)
    tube(p,x,1.14,z,.167,.5,shine,.167,6)
    for (let i=0;i<6;i++) {
      const a=i*tau/6
      box(p,x+.164*Math.sin(a),1.12,z+.164*Math.cos(a),.026,.47,.029,wood)
    }
    tube(p,x,1.431,z,.297,.174,teal,.045,6)
    tube(p,x,1.35,z,.29,.026,gild,.29,6)
    glow(p,x,1.13,z,1.22,halo)
  }
  for(const [area,[x,z,w,d]] of Object.entries(deck)){
    const o=group(parent)
    box(o,x,-.202,z,w,.38,d,wood)
    plane(o,x,0,z,w,d,floor).rotation.x=-Math.PI*.5
    for(const s of [-1,1]){
      railing(o,x,z+s*(d/2-.12),w-.25)
      const edge=x+s*(w/2-.14)
      if((x>0&&s===1)||(x<0&&s===-1))railing(o,edge,z,d-.25,true)
      else {
        railing(o,edge,-2.61,3.3,true);railing(o,edge,3.91,2.36,true)
      }
    }
    if(area==='banquet'){
      for(const [a,b] of pillars.slice(0,2).concat(pillars.slice(6,8))) column(o,a,b)
      for(const side of [-1,1]) {
        const px=3.47*side
        lantern(o,2.54*side,-2.58,3.6,1.46,.9)
        lantern(o,px*.62,3.36,3.65,.97,.86)
        box(o,px,3.71,.18,.28,.33,6.73,wood)
        box(o,px,3.53,.18,.24,.049,6.68,ochre)
      }
      beamsAt(o,0,-2.88,6.94);beamsAt(o,0,3.28,6.94)
      roof(o,0,.21,7.8,7.18)
      for(const [r,w,m] of [[3.31,.139,wood],[3.21,.041,gild],[3.43,.041,ochre]] as const){
        const arch=mesh(o,new T.TorusGeometry(r,w,8,76,Math.PI*1.33),m,0,.55,-3.14)
        arch.rotation.z=-.165*Math.PI
      }
      table(o,0,-.48,3.55,.85,1.22,true)
      plane(o,0,.006,-.23,4.9,3.18,carpet).rotation.x=-Math.PI*.5
      screen(o,0,4.62,3.98)
      for(const s of [-1,1])pole(o,s*2.43,4.5)
    } else if(area==='gallery'){
      for(const [px,pz] of pillars.slice(-4))column(o,px,pz)
      roof(o,x,.21,7.22,7.81)
      for(const s of [-1,1]) {
        beamsAt(o,x,.21+s*3.5,6.45)
        for(const q of [-1,1]) lantern(o,x+q*2.45,.21+s*3.12,3.73,1.27,.89)
      }
      screen(o,12.45,-2.53,3.22)
      table(o,12.47,-1.46,1.37,.79,.71,false)
      table(o,14.48,.18,1.19,.72,.76,false)
      box(o,12.42,.85,-2.69,.56,.072,.26,wood)
      plane(o,x,.006,-.53,5.4,3.42,carpet).rotation.x=-Math.PI*.5
    } else {
      table(o,-11.26,-.71,1.59,.79,.86,false)
      table(o,-14.26,.01,1.31,.87,.79,false)
      tube(o,-13.04,.44,-3.42,.152,.88,wood,.165,12)
      for(let i=0;i<4;i++)rim(o,-13.04,.5+i*.052,-3.42,.165,.027,'#bf8e60',12)
      box(o,-10.03,.26,1.82,.59,.55,.57,teal)
      box(o,-10.03,.542,1.82,.64,.036,.62,ochre)
      for(const [px,pz] of [[-9.27,-2.92],[-14.93,-2.9],[-9.48,1.82],[-15.74,2.98]])pole(o,px,pz)
      const boat=group(o,-12.65,-.34,-5.55)
      boat.rotation.y=.12
      const hull=surface(18,10,(u,v)=>{
        const a=(u-.5)*2
        return [a*2.8,Math.pow(Math.abs(v*2-1),2)*.68+a*a*.57,Math.sin((v-.5)*2.6)*(.86-a*a*.58)]
      })
      mesh(boat,hull,wood)
      for(const s of [-1,1]){
        curve(boat,[[-2.8,1.25,.27*s],[-1.4,.807,.69*s],[0,.69,.831*s],[1.4,.807,.69*s],[2.8,1.25,.27*s]],.037,ochre)
        rod(boat,[s*1.46,.35,.36],[s*1.46,1.53,.36],.035,wood)
        lantern(boat,s*1.46,.36,1.58,.32,.44)
      }
    }
    batch(o)
  }
  for(const s of [-1,1]){
    const o=group(parent,s*6.38,0,.88)
    box(o,0,-.19,0,3.62,.36,3.54,wood)
    plane(o,0,0,0,3.62,3.54,floor).rotation.x=-Math.PI*.5
    for(const z of [-1.67,1.67]){
      railing(o,0,z,3.57)
      for(const side of [-1,1]){
        column(o,side*1.347,z)
        lantern(o,side*.84,z,3.45,.9,.7)
      }
      beamsAt(o,0,z,2.78)
    }
    roof(o,0,0,3.89,3.72)
    batch(o)
  }
}

export function floweringPlums(parent:T.Object3D) {
  const rand=seeded(32345)
  const bark=satin('#37252c','#573635',12)
  const map=texture(256,256,g=>{
    function sprig(x:number,y:number,r:number,n:number){
      if(n===0){
        for(let j=0;j<8;j++){
          const dx=x+rand()*44-22,dy=y+rand()*40-20
          blossom(g,dx,dy,rand()*11+5,['#f18596','#c7465f','#ffd5c3','#ff9d98'][Math.floor(rand()*4)],'#ffcc9d')
        }
      }else{
        for(let i=0;i<3;i++)sprig(x+Math.cos(i*tau/3+n)*r,y+Math.sin(i*tau/3+n)*r,r*.54,n-1)
      }
    }
    sprig(128,128,46,2)
  })
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  const material=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.38,emissive:'#47131f'})
  const patches:T.Matrix4[]=[]
  const mass=group(parent)
  const obj=new T.Object3D()
  function tip(base:Point,dir:Point,thick:number,depth:number) {
    const [x,y,z]=base, [dx,dy,dz]=dir
    const end:Point=[x+dx,y+dy,z+dz]
    rod(mass,base,end,thick,bark,thick*.63,6)
    if(depth<=1) {
      for(let i=0;i<3;i++) {
        const u=.28+rand()*.95
        obj.position.set(x+dx*u+(rand()-.5)*.36,y+dy*u+(rand()-.5)*.42,z+dz*u+(rand()-.5)*.45)
        obj.rotation.set(rand()*1.5-.75,rand()*Math.PI,rand()*tau)
        obj.scale.setScalar(.51+rand()*.74)
        obj.updateMatrix();patches.push(obj.matrix.clone())
      }
    }
    if(depth>0)for(let k=0;k<(depth===2?3:2);k++){
      const a=rand()*tau
      tip(end,[dx*.68+Math.cos(a)*.49,dy*.56+(rand()-.42)*.88,dz*.59+Math.sin(a)*.52],thick*.59,depth-1)
    }
  }
  for(const [x,z,s] of [[-4.59,-4.78,1],[5.92,-4.75,-1],[5.92,3.95,-1],[-5.2,3.98,1],
    [15.66,-4.56,-1],[8.57,4.04,1],[-15.78,-4.93,1],[-12.63,5.33,1],[-17.18,.45,1],[17.24,1,-1]]){
    const root:Point=[x,-.7,z],base:Point=[x+.43*s,.75,z-.1],mid:Point=[x-.17*s,2.07,z+.23]
    rod(mass,root,base,.353,bark,.28)
    rod(mass,base,mid,.275,bark,.196)
    for(const [start,path] of [[mid,[1.29*s,.73,.37]],[mid,[.18*s,1.54,-.44]],[mid,[-1.25*s,.47,.39]],[base,[.53*s,1.1,-1]]] as [Point,Point][]) {
      tip(start,path,.134,3)
    }
  }
  batch(mass)
  const sheets=new T.InstancedMesh(new T.PlaneGeometry(1,1),material,patches.length)
  patches.forEach((mat,i)=>sheets.setMatrixAt(i,mat))
  parent.add(sheets)
}
