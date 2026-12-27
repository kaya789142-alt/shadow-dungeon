import type {Skill} from './data'
export const SKILL_CAP:number
export function skillBranch(effect:Skill['effect']):'attack'|'control'|'support'
export function branchProgress(skills:readonly Skill[],ranks:readonly number[],branch:string):{members:{skill:Skill,index:number}[],min:number,bonus:number,total:number}
export function skillTraining(skills:readonly Skill[],ranks:readonly number[],index:number,level:number,books:number,safe:boolean):{rank:number,cost:number,required:number,available:boolean,reason:string,nextRank:number}
export function skillStats(skills:readonly Skill[],ranks:readonly number[],index:number,rankOverride?:number):{boost:number,damageBoost:number,mana:number,cooldown:number,bonus:number}
export function renderSkillTree(args:{job:{name:string,skills:readonly Skill[]},hero:{level:number,skills:number[],items:{book:number}},village:boolean,icon:(name:any,size?:number)=>string,skillIcons:readonly any[],pets:readonly (readonly any[])[],button:(action:string,label:string,style?:string)=>string}):string
