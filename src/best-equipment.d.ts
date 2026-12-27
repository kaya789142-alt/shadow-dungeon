import type { Gear } from './data'
import type { Hero, attributes } from './model'
type Stats=ReturnType<typeof attributes>
type RatingStats=Pick<Stats,'attack'|'magic'|'defense'|'hp'|'mp'|'leech'>
export type EquipmentPlan={before:number;after:number;worn:Record<number,Gear>;changes:number}
export function rawCombatScore(stats:RatingStats):number
export function planBestEquipment(hero:Hero,gearPower:(gear:Gear)=>number,attributes:(hero:Hero)=>Stats,slotCount?:number):EquipmentPlan
export function equipBestEquipment(hero:Hero,gearPower:(gear:Gear)=>number,attributes:(hero:Hero)=>Stats,slotCount?:number):EquipmentPlan
