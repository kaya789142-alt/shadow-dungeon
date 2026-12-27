import type Phaser from 'phaser'
import type { Drop } from './inventory'
import type { Hero } from './model'
import type { Gear, Material } from './data'
export function preloadBattleArt(scene:Phaser.Scene,base:string):void
export function renderBattleLoot(scene:Phaser.Scene, graphics:Phaser.GameObjects.Graphics, drops:Drop[], hero:Hero, gearName:(g:Gear)=>string, materialNames:Record<Material,string>,qualityColors:readonly string[],rangerTexture:(slot:number,grade:number)=>string|undefined):void
export function rangerPortrait(worn:Record<number,Gear>):0|1|null

export function isIntegratedRangerFrame(texture:string):boolean
