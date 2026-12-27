type Point={x:number;y:number}
export type BossTell={spell:number;phase:number;start:number;end:number;x:number;y:number;angle:number;radius:number;length:number;half:number;inner:number;released?:number}
type Def={name:string;pattern:number;ranged:boolean;boss:boolean}
type Mob=Point&{definition:Def;hp:number;hurt:number;spellCount?:number;strikeAngle?:number;windup?:number;impact?:number;tell?:BossTell}
export const bossSpells:{name:string;color:number;kind:string}[]
export function bossTell(mob:Mob,hero:Point,phase:number,clock:number):BossTell
export function spellHits(t:BossTell,p:Point):boolean
export function drawSpell(g:any,t:BossTell,clock:number,release?:boolean):void
export function attackTiming(def:Def):number
export function enemyOffset(mob:Mob,clock:number):Point
export function enemyAttackPoint(mob:Mob,reach:number):Point
