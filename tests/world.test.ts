import test from 'node:test'
import assert from 'node:assert/strict'
import { keys,people } from '../src/game/story'
import { discover, newRun, prepare, type Run } from '../src/game/state'
import { rewrite } from '../src/game/rewrite'
import { areaOf, dist, pathTo, placement, stands, walkTest, type Location } from '../src/world/layout'

const start = newRun('heart','book')
function assertClear(s:Run,a:Location,b:Location) {
  const walk = walkTest(s)
  assert.ok(walk(a.x,a.z)&&walk(b.x,b.z),'the origin and destination must be on the deck')
  const route=pathTo(a,b,walk)
  assert.ok(route.length>0,'route exists')
  let prev=a
  for(const point of route) {
    const n=Math.ceil(dist(prev,point)*20)
    for(let i=0;i<=n;i++) {
      assert.ok(walk(prev.x+(point.x-prev.x)*i/n,prev.z+(point.z-prev.z)*i/n),'route must not cross an obstacle')
    }
    prev=point
  }
  assert.deepEqual({x:prev.x,z:prev.z},{x:b.x,z:b.z})
}

test('all three exploration areas stay walkable after each change',()=>{
  const guard=prepare(discover(start,'writ'),'delivered')
  const light=prepare(discover(start,'lamp'),'light')
  const boat=discover(newRun('ink','travel'),'token')
  for(const s of [start,rewrite(guard,'guard'),rewrite(light,'light'),rewrite(boat,'boat')]) {
    for(const from of keys(stands)) for(const to of keys(stands)) {
      if(from!==to)assertClear(s,stands[from],stands[to])
    }
    for(const person of keys(people)){
      const {at:[x,,z]}=placement(person,s)
      assert.equal(walkTest(s)(x,z),false)
    }
  }
})
test('the silk screen can be circled but not crossed and the lake is out of bounds',()=>{
  const walk=walkTest(start)
  assert.equal(walk(12.4,-2.53),false)
  assert.equal(walk(0,-.46),false)
  assert.equal(walk(0,-8),false)
  assert.equal(walk(5,-1.8),false)
  assertClear(start,stands.gallery,{x:12.42,z:-3.68})
  assertClear(start,stands.banquet,{x:0,z:-2.7})
  assert.equal(areaOf(13),'gallery')
  assert.equal(areaOf(-10),'dock')
  assert.equal(areaOf(4),'banquet')
  assert.deepEqual(pathTo(stands.banquet,{x:0,z:50},walk),[])
})
