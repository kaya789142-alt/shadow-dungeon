import Phaser from 'phaser'
import { riverCenter, riverCrossing } from './remaster-terrain'

type Light={x:number;y:number;radius:number;color:'amber'|'cyan';strength:number}
const locations=[
 [{x:555,y:468,radius:143,color:'amber',strength:.55},{x:999,y:474,radius:157,color:'amber',strength:.65},
  {x:776,y:488,radius:103,color:'cyan',strength:.26},{x:507,y:654,radius:127,color:'amber',strength:.51},
  {x:1108,y:574,radius:105,color:'amber',strength:.48}],
 [{x:116,y:529,radius:141,color:'cyan',strength:.43},{x:990,y:515,radius:102,color:'amber',strength:.35},
  {x:1363,y:527,radius:147,color:'cyan',strength:.4}]
] satisfies Light[][]

export class LandscapeLight {
 private streams:Phaser.GameObjects.Graphics
 private spots:Phaser.GameObjects.Image[]=[]
 constructor(scene:Phaser.Scene){
  this.streams=scene.add.graphics().setDepth(-1.6)
  const colors={amber:[255,146,62],cyan:[104,195,222]}
  for(const [id,rgb] of Object.entries(colors)){
   const key='remaster-glow-'+id
   if(scene.textures.exists(key))continue
   const tex=scene.textures.createCanvas(key,128,128)!
   const ctx=tex.getContext()
   const glow=ctx.createRadialGradient(64,64,0,64,64,64)
   glow.addColorStop(0,`rgba(${rgb},.64)`)
   glow.addColorStop(.26,`rgba(${rgb},.33)`)
   glow.addColorStop(.61,`rgba(${rgb},.1)`)
   glow.addColorStop(1,`rgba(${rgb},0)`)
   ctx.fillStyle=glow;ctx.fillRect(0,0,128,128);tex.refresh()
  }
  this.spots=Array.from({length:6},()=>scene.add.image(0,0,'remaster-glow-amber').setBlendMode(Phaser.BlendModes.ADD).setDepth(2.1).setVisible(false))
 }
 draw(zone:number,time:number,sun:number,hero:{x:number;y:number},active:boolean,reduced:boolean){
  this.streams.clear()
  if(active&&zone===1){
   for(let i=0;i<(reduced?12:29);i++){
    const y=(i*91+time*(10+i%4*3))%1024
    const x=riverCenter(y)+(i%5-2)*9+Math.sin(time+i)*4
    if(!riverCrossing(x,y)){
     this.streams.lineStyle(1.25,0xa1cdd5,.10+sun*.12).lineBetween(x,y,x+3,y+13)
    }
   }
  }
  const points=active?locations[zone]:undefined
  for(const [i,spot] of this.spots.entries()){
   const light=points?.[i]
   if(!light){spot.setVisible(false);continue}
   const flicker=reduced?1:.9+Math.sin(time*13+i*4)*.065+Math.sin(time*21+i*3)*.035
   const glow=light.strength*flicker*(1.25-sun*.53)
   spot.setTexture('remaster-glow-'+light.color).setVisible(true).setPosition(light.x,light.y)
    .setDisplaySize(light.radius*2,light.radius*1.4).setAlpha(glow)
  }
  if(active&&points&&!reduced){
   this.spots.at(-1)!.setTexture('remaster-glow-amber').setVisible(true).setPosition(hero.x,hero.y-18)
    .setDisplaySize(154,101).setAlpha((1-sun)*.35)
  }
 }
}
