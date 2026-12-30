import north from '../art/north.webp'
import south from '../art/south.webp'
import * as T from 'three'
import { batch, glow, glowMap, group, mesh, seeded, surface, tau, tube, unlit } from './model'

const direction = `
  varying vec3 pos;
  void main() {
    vec4 p = modelMatrix * vec4(position,1.);
    pos = p.xyz;
    gl_Position = projectionMatrix * viewMatrix * p;
  }`
const horizon = `
  varying vec3 pos;
  uniform sampler2D north;
  uniform sampler2D south;
  uniform float shift;
  vec3 skyline(vec3 d) {
    float h = length(d.xz);
    float u = atan(d.x,-d.z) * 0.318309886 + .5;
    float v = .28125 + d.y/max(.001,h) * 1.01859;
    vec3 bg = u >= 0. && u <= 1. ? texture2D(north,vec2(u,clamp(v,0.,1.))).rgb :
      texture2D(south,vec2(fract(u+1.),clamp(v,0.,1.))).rgb;
    bg = mix(bg,vec3(.022,.04,.125),smoothstep(.82,1.19,v));
    return bg * mix(vec3(1.),vec3(.86,.9,1.02),shift);
  }
`
const water = horizon + `
  uniform float clock;
  float hash(vec2 p) {
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p){
    vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
  }
  void main() {
    vec3 d=normalize(pos-cameraPosition);
    float t=clock*.32;
    float depth=length(pos.xz-cameraPosition.xz);
    vec2 uv=vec2(pos.x*.54,pos.z*2.8);
    float a=noise(uv+vec2(t,t*.65));
    float b=noise(uv*2.86-vec2(t*.75,t*1.4)+a);
    float c=noise(uv*6.+vec2(0,t*2.));
    float w=((a-.5)*.122+(b-.5)*.096+(c-.5)*.034)*mix(1.,.08,smoothstep(13.,70.,depth));
    d.y=-d.y*.72+w;
    d.xz+=vec2((b-.5)*.046,(a-.5)*.06);
    vec3 reflection=skyline(d);
    vec3 deep=vec3(.02,.139,.183)+vec3(.025,.105,.12)*a;
    float foam=smoothstep(.79,1.,c*.62+b*.38);
    vec3 col=mix(deep,reflection*vec3(.92,.92,1.),.72);
    col+=foam*vec3(.22,.4,.42);
    col+=max(0.,reflection.r-.7)*vec3(.46,.31,.21);
    col=mix(col,vec3(.13,.32,.41),smoothstep(0.,76.,depth)*.76);
    gl_FragColor=vec4(col,1.);
  }`

export async function skyAssets() {
  const loader = new T.TextureLoader()
  const images = await Promise.all([north,south].map(url => loader.loadAsync(url)))
  for (const tex of images) {
    tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping
    tex.generateMipmaps = false
    tex.minFilter = T.LinearFilter
  }
  return images
}

export function lake(parent: T.Scene, assets: T.Texture[], halo: T.SpriteMaterial) {
  const rand = seeded(734)
  const root = group(parent)
  const uniforms = {north:{ value: assets[0] },south:{ value:assets[1] },clock:{value:0},shift:{value:0}}
  const sky = mesh(root,new T.SphereGeometry(188,40,24),new T.ShaderMaterial({
    vertexShader:direction, uniforms, fragmentShader:horizon+`
      void main() { gl_FragColor=vec4(skyline(normalize(pos-cameraPosition)),1.); }`,
    side:T.BackSide, depthWrite:false,
  }))
  sky.renderOrder = -10
  const pool=mesh(root,new T.PlaneGeometry(284,284),new T.ShaderMaterial({vertexShader:direction,fragmentShader:water,uniforms}),0,-.64,0)
  pool.rotation.x=-Math.PI/2
  const drift = group(root)
  const air = group(root)
  const tiny = glowMap()
  tiny.opacity=.72
  const amber = unlit('#ffcb78'), orange = unlit('#f07539')
  for(let i=0; i<88; i++){
    const angle=rand()*tau
    const d = 18+rand()*54
    const x=d*Math.sin(angle), z=d*Math.cos(angle),y=3+rand()**2*19
    const size = .08+rand()*.15
    if(z<0&&Math.abs(x)<5) continue
    tube(air,x,y,z,size*.66,size*1.93,amber,size,6)
    tube(air,x,y+size*.94,z,size,size*.23,orange,size*.82,6)
    glow(air,x,y,z,size*8,tiny)
  }
  batch(air)
  const petals = new T.MeshLambertMaterial({color:0xffafa5,emissive:0x5e1926,side:T.DoubleSide})
  const lily = surface(6,6,(u,v)=>{
    const w=(u-.5)*Math.sin(Math.PI*v)**.7
    return [w*.17, v*v*.13 + w*w*.11,v*.21]
  })
  const pad = new T.CircleGeometry(1,16,0,tau*.91)
  const foliage = ['#27615a','#24584e','#376d57','#254952']
  for(let i=0;i<82;i++) {
    const x=rand()*44-22,z=(rand()<.62 ? -1 : 1)*(5.3+rand()*9)
    const radius = .12+rand()*.28
    const leaf=mesh(drift,pad,foliage[i%4],x,-.59+rand()*.018,z)
    leaf.rotation.set(-Math.PI/2+(rand()-.5)*.13,0,rand()*tau)
    leaf.scale.setScalar(radius)
    if(i%5===0) {
      const lot=group(drift,x,-.54,z)
      for(let k=0;k<11;k++) {
        const pet=mesh(lot,lily,petals)
        pet.rotation.y=k*tau/11
        pet.rotation.x=-.06-(k%2)*.49
      }
      tube(lot,0,.075,0,.045,.04,amber,.065,8)
      glow(lot,0,.15,0,.72,halo)
    }
  }
  batch(drift)
  return (t: number, camera: T.Camera, shift: boolean) => {
    sky.position.copy(camera.position)
    uniforms.clock.value=t
    uniforms.shift.value=shift ? 1 : 0
    drift.position.y=.014*Math.sin(t*1.9)
    air.position.y=.45*Math.sin(t*.18)
    air.position.x=.85*Math.sin(t*.12)
  }
}

/** Instanced petals turn around their own axes while drifting through the three rooms. */
export function breeze(scene: T.Scene) {
  const r=seeded(966)
  const count=136
  const shape = new T.Shape()
  shape.moveTo(0,-.048)
  shape.bezierCurveTo(-.05,.018,-.019,.046,0,.03)
  shape.bezierCurveTo(.014,.053,.044,.017,0,-.048)
  const geom = new T.ShapeGeometry(shape,3)
  const mat=new T.MeshBasicMaterial({ color:0xff9494,side:T.DoubleSide })
  const petals=new T.InstancedMesh(geom,mat,count)
  petals.frustumCulled=false
  const dummies=Array.from({length:count},()=>({
    x:r()*38-19,z:r()*14-7,y:r()*8, speed:.22+r()*.6,
    pitch:r()*tau,size:.32+r()*.85,
  }))
  const motePos=new Float32Array(360*3)
  for(let i=0;i<360;i++){
    motePos[i*3]=r()*38-19;motePos[i*3+1]=r()*5.2;motePos[i*3+2]=r()*15-7.5
  }
  const motes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(motePos,3)),
    new T.PointsMaterial({color:'#ffcc77',size:.018,transparent:true,opacity:.72,depthWrite:false,blending:T.AdditiveBlending}))
  scene.add(petals,motes)
  const obj = new T.Object3D()
  return (t:number,enabled:boolean) => {
    petals.visible=enabled
    motes.visible=enabled
    if (!enabled) return
    dummies.forEach((d,i)=>{
      const f=t*d.speed
      obj.position.set(d.x+Math.sin(d.pitch+f*.89)*1.3, 7.5-(d.y+f)%8, d.z+.47*Math.cos(d.x+f))
      obj.rotation.set(f*1.6+d.pitch,d.x+f*1.3,d.z+Math.sin(f))
      obj.scale.setScalar(d.size)
      obj.updateMatrix()
      petals.setMatrixAt(i,obj.matrix)
    })
    petals.instanceMatrix.needsUpdate=true
    motes.position.set(.26*Math.sin(t*.4),.16*Math.cos(t*.8),.32*Math.sin(t*.25))
    motes.material.opacity=.54+.18*Math.sin(t*2)
  }
}
