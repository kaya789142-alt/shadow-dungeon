import assert from 'node:assert/strict'
import test from 'node:test'
import { terrainWeights,riverCenter,riverCrossing,remasterProps } from '../src/remaster-terrain.ts'
import { regionWidth,regionHeight,roadY } from '../src/overworld.ts'

test('shared village and forest edge uses identical material weights',()=>{
 for(let y=0;y<=regionHeight;y++){
  const village=terrainWeights(regionWidth,y,0), forest=terrainWeights(0,y,1)
  village.forEach((value,i)=>assert.ok(Math.abs(value-forest[i])<1e-10,`edge at y=${y}, layer=${i}`))
 }
})
test('road remains visually connected and masks remain valid',()=>{
 assert.ok(terrainWeights(regionWidth-3,roadY,0)[0]>.95)
 assert.ok(terrainWeights(3,roadY,1)[0]>.95)
 for(const z of [0,1])for(let y=0;y<=regionHeight;y+=23)for(let x=0;x<=regionWidth;x+=23) {
  assert.ok(terrainWeights(x,y,z).every(value=>Number.isFinite(value)&&value>=0&&value<=1))
 }
})
test('new original artwork is included in the load manifest and crossing remains open',()=>{
 assert.ok(remasterProps.includes('bridge')&&remasterProps.includes('oak-variant'))
 // The route centre is still walkable at the crossing.
 assert.ok(Array.from({length:65},(_,i)=>roadY-32+i).some(y=>riverCrossing(riverCenter(y),y)))
})
