import test from 'node:test'
import assert from 'node:assert/strict'
import {allMonsters,materialNames,relicForZone} from '../src/data.ts'
import {createHero,makeGear,makeRelic,serializeSave,decodeSave} from '../src/model.ts'
import {bagLimit,collectDrop} from '../src/inventory.ts'
import {bossRewardDrops,bossRewardTable,rollBossGrade} from '../src/boss-loot.js'
import {MONSTER_DROP_LIFETIME,pruneGroundDrops} from '../src/loot-lifetime.js'
const bosses=allMonsters.filter(m=>m.boss)
const origin={x:300,y:400}
function rewards(def:typeof allMonsters[number],random=()=>0,now=1000){
 return bossRewardDrops(def,1,origin,makeGear,makeRelic,relicForZone,random,now,{width:1600,height:1000})
}
test('all 14 boss definitions guarantee tiered rewards; nonboss unchanged',()=>{
 assert.equal(bosses.length,14)
 for(const def of allMonsters){
  const table=bossRewardTable(def)
  if(!def.boss){assert.equal(table,null);assert.deepEqual(rewards(def),[]);continue}
  assert.ok(table)
  assert.equal(table.weights.reduce((a,b)=>a+b,0),100)
  const floor=table.weights.findIndex(w=>w>0)
  const drops=rewards(def)
  const gears=drops.flatMap(d=>d.gear?[d.gear]:[])
  assert.equal(gears.length,table.count)
  assert.equal(new Set(gears.map(g=>g.slot)).size,table.count)
  assert.ok(gears.every(g=>g.grade>=floor&&g.tier===Math.min(50,def.level)))
  assert.equal(gears[0].job,1)
  assert.equal(drops.reduce((n,d)=>n+d.gold,0),(11+def.level*4)*8)
  assert.deepEqual(drops.flatMap(d=>d.material?[d.material]:[]),table.materials)
  assert.ok(drops.every(d=>d.expiresAt===1000+MONSTER_DROP_LIFETIME&&d.material! in materialNames))
  if(def.zone>=9)assert.ok(gears.every(g=>g.relic===relicForZone(def.zone)))
  assert.ok(rewards(def,()=>.999999).filter(d=>d.gear).every(d=>d.gear!.grade===5))
 }
})
test('rarity threshold frequencies match exactly for each table',()=>{
 for(const def of bosses){
  const table=bossRewardTable(def)!
  const counts=Array(6).fill(0)
  for(let i=0;i<10000;i++)counts[rollBossGrade(table.weights,()=>(i+.5)/10000)]++
  assert.deepEqual(counts,table.weights.map(w=>w*100))
 }
})
test('boss rewards integrate with real inventory, auto-sale protection, expiry, and save isolation',()=>{
 const hero=createHero('QA',1)
 const def=bosses.find(m=>m.zone===7)!
 hero.zone=7;hero.pickup.autoSellLow=true;hero.pickup.enabled=true
 hero.drops[7]=rewards(def,()=>.99,Date.now())
 const oldGold=hero.gold,oldBag=hero.bag.length
 const picked=[...hero.drops[7]].map(d=>collectDrop(hero,d,true))
 assert.equal(picked.reduce((n,d)=>n+d.soldGold,0),0)
 assert.equal(hero.bag.length,oldBag+3)
 assert.equal(hero.gold,oldGold+(11+def.level*4)*8)
 assert.ok(hero.bag.slice(oldBag).every(g=>g.grade===5))
 assert.equal(hero.items.bless,1)
 assert.equal(hero.items.protect,2)
 assert.equal(hero.items.book,3)
 assert.equal(hero.items.shard,1)
 assert.equal(hero.drops[7].length,0)
 hero.bag=Array.from({length:bagLimit},()=>makeGear(3,1,1))
 hero.drops[7]=rewards(def,()=>.99,Date.now())
 const first=hero.drops[7][0]
 assert.equal(collectDrop(hero,first,true).full,true)
 assert.ok(first.gear)
 assert.equal(hero.drops[7].filter(d=>d.gear).length,3)
 const restored=decodeSave(serializeSave(hero))
 assert.equal(restored.bag.length,bagLimit)
 assert.equal(restored.drops[7].length,0)
 const expires=first.expiresAt!
 assert.equal(pruneGroundDrops(hero.drops,expires-1),0)
 assert.ok(pruneGroundDrops(hero.drops,expires)>0)
 assert.equal(hero.drops[7].length,0)
})
