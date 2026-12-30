import { type Area, type Target, type Person, keys, people } from '../game/story'
import type { Run } from '../game/state'
import type { Position } from '../game/library'
import type { Point } from './model'

export const tableY=.85
export const stands: Record<Area, Position> = {
  banquet: {x:0,z:2.74,yaw:0,pitch:-.095},
  gallery: {x:12.4,z:3.18,yaw:0,pitch:-.11},
  dock: {x:-12.35,z:3.35,yaw:0,pitch:-.102},
}
export const areaOf = (x:number): Area => x>6.55?'gallery':x < -6.55?'dock':'banquet'
type Placement = { at: Point; facing?: number; lift: number; radius: number; view: number }
export const layout: Record<Target, Placement> = {
  ali: { at:[-1.1,0,-1.62],facing:.22,lift:2.1,radius:.39,view:1.58 },
  pei: { at:[1.21,0,-1.76],facing:-.25,lift:2.2,radius:.4,view:1.75 },
  wan: { at:[11.36,0,-1.55],facing:.24,lift:2.14,radius:.38,view:1.62 },
  chun: { at:[13.65,0,-.72],facing:-.44,lift:1.98,radius:.37,view:1.49 },
  lu: { at:[-12.65,0,-1.52],facing:.22,lift:2.15,radius:.39,view:1.74 },
  cup: { at:[0,tableY,-.2],lift:.3,radius:.16,view:.7 },
  jug: { at:[-.66,tableY,-.47],lift:.49,radius:.23,view:1.02 },
  writ: { at:[.82,tableY,-.33],lift:.16,radius:.24,view:.84 },
  jade: { at:[-.93,tableY,-.035],lift:.09,radius:.17,view:.65 },
  lamp: { at:[9.63,.98,-.1],lift:.91,radius:.31,view:1.55 },
  mirror: { at:[12.48,.79,-1.4],lift:.42,radius:.25,view:.92 },
  note: { at:[12.42,.91,-2.69],facing:Math.PI,lift:.33,radius:.23,view:.82 },
  herbs: { at:[14.48,.72,.21],lift:.29,radius:.18,view:.86 },
  ledger: { at:[-11.26,.79,-.7],lift:.22,radius:.25,view:1.02 },
  log: { at:[-14.26,.87,.05],lift:.22,radius:.25,view:.91 },
  cord: { at:[-10.03,.56,1.82],lift:.15,radius:.18,view:.72 },
  token: { at:[-13.04,.88,-3.42],lift:.26,radius:.17,view:.73 },
}

export function placement(id: Target, run: Run): Placement {
  const o=layout[id]
  if (id==='lamp' && run.flags.light) return {...o,at:[10.21,.98,-2.24]}
  if (id==='ali' && run.rewrite?.plan==='boat') return {...o,at:[-11.52,0,-2.57],facing:-.24}
  if (id==='pei' && run.flags.caught) return {...o,at:[10.37,0,.18],facing:.5}
  if (id==='ali' && run.rewrite && !run.rewrite.danger) return {...o,at:[-2.1,0,-.55],facing:.65}
  if (id==='pei' && run.flags.guard) return {...o,at:[2.25,0,-1.25],facing:-.75}
  return o
}

type Rect = [number,number,number,number]
const floors: Rect[] = [
  [0,.48,4.36,4.48],[12.35,.22,3.95,4.23],[-12.35,.22,3.95,4.23],[0,.87,13,1.44],
]
const solid: Rect[]=[
  [0,-.48,1.81,.66], [0,4.41,2.1,.3],
  [12.45,-2.53,1.68,.12],[12.47,-1.46,.69,.43],[14.48,.18,.63,.46],
  [-11.26,-.71,.85,.48],[-14.26,.01,.68,.46],[-10.05,1.82,.32,.32],[-13.04,-3.42,.21,.21],
]
export const pillars: [number,number][] = []
for(const s of [-1,1]){
  for(const z of [-2.88,3.28]) pillars.push([s*3.47,z])
  for(const z of [-.79,2.55]) for(const x of [5.05,7.78]) pillars.push([s*x,z])
}
for(const x of [9.12,15.57]) for(const z of [-3.29,3.71]) pillars.push([x,z])
export const deck = {
  banquet:[0,.5,9.4,9.7], gallery:[12.35,.22,8.62,9.15], dock:[-12.35,.22,8.62,9.15],
} satisfies Record<Area,Rect>
function contains(x:number,z:number, [cx,cz,w,d]:Rect, margin = 0) {
  return Math.abs(x-cx)<=w+margin && Math.abs(z-cz)<=d+margin
}
export type Location = { x: number; z: number }
export function walkTest(run: Run) {
  const circles: [number,number,number][] = pillars.map(([x,z])=>[x,z,.43])
  for (const id of [...keys(people),'lamp'] as const) {
    const {at:[x,,z],radius}=placement(id,run)
    circles.push([x,z,radius+.19])
  }
  return (x:number,z:number) => floors.some(f=>contains(x,z,f))
    && !solid.some(f=>contains(x,z,f,.19))
    && !circles.some(([a,b,r])=>(a-x)**2+(b-z)**2<r*r)
}

export const dist = (a: Location,b: Location) => Math.hypot(a.x-b.x,a.z-b.z)
export const bearing = (a: Location,b: Location) => Math.atan2(a.x-b.x, a.z-b.z)
export const faceAngle = (id: Person) => layout[id].facing ?? 0

/** Small visibility-checked grid search lets a tap route around tables, screens and guests. */
export function pathTo(start: Location, end: Location, walk: ReturnType<typeof walkTest>): Location[] {
  if(!walk(end.x,end.z)) return []
  function line(a:Location,b:Location) {
    const steps=Math.ceil(dist(a,b)*10)
    for(let i=1;i<steps;i++) if(!walk(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps)) return false
    return true
  }
  if(line(start,end)) return [end]
  type Step = Location & { len: number; score: number; prev?: Step }
  const step=.31, open:Step[]=[{...start,len:0,score:0}], seen=new Set<number>()
  const key=(x:number,z:number)=>Math.round((x-start.x)/step)*128+Math.round((z-start.z)/step)
  seen.add(key(start.x,start.z))
  while(open.length){
    let k=0
    for(let i=1;i<open.length;i++) if(open[i].score<open[k].score)k=i
    const a=open.splice(k,1)[0]
    if(dist(a,end)<.42&&line(a,end)){
      const result:Location[]=[end]
      let mid=a
      while(mid.prev){
        if(!line(mid.prev,result[0])) result.unshift({x:mid.x,z:mid.z})
        mid=mid.prev
      }
      return result
    }
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const x=a.x+i*step,z=a.z+j*step
      if(seen.has(key(x,z))||!walk(x,z)||!line(a,{x,z}))continue
      const len=a.len+Math.hypot(i,j)*step
      open.push({x,z,len,score:len+dist({x,z},end),prev:a})
      seen.add(key(x,z))
    }
  }
  return []
}
