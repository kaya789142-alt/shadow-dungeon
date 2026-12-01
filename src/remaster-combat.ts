import type Phaser from 'phaser'
type Impact={x:number;y:number;color:number;source?:{x:number;y:number}}

export function paintSteelContact(ink:Phaser.GameObjects.Graphics,impact:Impact,progress:number,reduced:boolean){
 const from=impact.source??{x:impact.x-22,y:impact.y}
 const heading=Math.atan2(impact.y-from.y,impact.x-from.x)
 const shine=Math.pow(1-progress,1.8)
 const radius=29+progress*27
 const originX=impact.x-Math.cos(heading)*9,originY=impact.y-Math.sin(heading)*5-23
 // The sweep is foreshortened in the same screen plane as boots and terrain.
 for(const [width,offset,color,alpha] of [[9,0,impact.color,.28],[4,0,0xffbb77,.62],[1.4,0,0xfff3d3,.95],[1.25,-6,impact.color,.55]]){
  ink.lineStyle(width,color,alpha*shine).beginPath()
  for(let i=0;i<=14;i++){
   const a=heading-1.08+progress*.65+i*.145
   const x=originX+Math.cos(a)*(radius+offset)
   const y=originY+Math.sin(a)*(radius+offset)*.63-i*.37
   if(i===0)ink.moveTo(x,y);else ink.lineTo(x,y)
  }
  ink.strokePath()
 }
 if(progress<.4)ink.fillStyle(0xffe6b4,(.4-progress)*.85).fillEllipse(impact.x,impact.y-17,22,11)
 for(let i=0;i<(reduced?4:10);i++){
  const a=heading+(i%5-2)*.34,speed=17+(i%4)*13
  const x=impact.x+Math.cos(a)*speed*progress,y=impact.y-17+Math.sin(a)*speed*.55*progress-progress*16
  ink.lineStyle(i%3===0?1.7:1,i%3===0?0xfff0c4:impact.color,shine*.76)
   .lineBetween(x,y,x-Math.cos(a)*(3+(i%3)*2),y+Math.sin(a)*4)
 }
}
