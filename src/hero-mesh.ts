import {rangerRelease,rangerReleaseFrame} from './ranger-sockets'
import type Phaser from 'phaser'
import { heroRig, motionAge, type HeroPose } from './hero-motion'

type Vertex=[number,number]
const size=256,border=18
const columns=4,rows=6

function paintTriangle(ctx:CanvasRenderingContext2D,source:CanvasImageSource,sx:number,sy:number,width:number,height:number,
 a:Vertex,b:Vertex,c:Vertex,da:Vertex,db:Vertex,dc:Vertex){
 // The grid has only right triangles. The affine map therefore has two
 // independent edge vectors and needs no general matrix inversion.
 const u=(db[0]-da[0])/(b[0]-a[0]),v=(db[1]-da[1])/(b[0]-a[0])
 const p=(dc[0]-da[0])/(c[1]-a[1]),q=(dc[1]-da[1])/(c[1]-a[1])
 ctx.save()
 ctx.beginPath()
 const mx=(da[0]+db[0]+dc[0])/3,my=(da[1]+db[1]+dc[1])/3
 for(const [x,y] of [da,db,dc])ctx.lineTo(x+(x-mx)*.021,y+(y-my)*.021)
 ctx.closePath();ctx.clip()
 ctx.setTransform(u,v,p,q,da[0]-u*a[0]-p*a[1],da[1]-v*a[0]-q*a[1])
 const x=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))-2)
 const y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))-2)
 const w=Math.min(width,Math.ceil(Math.max(a[0],b[0],c[0]))+2)-x
 const h=Math.min(height,Math.ceil(Math.max(a[1],b[1],c[1]))+2)-y
 ctx.drawImage(source,sx+x,sy+y,w,h,x,y,w,h)
 ctx.restore()
}

export class HeroMesh{
 private texture?:Phaser.Textures.CanvasTexture
 private stamp=''
 private deform?:ReturnType<typeof heroRig>
 constructor(private scene:Phaser.Scene){}
 map(x:number,y:number){return this.deform?.(x,y)??[x,y]}
 reset(){this.texture?.destroy();this.texture=undefined;this.stamp='';this.deform=undefined}
 update(frame:Phaser.Textures.Frame,flip:boolean,job:number,pose:HeroPose,direction:number,age:number,duration:number,gait?:number){
  const source=frame.source.image
  if(!(source instanceof HTMLImageElement))return
  if(!this.texture)this.texture=this.scene.textures.createCanvas('hero-joint-mesh',size,size)??undefined
  const texture=this.texture
  if(!texture)return
  const beat=motionAge(age,pose)
  const step=gait===undefined?undefined:Math.floor((gait%1)*24)/24
  const stamp=[frame.texture.key,frame.name,flip,job,pose,direction,step??beat,duration].join(':')
  if(this.stamp===stamp)return texture
  this.stamp=stamp
  const rig=heroRig(job,pose,direction,beat,duration,step)
  this.deform=rig
  const width=frame.cutWidth,height=frame.cutHeight
  const span=size-2*border
  const vertex=(ix:number,iy:number):Vertex=>{
   const x=ix/columns,y=iy/rows
   const [dx,dy]=rig(flip?1-x:x,y)
   return [border+(flip?1-dx:dx)*span,border+dy*span]
  }
  const grid=Array.from({length:rows+1},(_,y)=>Array.from({length:columns+1},(_,x)=>vertex(x,y)))
  const ctx=texture.context
  ctx.clearRect(0,0,size,size)
  for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
   const x0=x*width/columns,x1=(x+1)*width/columns,y0=y*height/rows,y1=(y+1)*height/rows
   const tl=grid[y][x],tr=grid[y][x+1],bl=grid[y+1][x],br=grid[y+1][x+1]
   paintTriangle(ctx,source,frame.cutX,frame.cutY,width,height,[x0,y0],[x1,y0],[x0,y1],tl,tr,bl)
   paintTriangle(ctx,source,frame.cutX,frame.cutY,width,height,[x1,y1],[x0,y1],[x1,y0],br,bl,tr)
  }
  // Phaser's Canvas renderer uses frame.canvasData for the source rectangle.
  return texture
 }
}
export const meshPadding=size/(size-2*border)

// The showcase uses individually painted cells, including two distinct ground contacts per heading.
export function rangerFrame(pose:HeroPose,direction:number,step:number,age:number){
 if(pose==='walk'||pose==='run')return {texture:'ranger-gait',frame:String(direction*2+step),native:true}
 const index=pose==='attack'?age<.05?0:age<.10?1:age<rangerRelease?2:age<.22?rangerReleaseFrame:0:
  pose==='cast'?age<.06?4:age<.10?5:age<.23?6:7:
  pose==='hurt'||pose==='evade'||pose==='block'?age<.08?9:age<.17?10:11:
  pose==='dead'?age<.13?12:age<.27?13:age<.43?14:15:
  pose==='revive'?age<.20?13:age<.40?11:4:4
 return {texture:'ranger-actions',frame:String(index),native:false}
}
