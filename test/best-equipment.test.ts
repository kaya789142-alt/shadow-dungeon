import assert from 'node:assert/strict'
import test from 'node:test'
import {createHero,makeGear,attributes,gearPower,serializeSave,decodeSave} from '../src/model.ts'
import {equipBestEquipment,planBestEquipment,rawCombatScore} from '../src/best-equipment.js'
import type {Gear} from '../src/data.ts'
const make=(slot:number,grade:number,tier=1,job?:number,extra:Partial<Gear>={})=>({...makeGear(slot,grade,tier,job,()=>.3),...extra})
const hero=()=>{const h=createHero('測試',1);h.bag=[];h.worn={};return h}
const equip=(h:ReturnType<typeof hero>)=>equipBestEquipment(h,gearPower,attributes)
const ids=(h:ReturnType<typeof hero>)=>[...h.bag,...Object.values(h.worn)].map(g=>g.uid).sort()
test('equips ten slots with best compatible gear; keeps items and gold',()=>{
 const h=hero(), old=make(0,0,1,1), best=make(0,5,20,1), foreign=make(0,5,50,2)
 h.worn[0]=old;h.bag=[best,foreign,...Array.from({length:9},(_,i)=>make(i+1,4,10))]
 const all=ids(h), gold=h.gold
 const r=equip(h);assert.equal(r.changes,10);assert.equal(h.worn[0].uid,best.uid);assert.equal(Object.keys(h.worn).length,10)
 assert.deepEqual(ids(h),all);assert.equal(h.gold,gold);assert.ok(h.bag.includes(old)&&h.bag.includes(foreign));assert.ok(r.after>r.before)
})
test('preserves locked equipped and locked bag gear, allows other upgrades',()=>{
 const h=hero(), locked=make(0,0,1,1), newer=make(0,5,50,1), bagLock=make(2,5,50), helmet=make(2,2,3)
 h.worn[0]=locked;h.bag=[newer,bagLock,helmet];h.locks=[locked.uid,bagLock.uid]
 assert.equal(equip(h).changes,1);assert.equal(h.worn[0],locked);assert.equal(h.worn[2],helmet);assert.ok(h.bag.includes(bagLock));assert.deepEqual(h.locks,[locked.uid,bagLock.uid])
})
test('high strengthened lower grade is kept over less powerful high grade',()=>{
 const h=hero(), old=make(0,1,45,1,{plus:10}), newGear=make(0,5,1,1)
 h.worn[0]=old;h.bag=[newGear];const before=ids(h);assert.equal(equip(h).changes,0);assert.equal(h.worn[0],old);assert.deepEqual(ids(h),before)
})
test('set bonuses evaluated for the whole character, including simultaneous choices',()=>{
 const h=hero();h.worn[2]=make(2,2,10);h.worn[3]=make(3,2,10)
 const setMember=make(4,2,10), marginal=make(4,2,11,undefined,{relic:2})
 h.bag=[marginal,setMember];assert.ok(gearPower(marginal)>gearPower(setMember));assert.equal(equip(h).changes,1);assert.equal(h.worn[4],setMember)
})
test('leech cap and identified attributes affect combat score',()=>{
 const h=hero();h.worn[7]=make(7,3,5,undefined,{identified:true,leech:12})
 h.worn[8]=make(8,3,5,undefined,{identified:true,leech:12})
 const higher=make(0,4,12,1,{identified:true,leech:0})
 const lower=make(0,3,10,1,{identified:true,leech:12})
 h.bag=[higher,lower];equip(h);assert.equal(h.worn[0],higher)
})
test('full backpack replacement frees space, never loses gear',()=>{
 const h=hero(), old=make(0,0,1,1), best=make(0,5,30,1)
 h.worn[0]=old;h.bag=[best,...Array.from({length:59},()=>make(0,0,1,2))]
 const before=ids(h);assert.equal(equip(h).changes,1);assert.equal(h.bag.length,60);assert.deepEqual(ids(h),before)
})
test('repeat is idempotent and does not spend resources or replenish health',()=>{
 const h=hero();h.hp=25;h.mp=11;h.bag=[make(3,4,15)]
 equip(h);const worn=h.worn,bag=h.bag,gold=h.gold
 assert.equal(equip(h).changes,0);assert.equal(h.worn,worn);assert.equal(h.bag,bag);assert.equal(h.gold,gold);assert.equal(h.hp,25);assert.equal(h.mp,11)
})
test('plan is non-mutating and matching worn/bag survives save roundtrip',()=>{
 const h=hero();h.worn[0]=make(0,0,1,1);h.bag=[make(0,5,10,1)]
 const before=JSON.stringify(h);assert.equal(planBestEquipment(h,gearPower,attributes).changes,1);assert.equal(JSON.stringify(h),before)
 equip(h);const saved=decodeSave(serializeSave(h,true));assert.ok(saved);assert.deepEqual(ids(saved!),ids(h));assert.equal(saved!.worn[0].uid,h.worn[0].uid)
})
test('dynamic program equals exhaustive actual rating on varied gear combinations',()=>{
 const h=hero();h.job=3;h.worn[0]=make(0,1,20,3)
 for(let slot=0;slot<5;slot++)for(let i=0;i<3;i++)h.bag.push(make(slot,(slot+i)%6,4+(slot*3+i*7)%16,slot===0?3:undefined,{plus:i,identified:true,leech:(slot+i)%7,relic:i===1?2:undefined}))
 const options=Array.from({length:5},(_,slot)=>[...(h.worn[slot]?[h.worn[slot]]:[]),...h.bag.filter(g=>g.slot===slot)])
 let max=0
 function walk(slot:number,worn:Record<number,Gear>){if(slot===5){max=Math.max(max,rawCombatScore(attributes({...h,worn})));return}for(const g of options[slot])walk(slot+1,{...worn,[slot]:g})}
 walk(0,{});assert.ok(Math.abs(planBestEquipment(h,gearPower,attributes).after-max)<1e-7)
})
