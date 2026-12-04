import assert from 'node:assert/strict'
import {test} from 'node:test'
import {advanceGait, footContact, heroRig, strideFrame, swingMountProgress, type HeroPose} from '../src/hero-motion.ts'

test('five rigs articulate both feet and keep unmoving outer edges stable',()=>{
 for(let job=0;job<5;job++)for(let direction=0;direction<8;direction++){
  const phase=heroRig(job,'run',direction,.06,.3)
  const near=phase(.31,.88),far=phase(.69,.88)
  assert.ok(near[1]<far[1])
  assert.deepEqual(phase(0,0),[0,0])
  assert.notDeepEqual(heroRig(job,'walk',direction,.06,.3)(.31,.88),near)
 }
})

test('action poses drive local joints and finish in their authored rest state',()=>{
 const poses:HeroPose[]=['attack','combo','heavy','cast','block','evade','hurt','dead','revive','pickup','drink']
 for(const pose of poses){
  const settled=heroRig(2,pose,1,.6,.6)
  const motion=heroRig(2,pose,1,.21,.6)
  for(const joint of [[.29,.55],[.5,.2],[.71,.53]] as const)assert.deepEqual(settled(...joint),[...joint])
  assert.notDeepEqual(motion(.29,.55),settled(.29,.55),pose)
 }
})

test('steps are distance-driven and equipment reaches its attack target at contact',()=>{
 for(let job=0;job<5;job++){
  const walk=advanceGait(0,32,job,false)
  const run=advanceGait(0,32,job,true)
  assert.ok(walk>run)
  assert.equal(advanceGait(run,0,job,true),run)
  assert.equal(footContact(0,walk),strideFrame(walk)===1)
 }
 assert.equal(swingMountProgress('attack',.14),1)
 assert.equal(swingMountProgress('heavy',.10),1)
 assert.equal(swingMountProgress('heavy',0),0)
 assert.equal(swingMountProgress('heavy',.40),0)
})
