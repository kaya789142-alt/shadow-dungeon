// Allow only ordinary and fine, unenhanced, non-relic equipment.
export function lowSaleEligible(hero,gear){
 return !!gear&&(gear.grade===0||gear.grade===1)&&gear.plus===0&&gear.relic==null
  &&!hero.locks.includes(gear.uid)&&!Object.values(hero.worn).some(worn=>worn?.uid===gear.uid);
}
export function autoSaleEligible(hero,gear,price,pendingGold=0){
 return hero.pickup.autoSellLow===true&&lowSaleEligible(hero,gear)&&Number.isFinite(price)&&price>0&&hero.gold+pendingGold+price<=1e9;
}
