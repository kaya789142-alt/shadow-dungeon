import type { Drop } from './inventory.ts'
export const MONSTER_DROP_LIFETIME:number
export function markMonsterDrop<T extends Drop>(drop:T,now?:number):T & {expiresAt:number}
export function isExpiredDrop(drop:Drop,now?:number):boolean
export function pruneGroundDrops(drops:Record<number,Drop[]>,now?:number,offline?:boolean):number
export function persistentGroundDrops(drops:Record<number,Drop[]>):Record<number,Drop[]>
