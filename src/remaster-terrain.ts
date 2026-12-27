import type Phaser from 'phaser'
import {remasteredZones,mapOffset,campClearing,campScenery,cemeteryStone,cemeteryScenery} from './map-detail.js'
import { regionHeight, regionWidth, roadX, roadY } from './overworld.ts'

const width=regionWidth,height=regionHeight
const masksWidth=375,masksHeight=256
const clamp=(value:number)=>Math.max(0,Math.min(1,value))
const smooth=(value:number)=>{const t=clamp(value);return t*t*(3-2*t)}
const noise=(x:number,y:number)=>Math.sin(x*.038+Math.sin(y*.037))*4.4+Math.sin(y*.091+x*.077)*2
export const sampleRegions=remasteredZones
export const isRemastered=(zone:number)=>sampleRegions.includes(zone)
export const remasterGround=['moss','trail','stone','water']
export const remasterProps=['inn','chapel','forge','stall','well','gate','beech','fir','watchpost','rocks','fallen','ferns','bridge','oak-variant']
export const growthFrames=['idle','stride','pass','windup','strike','fall']
export const remasterAtlases=['run','sprint','guard','cast','hurt','fall','growth']
export function preloadRemaster(scene:Phaser.Scene){
 const base=import.meta.env.BASE_URL+'art-remaster/'
 for(const name of [...remasterGround,...remasterProps])scene.load.image('remaster-'+name,base+name+'.webp')
 for(const name of remasterAtlases)scene.load.atlas('remaster-'+name,base+name+'.webp',base+name+'.json')
}

export const riverCenter=(y:number)=>1040+Math.sin((y-35)/168)*74+Math.sin(y/55)*17
export function riverEdge(x:number,y:number){
 return Math.abs(x-riverCenter(y))-32-Math.sin(y*.062)*5
}
function horizontalTrailY(x:number,zone:number){
 const rim=Math.min(x,width-x)
 return roadY+(zone===1?Math.sin(x*.008)*29:Math.sin(x*.011)*12)*smooth((rim-100)/138)
}
function roadway(x:number,y:number,zone:number){
 const rim=Math.min(x,width-x)
 const roadWidth=33+((zone===0?39:28)-33)*smooth((rim-12)/160)
 const d=Math.abs(y-horizontalTrailY(x,zone))-roadWidth
 if(y<roadY){
  const bend=10*Math.sin(y/55)*smooth(y/160)
  return Math.min(d,Math.abs(x-roadX-bend)-33)
 }
 return d
}
function plazaShape(x:number,y:number){
 return (Math.hypot((x-781)/1.48,y-526)-122)+noise(x,y)*.88
}
export function terrainWeights(x:number,y:number,zone:number){
 const offset=mapOffset(zone,width,height)
 const d=roadway(x,y,zone)+noise(x+offset.x,y+offset.y)
 // Stone road gives way gradually to the shared woodland trail before the eastern boundary.
 const plaza=zone===0?Math.max(smooth((16-plazaShape(x,y))/32),smooth((7-d)/18))*smooth((width-x)/210):zone===3?cemeteryStone(x,y):0
 const trail=Math.max(smooth((19-d)/31),zone===2?campClearing(x,y):0)*(1-plaza)
 const river=zone===1?smooth((8-riverEdge(x,y))/18):0
 return [trail,plaza,river]
}
export function riverCrossing(x:number,y:number){
 return Math.abs(x-riverCenter(y))<61&&Math.abs(y-horizontalTrailY(x,1))<32
}

// Material masks are generated in logical coordinates independently of Retina pixel density.
function makeMasks(zone:number){
 const masks=Array.from({length:3},()=>Object.assign(document.createElement('canvas'),{width:masksWidth,height:masksHeight}))
 const contexts=masks.map(canvas=>canvas.getContext('2d')!)
 const tiles=contexts.map(ctx=>ctx.createImageData(masksWidth,masksHeight))
 for(let y=0;y<masksHeight;y++)for(let x=0;x<masksWidth;x++){
  const weights=terrainWeights(x*width/masksWidth,y*height/masksHeight,zone)
  const i=(y*masksWidth+x)*4+3
  for(let layer=0;layer<3;layer++)tiles[layer].data[i]=Math.round(weights[layer]*255)
 }
 contexts.forEach((ctx,index)=>ctx.putImageData(tiles[index],0,0))
 return masks
}

export function paintRemasterGround(scene:Phaser.Scene,c:CanvasRenderingContext2D,zone:number){
 const texture=(name:string)=>scene.textures.get('remaster-'+name).getSourceImage() as HTMLImageElement
 const temporary=Object.assign(document.createElement('canvas'),{width:width*2,height:height*2})
 const layer=temporary.getContext('2d')!
 const masks=makeMasks(zone)
 const pattern=(ctx:CanvasRenderingContext2D,name:string,scale:number)=>{
  const fill=ctx.createPattern(texture(name),'repeat')
  if(!fill)return
  fill.setTransform(new DOMMatrix().translate(-mapOffset(zone,width,height).x,-mapOffset(zone,width,height).y).scale(scale,scale))
  ctx.fillStyle=fill;ctx.fillRect(0,0,width,height)
 }
 c.save()
 pattern(c,'moss',.62)
 for(const [i,name] of ['trail','stone','water'].entries()){
  layer.setTransform(1,0,0,1,0,0);layer.clearRect(0,0,temporary.width,temporary.height)
  layer.scale(2,2);layer.globalCompositeOperation='source-over'
  pattern(layer,name,i===1?.46:.67)
  layer.globalCompositeOperation='destination-in'
  layer.drawImage(masks[i],0,0,width,height)
  c.drawImage(temporary,0,0,width,height)
 }
 if(zone===1){
  const y=horizontalTrailY(riverCenter(roadY),1),center=riverCenter(y)
  const bridge=texture('bridge')
  // The original collision corridor stays unchanged; the actual hand-painted deck spans it.
  const w=154,h=w*bridge.naturalHeight/bridge.naturalWidth
  c.drawImage(bridge,center-w/2,y-h*.54,w,h)
 }
 // An identical ambient base on both regions removes the rectangular lighting seam.
 c.fillStyle='rgba(9,18,25,.09)';c.fillRect(0,0,width,height)
 const lightX=zone===0?760:zone===2?825:zone===3?850:435, radius=zone===0?590:380
 const breakLight=c.createRadialGradient(lightX,480,25,lightX,480,radius)
 breakLight.addColorStop(0,'rgba(255,220,155,.19)');breakLight.addColorStop(1,'rgba(255,220,155,0)')
 c.fillStyle=breakLight;c.fillRect(0,0,width,height)
 if(zone===3){const mist=c.createLinearGradient(0,0,width,0);mist.addColorStop(0,'rgba(30,42,56,0)');mist.addColorStop(.28,'rgba(30,42,56,.08)');mist.addColorStop(.65,'rgba(30,42,56,.23)');mist.addColorStop(1,'rgba(30,42,56,.12)');c.fillStyle=mist;c.fillRect(0,0,width,height)}
 c.restore()
}

type Scenery={name:string;x:number;y:number;size:number;collision:number;flip?:boolean;layer?:boolean}
const village:Scenery[]=[
 {name:'inn',x:532,y:409,size:224,collision:34,layer:true},
 {name:'chapel',x:834,y:351,size:239,collision:40,layer:true},
 {name:'forge',x:1002,y:421,size:196,collision:37,layer:true},
 {name:'stall',x:552,y:632,size:126,collision:20,layer:true},
 {name:'stall',x:1002,y:662,size:121,collision:21,flip:true,layer:true},
 {name:'well',x:774,y:513,size:92,collision:33,layer:true},
 {name:'gate',x:112,y:536,size:149,collision:0,layer:true},
 {name:'fir',x:364,y:491,size:178,collision:19,layer:true},
 {name:'beech',x:306,y:755,size:175,collision:19,layer:true},
 {name:'beech',x:1160,y:661,size:190,collision:18,layer:true},
 {name:'fir',x:1223,y:376,size:180,collision:18,layer:true},
 {name:'rocks',x:1204,y:678,size:61,collision:15,layer:true},
 {name:'fallen',x:427,y:387,size:78,collision:9,layer:true}
]
function woodland(random:()=>number){
 const values:Scenery[]=[
  {name:'watchpost',x:1163,y:380,size:199,collision:39,layer:true},
  {name:'beech',x:351,y:422,size:202,collision:24,layer:true},
  {name:'fallen',x:390,y:666,size:81,collision:12,layer:true},
  {name:'ferns',x:230,y:610,size:43,collision:0},
  {name:'gate',x:116,y:536,size:107,collision:0,layer:true},
  {name:'gate',x:1380,y:535,size:105,collision:0,flip:true,layer:true}
 ]
 const reserves=[{x:292,y:530},{x:373,y:555},{x:467,y:521},{x:1200,y:590},{x:1072,y:362},{x:1154,y:752},{x:1382,y:848}]
 for(let i=0;i<225;i++){
  const x=65+random()*1370,y=58+random()*920
  if(Math.hypot((x-280)*.84,y-543)<123||Math.abs(y-horizontalTrailY(x,1))<61||riverEdge(x,y)<13||Math.abs(x-roadX)<65||reserves.some(p=>Math.hypot(p.x-x,p.y-y)<58))continue
  if(values.some(p=>Math.hypot(p.x-x,p.y-y)<45))continue
  const stand=.53+.20*Math.sin(x/88)*Math.sin(y/53)
  const tree=random()<stand
  const name=tree?(random()<.52?'fir':'beech'):random()<.58?'ferns':random()<.7?'rocks':'fallen'
  const size=tree?94+random()*89:name==='ferns'?28+random()*16:39+random()*36
  // Change the species, never the seeded ground position or collision footprint.
  const species=tree&&Math.sin(x*12.9898+y*78.233)>0.18?'oak-variant':name
  values.push({name:species,x,y,size,collision:tree?10+size*.052:name==='ferns'?0:13,flip:random()>.5,layer:name!=='ferns'})
 }
 return values
}

export function drawRemasteredLandscape(scene:Phaser.Scene,zone:number,random:()=>number){
 const texture=scene.textures.createCanvas('map-'+zone,width*2,height*2)!
 const c=texture.getContext()
 c.scale(2,2)
 paintRemasterGround(scene,c,zone)
 if(zone===1){
  // Filtered canopy light is baked with the terrain so combat draws no extra passes.
  for(const [x,y,radius] of [[260,510,143],[529,553,132],[835,451,148],[1190,597,157],[1385,430,108]]){
   c.save();c.translate(x,y);c.scale(1,.48)
   const light=c.createRadialGradient(0,0,7,0,0,radius)
   light.addColorStop(0,'#f1d99c60');light.addColorStop(.48,'#c5ae7936');light.addColorStop(1,'#c3b27a00')
   c.fillStyle=light;c.fillRect(-radius,-radius,radius*2,radius*2)
   c.restore()
  }
 }
 const props=zone===0?village:zone===2?campScenery(random):zone===3?cemeteryScenery(random):woodland(random)
 const foreground:{x:number;y:number;sprite:Phaser.GameObjects.Image}[]=[]
 const obstacles:{x:number;y:number;r:number}[]=[]
 const silhouettes=new Map<string,HTMLCanvasElement>()
 for(const prop of props){
  const key=prop.name==='tomb'?'tomb':'remaster-'+prop.name
  const image=scene.textures.get(key).getSourceImage() as HTMLImageElement
  const tall=prop.size, wide=tall*image.naturalWidth/image.naturalHeight
  let shadow=silhouettes.get(key)
  if(!shadow){
   shadow=Object.assign(document.createElement('canvas'),{width:128,height:128})
   const context=shadow.getContext('2d')!
   context.drawImage(image,0,0,128,128)
   context.globalCompositeOperation='source-in';context.fillStyle='#111c22';context.fillRect(0,0,128,128)
   silhouettes.set(key,shadow)
  }
  c.save();c.translate(prop.x,prop.y)
  const contact=c.createRadialGradient(0,0,1,0,0,Math.max(12,wide*.48))
  contact.addColorStop(0,'#11171992');contact.addColorStop(1,'#11171900')
  c.save();c.scale(1,.29);c.fillStyle=contact;c.fillRect(-wide*.6,-wide*.5,wide*1.2,wide);c.restore()
  c.save();c.transform(1,.13,-.63,.34,7,2);c.globalAlpha=.38
  c.drawImage(shadow,-wide*.52,-tall*.9,wide,tall*.92);c.restore()
  if(prop.layer){
   const sprite=scene.add.image(prop.x,prop.y,key).setOrigin(.5,1).setDisplaySize(wide,tall)
    .setFlipX(!!prop.flip).setDepth(1+prop.y/2000)
   foreground.push({x:prop.x,y:prop.y,sprite})
  }else c.drawImage(image,-wide*.5,-tall,wide,tall)
  c.restore()
  if(prop.collision)obstacles.push({x:prop.x,y:prop.y-(prop.name==='well'?12:17),r:prop.collision})
 }
 c.setTransform(1,0,0,1,0,0);texture.refresh()
 return {world:scene.add.image(0,0,'map-'+zone).setOrigin(0).setDisplaySize(width,height).setDepth(-2),obstacles,foreground}
}

