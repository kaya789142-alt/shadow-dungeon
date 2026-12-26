import assert from 'node:assert/strict'
import {test} from 'node:test'
import {rangerBowMount,rangerRelease,rangerReleaseFrame} from '../src/ranger-sockets.ts'
import {rangerGearNames,rangerSets,rangerTexture,showcaseGearSlots} from '../src/showcase.ts'

test('every showcase equipment slot maps to unique, separately addressable textures for both sets',()=>{
 assert.equal(showcaseGearSlots.length,6)
 assert.equal(rangerGearNames.length,showcaseGearSlots.length)
 for(const [i,set] of rangerSets.entries()){
  const textures=showcaseGearSlots.map(slot=>rangerTexture(slot,i*2))
  assert.equal(new Set(textures).size,6)
  for(let index=0;index<textures.length;index++)assert.equal(textures[index],`ranger-${set}-${index}`)
 }
 assert.equal(rangerTexture(1,2),undefined)
 assert.equal(rangerTexture(9,0),undefined)
 assert.equal(rangerTexture(0,1),'ranger-woodland-0')
 assert.equal(rangerTexture(0,2),'ranger-moonsteel-0')
})

test('bow anchor stays finite and inside the sprite for eight directions and gait phases',()=>{
 for(let direction=0;direction<8;direction++)for(const frame of [0,1]){
  const mount=rangerBowMount('ranger-gait',frame,direction)
  assert.equal(mount.length,3)
  assert.ok(mount.every(Number.isFinite),`invalid mount direction=${direction}, frame=${frame}`)
  assert.ok(mount[0]>0&&mount[0]<1&&mount[1]>0&&mount[1]<1)
 }
})

test('all sixteen action bow anchors are bounded and west-facing mirroring is symmetric',()=>{
 for(let frame=0;frame<16;frame++){
  const east=rangerBowMount('ranger-actions',frame,0)
  const west=rangerBowMount('ranger-actions',frame,4)
  assert.ok(east.every(Number.isFinite))
  assert.ok(east[0]>0&&east[0]<1&&east[1]>0&&east[1]<1)
  assert.deepEqual(west,[1-east[0],east[1],-east[2]])
 }
 assert.equal(rangerRelease,.14)
 assert.equal(rangerReleaseFrame,3)
})


test('invalid transitional sprite frame and direction never crash the doll renderer',()=>{
 for(const [frame,direction] of [[-1,0],[Number.NaN,0],[0,-1],[0,8],[0,Number.NaN]]){
  const mount=rangerBowMount('ranger-gait',frame,direction)
  assert.ok(mount.every(Number.isFinite))
  assert.ok(mount[0]>0&&mount[0]<1&&mount[1]>0&&mount[1]<1)
 }
})
