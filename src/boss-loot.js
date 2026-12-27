// Boss-only rewards. Each rarity roll is independent; every kill guarantees its tier's floor.
import {markMonsterDrop} from './loot-lifetime.js'
export function bossRewardTable(def){
 if(!def.boss)return null
 if(def.rank==='世界魔王'||def.zone===15)return {weights:[0,0,0,0,70,30],count:3,materials:['bless','protect','book','shard','identify']}
 if(def.level>=42)return {weights:[0,0,0,0,85,15],count:3,materials:['bless','protect','book','shard']}
 if(def.level>=32)return {weights:[0,0,0,50,42,8],count:3,materials:['bless','protect','book','shard']}
 if(def.level>=16)return {weights:[0,0,0,70,25,5],count:2,materials:['bless','protect','book']}
 return {weights:[0,0,65,27,7,1],count:2,materials:['bless','book']}
}
export function rollBossGrade(weights,random=Math.random){
 let roll=random()*100
 for(let grade=0;grade<weights.length;grade++){
  roll-=weights[grade]
  if(roll<0)return grade
 }
 return 5
}
export function bossRewardDrops(def,job,origin,makeGear,makeRelic,relicForZone,random=Math.random,now=Date.now(),bounds){
 const table=bossRewardTable(def)
 if(!table)return []
 // Shuffle without replacement so multiple gear rewards do not all occupy one slot.
 const available=Array.from({length:10},(_,i)=>i)
 const count=Math.max(table.count,table.materials.length)
 const drops=[]
 for(let i=0;i<count;i++){
  let gear
  if(i<table.count){
   const slot=available.splice(Math.min(available.length-1,Math.floor(random()*available.length)),1)[0]
   const grade=rollBossGrade(table.weights,random)
   const tier=Math.max(1,Math.min(50,def.level))
   gear=def.zone>=9?makeRelic(slot,grade,tier,job,relicForZone(def.zone)):makeGear(slot,grade,tier,slot===0?job:undefined)
  }
  const angle=(i-1)*2*Math.PI/count
  const x=origin.x+Math.cos(angle)*(i===0?0:44),y=origin.y+Math.sin(angle)*(i===0?0:33)
  const pos=bounds?{x:Math.max(25,Math.min(bounds.width-25,x)),y:Math.max(29,Math.min(bounds.height-25,y))}:{x,y}
  drops.push(markMonsterDrop({...pos,gold:i===0?(11+def.level*4)*8:0,material:table.materials[i],gear},now))
 }
 return drops
}
