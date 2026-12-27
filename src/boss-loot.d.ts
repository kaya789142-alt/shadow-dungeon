import type {Gear,Material} from './data'
import type {Drop} from './inventory'
type BossDef={boss:boolean;rank:string;level:number;zone:number}
export function bossRewardTable(def:BossDef):{weights:number[];count:number;materials:Material[]}|null
export function rollBossGrade(weights:number[],random?:()=>number):number
export function bossRewardDrops(def:BossDef,job:number,origin:{x:number;y:number},makeGear:(slot:number,grade:number,tier:number,job?:number)=>Gear,makeRelic:(slot:number,grade:number,tier:number,job:number,relic:number)=>Gear,relicForZone:(zone:number)=>number,random?:()=>number,now?:number,bounds?:{width:number;height:number}):Drop[]
