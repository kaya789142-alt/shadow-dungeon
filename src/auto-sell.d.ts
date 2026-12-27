import type {Hero} from './model.ts'
import type {Gear} from './data.ts'
export function lowSaleEligible(hero:Hero,gear:Gear|undefined):boolean
export function autoSaleEligible(hero:Hero,gear:Gear|undefined,price:number,pendingGold?:number):boolean
