export const MONSTER_DROP_LIFETIME=10*60*1000
export function markMonsterDrop(drop,now=Date.now()){
 return {...drop,expiresAt:now+MONSTER_DROP_LIFETIME}
}
export function isExpiredDrop(drop,now=Date.now()){
 return Number.isFinite(drop.expiresAt)&&drop.expiresAt<=now
}
export function pruneGroundDrops(drops,now=Date.now(),offline=false){
 let removed=0
 for(const items of Object.values(drops)){
  for(let i=items.length-1;i>=0;i--){
   if(Number.isFinite(items[i].expiresAt)&&(offline||isExpiredDrop(items[i],now))){
    items.splice(i,1);removed++
   }
  }
 }
 return removed
}
export function persistentGroundDrops(drops){
 return Object.fromEntries(Object.entries(drops).map(([zone,items])=>[zone,items.filter(item=>!Number.isFinite(item.expiresAt))]))
}
