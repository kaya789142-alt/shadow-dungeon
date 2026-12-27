import test from 'node:test'
import assert from 'node:assert/strict'
import {canCollect,collectDrop,defaultPickup,gearSalePrice} from '../src/inventory.ts'
import {lowSaleEligible} from '../src/auto-sell.js'
import {campScenery,mapOffset,remasteredZones,campClearing,cemeteryScenery,cemeteryStone} from '../src/map-detail.js'
const gear=(grade:number,extra={})=>({uid:'g',grade,slot:3,plus:0,tier:5,roll:0,identified:true,...extra})
function state(g:any,enabled=true,full=false){
 const d:any={x:10,y:20,gold:0,gear:g}
 const h:any={zone:2,gold:10,bag:full?Array.from({length:60},(_,i)=>gear(2,{uid:'b'+i})):[],worn:{},locks:[],pickup:{...defaultPickup,autoSellLow:enabled},drops:{2:[d]},items:{red:0},itemAcquiredAt:{}}
 return {h,d}
}
test('default off, ordinary and fine auto-sale at shop price, even full bag, no duplicate gold',()=>{
 assert.equal(defaultPickup.autoSellLow,false)
 for(const grade of [0,1]){
  const {h,d}=state(gear(grade),true,true),price=gearSalePrice(d.gear)
  assert.equal(canCollect(h,d,true),true)
  assert.equal(collectDrop(h,d,true).soldGold,price)
  assert.equal(h.gold,10+price);assert.equal(h.bag.length,60);assert.equal(h.drops[2].length,0)
  assert.equal(collectDrop(h,d,true).soldGold,0);assert.equal(h.gold,10+price)
 }
 const {h,d}=state(gear(1),false)
 assert.equal(collectDrop(h,d,true).soldGold,0);assert.equal(h.bag.length,1)
})
test('rare, upgraded, relic, locked, worn and filtered items never auto-sold; manual pickup stays normal',()=>{
 for(const extra of [{grade:2},{plus:1},{relic:0}]){
  const {h,d}=state(gear(0,extra));assert.equal(lowSaleEligible(h,d.gear),false)
  assert.equal(collectDrop(h,d,true).soldGold,0);assert.equal(h.bag.length,1)
 }
 for(const protect of ['lock','worn']){
  const {h,d}=state(gear(1));if(protect==='lock')h.locks.push('g');else h.worn={3:d.gear}
  assert.equal(lowSaleEligible(h,d.gear),false);assert.equal(collectDrop(h,d,true).soldGold,0)
 }
 const {h,d}=state(gear(0));h.pickup.minGrade=2
 assert.equal(canCollect(h,d,true),false);assert.equal(collectDrop(h,d,true).soldGold,0)
 assert.equal(collectDrop(h,d,false).soldGold,0);assert.equal(h.bag.length,1)
})
test('camp scenery deterministic, connected phase and open routes',()=>{
 assert.deepEqual(remasteredZones,[0,1,2,3]);assert.equal(mapOffset(1).x+1500,mapOffset(2).x)
 assert.equal(mapOffset(2).y,mapOffset(10).y+1024)
 const seed=()=>{let s=1234;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
 const objects=campScenery(seed());assert.deepEqual(objects,campScenery(seed()))
 assert.ok(objects.length>30);assert.equal(objects.filter(p=>p.name==='stall').length,5)
 assert.ok(objects.filter(p=>p.collision).every(p=>Math.abs(p.y-17-535)>p.collision+25))
 assert.equal(campClearing(0,535),0);assert.equal(campClearing(1500,535),0)
})

test('cemetery transition preserves road and deterministic placement',()=>{
 const seed=()=>{let s=1234;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
 assert.equal(mapOffset(2).x+1500,mapOffset(3).x);assert.equal(cemeteryStone(0,535),0);assert.ok(cemeteryStone(700,535)>.5)
 const props=cemeteryScenery(seed());assert.deepEqual(props,cemeteryScenery(seed()));assert.ok(props.filter(p=>p.name==='tomb').length>12)
 assert.ok(props.filter(p=>p.collision).every(p=>Math.abs(p.y-535)>=70))
})
