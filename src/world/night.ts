import * as T from 'three'
import { salon, floweringPlums } from './Buildings'
import { breeze, lake } from './Lake'
import { glowMap, shadowMap } from './model'

export function buildNight(scene: T.Scene, sky: T.Texture[]) {
  scene.background=new T.Color('#103044')
  const moon = new T.DirectionalLight('#9fcffe',1.93)
  moon.position.set(2.8,5.2,-5.6)
  const lanterns = new T.DirectionalLight('#ffe1bf',2.35)
  lanterns.position.set(-3,4,4.7)
  const ambient = new T.HemisphereLight('#e2e3f8','#8390c3',1.02)
  const fill = new T.DirectionalLight('#ffc585',.48)
  fill.position.set(4.5,1.5,3.4)
  scene.add(ambient,moon,lanterns,fill)
  for(const x of [-1.44,1.44]) {
    const lamp=new T.PointLight('#ff9843',.78,3.1,1.6)
    lamp.position.set(x,1.53,-.26)
    scene.add(lamp)
  }
  const ao=shadowMap(),halo=glowMap()
  const ripple=lake(scene,sky,halo)
  const blow=breeze(scene)
  salon(scene,halo,ao)
  floweringPlums(scene)
  return { ao,halo, frame(t:number,camera:T.Camera,after:boolean,motion:boolean) {
    ripple(t,camera,after)
    blow(t,motion)
    lanterns.intensity=(after?1.24:1.48)+Math.sin(t*3)*.04
  } }
}
