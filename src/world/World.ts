import * as T from 'three'
import { isPerson, type Area, type Person, type Target, keys } from '../game/story'
import { type Position, type Settings } from '../game/library'
import type { Run } from '../game/state'
import { sound } from '../game/sound'
import { skyAssets } from './Lake'
import { cast } from './Characters'
import { buildNight } from './night'
import { evidence } from './Objects'
import { disposeScene } from './model'
import { areaOf, bearing, dist, layout, pathTo, placement, stands, walkTest, type Location } from './layout'

export interface World {
  position(): Position
  travel(area: Area): void
  joystick(x: number, y: number): void
  use(): void
  say(who: Person, line: string): void
  show(target: Target | null): void
  pause(blocked: boolean): void
  sync(run: Run, settings: Settings): void
  destroy(): void
}
export interface WorldEvents {
  interact(id: Target): void
  area(id: Area): void
  notice(text:string): void
  moved(): void
  lost(): void
}

type View = Position & { height:number; fov:number; offsetX:number; offsetY:number }
const clamp=T.MathUtils.clamp
const angle=(n:number)=>Math.atan2(Math.sin(n),Math.cos(n))
const ids=keys(layout)
const moves=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
const targets=(container:HTMLElement)=>new Map(ids.map(id=>[id,container.querySelector<HTMLElement>('[data-pin="'+id+'"]')!]))

export async function createWorld(
  canvas:HTMLCanvasElement,
  labels:HTMLElement,
  initial:Run,
  config:Settings,
  start:Position|undefined,
  signal:AbortSignal,
  events:WorldEvents,
): Promise<World | undefined> {
  const images=await skyAssets()
  if(signal.aborted) {images.forEach(i=>i.dispose());return}
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
  if (!context) {images.forEach(i=>i.dispose());throw Error('WebGL 2 unavailable')}
  const debug=context.getExtension('WEBGL_debug_renderer_info')
  const software=!!debug && /swiftshader|llvmpipe|software|softpipe/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false})
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(50,1,.026,240)
  const night=buildNight(scene,images)
  const props=evidence(scene,night.ao,night.halo)
  const ensemble=cast(scene,night.ao)
  const pins=targets(labels)
  const guest=new Map(ensemble.guests.map(g=>[g.id,g]))
  let run=initial,settings=config,walk=walkTest(initial)
  let pose={...(start&&walk(start.x,start.z)?start:stands.banquet)}
  if(!start&&canvas.clientWidth/canvas.clientHeight<.84)pose.z=3.62
  let area=areaOf(pose.x)
  events.area(area)
  let inspecting:Target|null=null, blocked=false, destroy=false
  let width=1,height=1,ratio=1,autoScale=1
  let held: { id:number; x:number; y:number; moved:boolean }|undefined
  let sx=0,sy=0
  const pressed=new Set<string>()
  let elapsed=0,lastStep=-1,moving=0
  let path:Location[]=[]
  let selected:Target|null=null
  let hover:Target|null=null
  let changed=true,frame=0,prev=0,slowFor=0
  let navigating=false, restoreAt=0, dragging=false
  const animated=()=>settings.motion&&(!software||settings.quality==='high')
  const ground=new T.Plane(new T.Vector3(0,1,0),0)
  const ray=new T.Raycaster()
  const look=new T.Vector3()
  const scratch=new T.Vector3()
  const point=new T.Vector3()
  const forward=new T.Vector3()
  const marker=new T.Mesh(new T.RingGeometry(.148,.164,36),new T.MeshBasicMaterial({
    color:'#ffdc91',transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide,
  }))
  marker.rotation.x=-Math.PI/2
  marker.visible=false
  scene.add(marker)

  function resolution(){
    const dpr=Math.min(1.75,window.devicePixelRatio)
    const pixels=navigating?152000:settings.quality==='low'?670000:settings.quality==='high'?3400000:1750000*autoScale
    const scale=Math.min(settings.quality==='low'?1:dpr,Math.sqrt(pixels/(width*height)))
    renderer.setPixelRatio(scale)
    renderer.setSize(width,height,false)
    changed=true
  }
  function size() {
    width=canvas.clientWidth||1;height=canvas.clientHeight||1;ratio=width/height
    resolution()
  }
  const observer=new ResizeObserver(size)
  observer.observe(canvas)
  size()

  function stop(){
    held=undefined
    pressed.clear()
    sx=0;sy=0
    path=[]
    marker.visible=false
  }
  function sync(s:Run,prefs:Settings){
    const first=s!==run && !!s.rewrite&&!run.rewrite
    if(prefs.quality!==settings.quality)autoScale=1
    const quality=prefs.quality!==settings.quality
    run=s;settings=prefs
    if(quality)resolution()
    walk=walkTest(s)
    ensemble.sync(s)
    props.sync(s)
    if(first){
      const a=s.rewrite!.plan
      travel(a==='boat'?'dock':s.flags.caught?'gallery':'banquet')
    }else if(!walk(pose.x,pose.z)) travel(area)
    changed=true
  }
  function travel(id:Area){
    stop()
    pose={...stands[id]}
    if(ratio<.84)pose.z=3.62
    area=id
    events.area(id)
    events.moved()
    changed=true
  }
  sync(run,config)

  function view():View {
    const small=width<=760 || ratio<1
    const fov=clamp(50+Math.max(0,1.25-ratio)*29,50,74)
    ensemble.player.root.visible=false
    if(inspecting){
      const {at:[x,y,z],view:size,facing=0}=placement(inspecting,run)
      if(isPerson(inspecting)){
        const npc=guest.get(inspecting)!
        const fallen=inspecting==='ali'&&run.rewrite?.danger==='ali'&&!run.flags.remedy
        const dist=(small?1.73:1.63)*npc.scale
        const yaw=facing+(inspecting==='pei'?-.065:.065)
        return {
          x:x+Math.sin(yaw)*dist,z:z+Math.cos(yaw)*dist,
          height:1.61*npc.scale-(fallen?.2:0), yaw, pitch:-.053,
          fov:ratio<.9?49:43, offsetX:0,offsetY:small?.244:.145,
        }
      }
      const flat=['writ','log','jade','ledger','cord','token'].includes(inspecting)
      const d=size*(ratio<.7?1.48:1)
      const pitch=flat?-.93:inspecting==='lamp'?-.17:inspecting==='note'?-.48:-.38
      const yaw=facing+(inspecting==='jug'?-.25:.19)
      const mid=inspecting==='lamp'?.4:inspecting==='mirror'?.24:inspecting==='jug'?.21:flat?.047:.116
      const r=d*Math.cos(pitch)
      return {
        x:x+Math.sin(yaw)*r,z:z+Math.cos(yaw)*r,height:y+mid-Math.sin(pitch)*d,
        pitch,yaw,fov:small?51:43,
        offsetX:small?0:Math.min(.243,255/width),offsetY:small?.254:0,
      }
    }
    const result:View={...pose,height:1.36,fov,offsetX:0,offsetY:0}
    if(settings.third){
      const sin=Math.sin(pose.yaw),cos=Math.cos(pose.yaw)
      const back=2.13+Math.max(0,pose.pitch)*.35
      let distance=.1
      for(let k=.12;k<=back;k+=.08) {
        if(!walk(pose.x+sin*k,pose.z+cos*k))break
        distance=k
      }
      if(distance>.64){
        const p=ensemble.player
        p.root.position.set(pose.x,0,pose.z)
        p.root.rotation.y=pose.yaw+Math.PI
        p.root.visible=true
        result.x+=sin*distance
        result.z+=cos*distance
        result.height=2.31+.12*distance
        result.pitch=clamp(pose.pitch-.27,-1.27,.07)
        result.fov=fov+5
      }
    }else if(animated())result.height+=Math.sin(elapsed*1.32)*.004+Math.sin(elapsed*14)*moving*.013
    return result
  }
  const active=view()
  let cut=false
  function cameraFrame(dt:number){
    const to=view()
    const blend=animated()&&!cut?1-Math.exp(-dt*(inspecting?10:15)):1
    cut=false
    for(const prop of ['x','z','height','pitch','fov','offsetX','offsetY'] as const)active[prop]+=(to[prop]-active[prop])*blend
    active.yaw+=angle(to.yaw-active.yaw)*blend
    camera.position.set(active.x,active.height,active.z)
    camera.rotation.set(active.pitch,active.yaw,0,'YXZ')
    camera.fov=active.fov
    camera.setViewOffset(width,height,width*active.offsetX,height*active.offsetY,width,height)
    camera.updateMatrixWorld()
    camera.getWorldDirection(forward)
  }
  function project(id:Target) {
    const {at:[x,y,z],lift}=placement(id,run)
    const lowered=id==='ali'&&run.rewrite?.danger==='ali'&&!run.flags.remedy
    point.set(x,y+lift-(lowered?.25:0),z)
    const delta=scratch.copy(point).sub(camera.position)
    const d=delta.length()
    if(d>7.4||delta.dot(forward)<.15)return
    // Keep people and clues on the far side of the solid silk screen out of the HUD.
    const through=(-2.53-camera.position.z)/(z-camera.position.z)
    if(through>0 && through<1 && Math.abs(camera.position.x+delta.x*through-12.45)<1.63 && x>8)return
    point.project(camera)
    const px=(point.x+1)*width*.5,py=(1-point.y)*height*.5
    if(px<17||px>width-17||py<30||py>height-32)return
    return {id,px,py,d,person:isPerson(id)}
  }

  function labelsFrame(){
    if(inspecting||blocked){labels.hidden=true;return}
    labels.hidden=false
    let best=Math.min(width,height)*.245
    selected=null
    const projected = ids.map(project).filter((v):v is NonNullable<typeof v>=>!!v)
    for(const v of projected){
      const score=Math.hypot(v.px-width/2,v.py-height*(v.person?.33:.49))
      if(score<best&&v.d<5.7){
        selected=v.id;best=score
      }
    }
    const primary=hover??selected
    for(const id of ids){
      const pin=pins.get(id)!
      const activePin=id===primary
      const v=projected.find(a=>a.id===id)
      if(!v||!settings.markers&&!activePin) {pin.hidden=true;continue}
      pin.hidden=false
      pin.dataset.focus=String(activePin)
      pin.dataset.side=v.px>width-100?'left':v.px<100?'right':'center'
      let x=v.px, y=v.py
      if(v.person){x=clamp(x,54,width-54);y=Math.max(y,51)}
      else if(settings.markers){
        const near=projected.find(k=>k.id!==id&&!k.person&&Math.abs(k.px-x)<34&&Math.abs(k.py-y)<34&&k.px>x)
        if(near)y+=32
      }
      pin.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)'
    }
  }
  function move(dt:number) {
    if(inspecting||blocked)return
    const turn=(Number(pressed.has('ArrowLeft'))-Number(pressed.has('ArrowRight')))*dt
    const tilt=(Number(pressed.has('ArrowUp'))-Number(pressed.has('ArrowDown')))*dt
    pose.yaw=angle(pose.yaw+turn*1.73)
    pose.pitch=clamp(pose.pitch+tilt*1.4,-1.24,.99)
    const right=Number(pressed.has('KeyD'))-Number(pressed.has('KeyA'))+sx
    const step=Number(pressed.has('KeyW'))-Number(pressed.has('KeyS'))+sy
    let dx=0,dz=0
    if(right||step) {
      path=[]
      const factor=dt*2.55/Math.max(1,Math.hypot(right,step))
      dx=(right*Math.cos(pose.yaw)-step*Math.sin(pose.yaw))*factor
      dz=(-right*Math.sin(pose.yaw)-step*Math.cos(pose.yaw))*factor
    }else if(path.length) {
      const dest=path[0],a=bearing(pose,dest)
      const amount=Math.min(dist(pose,dest),dt*3.05)
      dx=-Math.sin(a)*amount
      dz=-Math.cos(a)*amount
      if(dist(pose,dest)<=amount+.016)path.shift()
      if(!held)pose.yaw+=angle(a-pose.yaw)*Math.min(1,dt*4.3)
    }
    marker.visible=!!path.length
    const travelling=!!(dx||dz)
    moving+=((travelling?1:0)-moving)*Math.min(1,dt*10)
    if(travelling||turn||tilt)changed=true
    if(!travelling)return
    if(walk(pose.x+dx,pose.z+dz)){pose.x+=dx;pose.z+=dz}
    else if(dx&&walk(pose.x+dx,pose.z))pose.x+=dx
    else if(dz&&walk(pose.x,pose.z+dz))pose.z+=dz
    else {path=[];return}
    if(elapsed-lastStep>.42){sound('step');lastStep=elapsed}
    if(area!==areaOf(pose.x)){area=areaOf(pose.x);events.area(area)}
    events.moved()
  }
  function selectAt(e:PointerEvent){
    const {left,top}=canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2((e.clientX-left)*2/width-1,1-(e.clientY-top)*2/height),camera)
    let target:Target|undefined
    let closest=8
    for(const id of ids){
      const q=placement(id,run)
      const [x,y,z]=q.at
      if(Math.hypot(x-camera.position.x,z-camera.position.z)>7.8) continue
      if(!project(id) && id==='note'&&camera.position.z>-2.53)continue
      const person=isPerson(id)
      const model=person?guest.get(id)!.body:id==='cup'&&run.flags.swap?props.swap:props.groups[id]
      if(model.visible){
        const hit=ray.intersectObject(model,true).find(i=>!(i.object instanceof T.Sprite))
        if(hit&&hit.distance<closest) {closest=hit.distance;target=id}
      }
      if(!person&&ray.ray.distanceToPoint(look.set(x,y+q.lift*.36,z))<q.radius*.96){
        const d=look.distanceTo(camera.position)
        if(d<closest){closest=d;target=id}
      }
    }
    if(target){events.interact(target);return}
    if(ray.ray.intersectPlane(ground,point)){
      const end={x:point.x,z:point.z}
      if(Math.abs(end.x)<17 && Math.abs(end.z)<5.5) {
        path=pathTo(pose,end,walk)
        if(path.length){
          marker.position.set(end.x,.025,end.z)
          marker.visible=true
        }else if(!walk(end.x,end.z))events.notice('这里无法落脚，请点空地行走')
      }
    }
  }

  const ev={signal}
  canvas.addEventListener('pointerdown',e=>{
    if(blocked||inspecting||e.button!==0||held)return
    canvas.setPointerCapture(e.pointerId)
    held={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
  },ev)
  canvas.addEventListener('pointermove',e=>{
    if(!held||held.id!==e.pointerId||blocked||inspecting)return
    const dx=e.clientX-held.x,dy=e.clientY-held.y
    if(!held.moved&&Math.hypot(dx,dy)<5)return
    path=[]
    dragging=true
    held.moved=true;held.x=e.clientX;held.y=e.clientY
    const speed=e.pointerType==='touch'?.0057:.0043
    pose.yaw=angle(pose.yaw-dx*speed)
    pose.pitch=clamp(pose.pitch-dy*speed,-1.26,.98)
    changed=true
    events.moved()
  },ev)
  canvas.addEventListener('pointerup',e=>{
    if(held?.id===e.pointerId&&!held.moved&&!inspecting&&!blocked)selectAt(e)
    held=undefined
  },ev)
  canvas.addEventListener('pointercancel',()=>{held=undefined},ev)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();events.lost()},ev)
  for(const [id,pin] of pins){
    pin.addEventListener('pointerenter',()=>{hover=id;labelsFrame()},ev)
    pin.addEventListener('pointerleave',()=>{hover=null;labelsFrame()},ev)
    pin.addEventListener('focus',()=>{hover=id;labelsFrame()},ev)
    pin.addEventListener('blur',()=>{hover=null;labelsFrame()},ev)
  }
  window.addEventListener('keydown',e=>{
    if(blocked||inspecting||!moves.includes(e.code)||e.altKey||e.ctrlKey||e.metaKey)return
    e.preventDefault()
    pressed.add(e.code);changed=true
  },ev)
  window.addEventListener('keyup',e=>{pressed.delete(e.code)},ev)
  window.addEventListener('blur',stop,ev)
  const loop=(time:number)=>{
    if(destroy)return
    frame=requestAnimationFrame(loop)
    if(document.hidden)return
    const ms=time-prev
    const walking=!!(pressed.size||sx||sy||path.length||dragging)
    dragging=false
    if(navigating&&!walking&&time>=restoreAt) {navigating=false;resolution()}
    if(!changed && (blocked||!animated()&&!walking)){prev=time;return}
    if(!changed && ms<1000/(settings.quality==='low'?31:61))return
    if(software&&walking&&!inspecting&&!blocked){
      restoreAt=time+240
      if(!navigating){navigating=true;resolution()}
    }
    const dt=Math.min(software?.125:.085,ms/1000)
    if(!software && settings.quality==='auto' && prev>0 && ms>46 && ms<1100 && !blocked && settings.motion){
      slowFor+=ms
      if(slowFor>1650&&autoScale>.32){
        autoScale=Math.max(.32,autoScale*.55);slowFor=0;resolution()
      }
    }else slowFor=Math.max(0,slowFor-35)
    prev=time
    elapsed+=dt
    changed=false
    move(dt)
    cameraFrame(dt)
    const t=animated()?elapsed:0
    night.frame(t,camera,!!run.rewrite,animated())
    props.animate(t)
    ensemble.animate(t,camera,inspecting&&isPerson(inspecting)?inspecting:undefined,moving,animated())
    if(marker.visible)marker.scale.setScalar(1+.14*Math.sin(elapsed*7))
    labelsFrame()
    renderer.render(scene,camera)

  }
  loop(performance.now())
  return {
    position:()=>({...pose}),travel,sync,
    pause(value) {
      if(blocked===value)return
      blocked=value
      if(blocked)stop()
      else changed=true
    },
    show(id) {
      if(inspecting===id)return
      stop();hover=null
      inspecting=id
      const next=view()
      // Cut across rooms rather than flying through a screen or a column.
      cut=dist(active,next)>5.6
      changed=true
    },
    joystick(x,y) {sx=x;sy=y;changed=true},
    use(){if(selected&&!blocked&&!inspecting)events.interact(selected);else if(!selected)events.notice('将视野对准人物或证物，也可以直接点击')},
    say(id,line){ensemble.speak(id,elapsed,line.length);changed=changed||animated()},
    destroy() {
      destroy=true
      cancelAnimationFrame(frame)
      observer.disconnect()
      disposeScene(scene)
      renderer.dispose()
    },
  }
}
