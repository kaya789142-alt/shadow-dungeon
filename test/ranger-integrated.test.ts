import assert from 'node:assert/strict'
import {test} from 'node:test'
import {isIntegratedRangerFrame,rangerPortrait} from '../src/ultra-visuals.js'

test('native ranger atlases use only one body image',()=>{
 for(const texture of ['ranger-gait','ranger-actions'])assert.equal(isIntegratedRangerFrame(texture),true)
 for(const texture of ['knight-motion','stage-mage','sample-equipment','ranger-woodland-0'])assert.equal(isIntegratedRangerFrame(texture),false)
})
test('ranger portrait is a single complete set only if visible kit agrees',()=>{
 const worn=Object.fromEntries([0,2,3,4,5,6].map(slot=>[slot,{grade:0}]))
 assert.equal(rangerPortrait(worn as never),0)
 for(const gear of Object.values(worn))gear.grade=2
 assert.equal(rangerPortrait(worn as never),1)
 worn[8]={grade:3};assert.equal(rangerPortrait(worn as never),1)
 worn[2]={grade:0};assert.equal(rangerPortrait(worn as never),null)
 delete worn[2];assert.equal(rangerPortrait(worn as never),null)
})
