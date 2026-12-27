// The existing character combat rating is the selection objective, before UI rounding.
export const rawCombatScore = stats =>
 Math.max(stats.attack,stats.magic)+stats.defense+stats.hp*.15+stats.mp*.1+stats.leech*100

const setKey = gear => gear.relic===undefined?'quality-'+gear.grade:'relic-'+gear.relic
const EPS=1e-7

// Enumerate each possible dominant set and DP over its piece count and capped leech.
// Attack power contributes 1; armor contributes .48 defense + 1.4 HP * .15 = .69.
// Final candidates are evaluated with the game's actual attribute function, including set bonuses.
// Current gear is always a candidate. Equipped locks are respected, locked bag gear stays untouched.
export function planBestEquipment(hero,gearPower,attributes,slotCount=10){
 const current=hero.worn
 const locks=new Set(hero.locks??[])
 const options=Array.from({length:slotCount},(_,slot)=>{
  const worn=current[slot]
  if(worn&&locks.has(worn.uid))return [worn]
  const bag=hero.bag.filter(g=>g.slot===slot&&(slot!==0||g.job===hero.job)&&!locks.has(g.uid))
  return [...(worn?[worn]:[]),...bag].length?[...(worn?[worn]:[]),...bag]:[null]
 })
 const targets=[null,...new Set(options.flat().filter(Boolean).map(setKey))]
 const before=rawCombatScore(attributes(hero))
 let best={worn:current,score:before,changes:0}
 for(const target of targets){
  let states=new Map([['0:0',{count:0,leech:0,power:0,changes:0,worn:{}}]])
  for(let slot=0;slot<slotCount;slot++){
   const next=new Map()
   for(const state of states.values())for(const gear of options[slot]){
    const count=Math.min(5,state.count+(target!==null&&gear&&setKey(gear)===target?1:0))
    const leech=Math.min(25,state.leech+(gear?.identified?(gear.leech??0):0))
    const power=state.power+(gear?gearPower(gear)*(slot===0?1:.69):0)
    const changes=state.changes+(gear?.uid!==current[slot]?.uid?1:0)
    const key=count+':'+leech, old=next.get(key)
    if(!old||power>old.power+EPS||Math.abs(power-old.power)<=EPS&&changes<old.changes){
     const worn={...state.worn}
     if(gear)worn[slot]=gear
     next.set(key,{count,leech,power,changes,worn})
    }
   }
   states=next
  }
  for(const state of states.values()){
   const score=rawCombatScore(attributes({...hero,worn:state.worn}))
   if(score>best.score+EPS||Math.abs(score-best.score)<=EPS&&state.changes<best.changes)
    best={worn:state.worn,score,changes:state.changes}
  }
 }
 return {before,after:best.score,worn:best.worn,changes:best.changes}
}

export function equipBestEquipment(hero,gearPower,attributes,slotCount=10){
 const plan=planBestEquipment(hero,gearPower,attributes,slotCount)
 if(!plan.changes)return plan
 const equipped=new Set(Object.values(plan.worn).map(g=>g.uid))
 // All displaced gear returns to bag. Selecting from the bag always frees at least as
 // many spaces as are needed for the replaced items; empty slots free additional space.
 const previous=Object.values(hero.worn).filter(g=>!equipped.has(g.uid))
 const bag=hero.bag.filter(g=>!equipped.has(g.uid)).concat(previous)
 hero.worn=plan.worn
 hero.bag=bag
 const stats=attributes(hero)
 hero.hp=Math.min(hero.hp,stats.hp)
 hero.mp=Math.min(hero.mp,stats.mp)
 return plan
}
