import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point = [number, number, number]
export type Paint = string | number | T.Material
export const tau = Math.PI * 2
export function seeded(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function texture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d')!)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}
export function unlit(color: string | number, map?: T.Texture) {
  return new T.MeshBasicMaterial({ color, map: map ?? null, side: T.DoubleSide })
}
export function satin(color: string | number, specular: string | number, shininess = 25, map?: T.Texture) {
  return new T.MeshPhongMaterial({ color, specular, shininess, side: T.DoubleSide, map: map ?? null })
}
export const gold = () => satin('#dba959','#ffd686',32)
export const bronze = () => satin('#a87135','#f9c577',26)

export function mesh<G extends T.BufferGeometry>(parent: T.Object3D, geometry: G, paint: Paint, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geometry, paint instanceof T.Material ? paint : new T.MeshLambertMaterial({ color: paint, side: T.DoubleSide }))
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
export function box(p: T.Object3D, x: number,y: number,z: number, w: number,h: number,d: number, paint: Paint) {
  return mesh(p,new T.BoxGeometry(w,h,d),paint,x,y,z)
}
export function ball(p: T.Object3D, x: number,y: number,z: number, w: number,h: number,d: number, paint: Paint, seg = 12) {
  const o = mesh(p,new T.SphereGeometry(1,seg,Math.max(4,Math.floor(seg*.66))),paint,x,y,z)
  o.scale.set(w,h,d)
  return o
}
export function tube(p: T.Object3D, x: number,y: number,z: number, r: number, h: number, paint: Paint, top = r, seg = 16) {
  return mesh(p,new T.CylinderGeometry(top,r,h,seg),paint,x,y,z)
}
export function rim(p: T.Object3D, x: number,y: number,z: number,r: number, width: number,paint: Paint, seg = 32) {
  const o = mesh(p,new T.TorusGeometry(r,width,6,seg),paint,x,y,z)
  o.rotation.x = Math.PI / 2
  return o
}
export function rod(p: T.Object3D,a: Point,b: Point, r: number, paint: Paint, end = r, seg = 8) {
  const v = new T.Vector3(...a), dir = new T.Vector3(...b).sub(v)
  const at = v.addScaledVector(dir,.5)
  const o = tube(p,at.x,at.y,at.z,r,dir.length(),paint,end,seg)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
  return o
}
export function curve(p: T.Object3D, path: Point[], r: number, paint: Paint, seg = 6, steps = 14) {
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(v => new T.Vector3(...v))),steps,r,seg),paint)
}
export function lathe(p: T.Object3D, profile: [number,number][], paint: Paint, count = 32) {
  return mesh(p,new T.LatheGeometry(profile.map(a => new T.Vector2(...a)),count),paint)
}
export function plane(p: T.Object3D, x: number, y: number, z: number, w: number, h: number, paint: Paint) {
  return mesh(p,new T.PlaneGeometry(w,h),paint,x,y,z)
}

/** A continuous surface with separate UVs at the seam. u runs left to right, v bottom to top. */
export function surface(nx: number, ny: number, point: (u: number, v: number) => Point, wrap = false) {
  const positions: number[] = [], uv: number[] = [], index: number[] = []
  for (let j=0;j<=ny;j++) for (let i=0;i<=nx;i++) {
    const u=i/nx, v=j/ny, a=j*(nx+1)+i
    positions.push(...point(u,v)); uv.push(u,v)
    if(i<nx && j<ny) index.push(a,a+1,a+nx+1,a+nx+1,a+1,a+nx+2)
  }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(index)
  geom.computeVertexNormals()
  if (wrap) {
    const n=geom.getAttribute('normal')
    for(let j=0;j<=ny;j++) {
      const i=j*(nx+1)
      const normal=new T.Vector3().fromBufferAttribute(n,i).add(new T.Vector3().fromBufferAttribute(n,i+nx)).normalize()
      for(const k of [i,i+nx]) n.setXYZ(k,normal.x,normal.y,normal.z)
    }
  }
  return geom
}

/** Sweep a soft-edged lock of hair, ribbon, sash or lapel along two silhouette curves. */
export function strip(p: T.Object3D, left: Point[], right: Point[], paint: Paint, lift=0, steps=14) {
  const a = new T.CatmullRomCurve3(left.map(x=>new T.Vector3(...x)))
  const b = new T.CatmullRomCurve3(right.map(x=>new T.Vector3(...x)))
  const geom = surface(lift ? 5 : 1,steps,(u,v) => {
    const v3 = a.getPoint(v).lerp(b.getPoint(v),u)
    v3.z += lift * Math.sin(u * Math.PI) * Math.sin(v * Math.PI)
    return [v3.x,v3.y,v3.z]
  })
  return mesh(p,geom,paint)
}

export function shadowMap() {
  const map=texture(128,128,g => {
    const r=g.createRadialGradient(64,64,1,64,64,64)
    r.addColorStop(0,'#fff'); r.addColorStop(.5,'#ffffff9a'); r.addColorStop(1,'#ffffff00')
    g.fillStyle=r;g.fillRect(0,0,128,128)
  })
  return new T.MeshBasicMaterial({map, color:0x0a0812,transparent:true,depthWrite:false,opacity:.76})
}
export function shadow(p: T.Object3D,x: number,y: number,z: number,w: number,d: number,m: T.Material) {
  const o=plane(p,x,y+(y===0?.009:.003),z,w,d,m)
  o.rotation.x=-Math.PI/2
  return o
}

export function glowMap() {
  const map=texture(128,128,g=>{
    const r=g.createRadialGradient(64,64,0,64,64,64)
    r.addColorStop(0,'#fff4dc')
    r.addColorStop(.12,'#ffdb8f9e')
    r.addColorStop(.3,'#ff98573f')
    r.addColorStop(.66,'#ff753619')
    r.addColorStop(1,'#ff723500')
    g.fillStyle=r;g.fillRect(0,0,128,128)
  })
  return new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
}
export function glow(p: T.Object3D,x: number,y: number,z: number,size: number,m: T.SpriteMaterial) {
  const s=new T.Sprite(m)
  s.position.set(x,y,z)
  s.scale.set(size,size,1)
  p.add(s)
  return s
}

/**
 * Bake many ornamental pieces into a few draw calls per moving part. Plain
 * materials share vertex colours, while fabrics and transparent glows stay separate.
 * Only pass a static subtree whose individual meshes need no further animation.
 */
export function batch(root: T.Group) {
  root.updateWorldMatrix(true,true)
  const inverse = root.matrixWorld.clone().invert()
  const buckets = new Map<string, { material: T.Material; geometries: T.BufferGeometry[] }>()
  const old: T.Mesh[] = []
  root.traverse(obj => {
    if (!(obj instanceof T.Mesh) || obj instanceof T.InstancedMesh || Array.isArray(obj.material)) return
    const mat = obj.material
    if (mat.transparent || mat.vertexColors || !obj.geometry.index) return
    const geometry = obj.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,obj.matrixWorld))
    const tint = !mat.map && (mat.isMeshLambertMaterial || mat.isMeshBasicMaterial)
    const key = tint ? mat.type : mat.uuid
    if (!buckets.has(key)) {
      const material = tint ? mat.clone() : mat
      if (tint) {material.vertexColors=true;material.color.set(0xffffff)}
      buckets.set(key,{material,geometries:[]})
    }
    if (tint) {
      const colors = new Float32Array(geometry.getAttribute('position').count*3)
      for (let i=0;i<colors.length;i+=3) mat.color.toArray(colors,i)
      geometry.setAttribute('color',new T.BufferAttribute(colors,3))
    }
    buckets.get(key)!.geometries.push(geometry)
    old.push(obj)
  })
  for (const obj of old) obj.removeFromParent()
  for (const {material,geometries} of buckets.values()) {
    const geometry = geometries.length===1 ? geometries[0] : mergeGeometries(geometries)
    if (geometry) mesh(root,geometry,material)
  }
}
export function disposeScene(root: T.Object3D) {
  const materials = new Set<T.Material>(), textures = new Set<T.Texture>()
  root.traverse(item => {
    if (item instanceof T.Mesh || item instanceof T.Sprite || item instanceof T.Points) {
      item.geometry.dispose()
      if (item instanceof T.InstancedMesh) item.dispose()
      const list = Array.isArray(item.material) ? item.material : [item.material]
      for (const m of list) materials.add(m)
    }
  })
  for(const m of materials) {
    for(const value of Object.values(m)) if(value instanceof T.Texture) textures.add(value)
    if(m instanceof T.ShaderMaterial) for(const uniform of Object.values(m.uniforms)) {
      if(uniform.value instanceof T.Texture) textures.add(uniform.value)
    }
    m.dispose()
  }
  for(const tex of textures) tex.dispose()
  root.clear()
}
