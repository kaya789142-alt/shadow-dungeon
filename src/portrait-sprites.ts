import {rangerBowMount} from './ranger-sockets'
import {isIntegratedRangerFrame} from './ultra-visuals.js'
import {rangerArt,rangerAtlases,rangerSets,rangerTexture,showcaseGearSlots} from './showcase'
import { growthFrames, preloadRemaster, remasterAtlases, remasterGround, remasterProps } from './remaster-terrain'
import { HeroMesh, meshPadding, rangerFrame } from './hero-mesh'
import { strideFrame, swingMountProgress, type HeroPose } from './hero-motion'
import { attackFrame, castRelease, locomotionFrame } from './animation'
import Phaser from 'phaser'
import type { Gear } from './data'
import { directionalAtlas, directionalTexture, photographedKit, sampleActors, sampleArt, sampleAtlas, sampleGround } from './art-sample'

export const adventurers=['knight','archer','mage','assassin','paladin']
const townsfolk=['arms','armor','herbs','scribe','smith','warehouse','navigator','herald','merchant','tutor']
const beasts=['slime','wolf','guard','spider','wraith','dragon']
export const artKeys=[...adventurers,...adventurers.map(job=>job+'-back'),...townsfolk,...beasts,
 'cottage-blue','cottage-red','cottage-green','spruce','boulder','arch','eclipse-emperor','necromancer','wood-behemoth',
 'flame-demon','fountain','oak','tomb','dungeon-arch','goblin','bone-archer','moth','tree-spirit','gargoyle','dark-lord']
const directory=import.meta.env.BASE_URL+'art-v22/'
const motionDirectory=import.meta.env.BASE_URL+'art-v31/'
const knightActions=['cast-gather','cast-release','hurt-recoil','hurt-brace','death-kneel','death-rest']
const epicArt=import.meta.env.BASE_URL+'art-v40/'
export const performanceAtlases=['archer','mage','assassin','paladin','village-a','village-b','wolf','warden']
const stagedJobs=performanceAtlases.slice(0,4)
const stagedFrames=[...Array.from({length:8},(_,i)=>locomotionFrame(i)),'ready','draw','contact','recover']
const frameRequirements=(name:string)=>stagedJobs.includes(name)?stagedFrames:
 name.startsWith('village')?Array.from({length:10},(_,i)=>'work-'+((name.endsWith('a')?0:5)+i%5)+'-'+Math.floor(i/5)):
 ['stride','windup','contact','hurt','death',name==='wolf'?'pass':'cast']
const frames=['stride-a','stride-b','strike','channel','recoil','fall']
export const motionKeys=adventurers.map(job=>'motion-'+job)
const path=(name:string)=>directory+name+'.webp'
export const playerArt=(job:number)=>job===0?sampleArt('sample-knight-idle'):path(adventurers[job])
export const townArt=(job:number)=>job===4?'sample-smith':townsfolk[job]
export const heroArt=(job:number)=>adventurers[job]

export function creatureArt(name:string,region:number,boss=false){
 if(/蝕月皇/.test(name))return 'eclipse-emperor'
 if(/黑暗魔王|黑暗騎士|無面獄主|門扉看守/.test(name))return 'dark-lord'
 if(/哥布林|赤旗|裂旗|炭弓/.test(name))return 'goblin'
 if(/骷髏弓箭/.test(name))return 'bone-archer'
 if(/蛾/.test(name))return 'moth'
 if(/樹魂/.test(name))return 'tree-spirit'
 if(/石像|巨像|血月守衛/.test(name))return 'gargoyle'
 if(boss&&region===1)return 'sample-warden'
 if(boss&&region===3)return 'necromancer'
 if(/火焰惡魔/.test(name))return 'flame-demon'
 if(/蛛/.test(name))return 'spider'
 if(/龍|飛蜥|暮翼/.test(name))return 'dragon'
 if(/史萊姆/.test(name))return region===1?'remaster-growth':'slime'
 if(/狼|野獸|幻獸/.test(name))return region===1?'sample-wolf':'wolf'
 if(/幽靈|法師|祭司|死靈|秘法|咒師/.test(name))return 'wraith'
 if(boss)return ['wolf','guard','wraith','guard','spider','dragon','guard','dragon'][region%8]
 return beasts[[2,1,2,2,3,2,2,2,2,2,1,2,2][region]??2]
}

const rangerKit=rangerSets.flatMap((_,i)=>showcaseGearSlots.map(slot=>rangerTexture(slot,i*2)!))
export function preloadPortraits(scene:Phaser.Scene){
 preloadRemaster(scene)
 for(const name of rangerKit)scene.load.image(name,rangerArt(name))
 for(const name of rangerAtlases)scene.load.atlas(name,rangerArt(name),rangerArt(name).replace(/\.webp$/,'.json'))
 for(const name of artKeys)scene.load.image(name,path(name))
 for(const name of [...sampleGround,...sampleActors])scene.load.image(name,sampleArt(name))
 scene.load.atlas('sample-equipment',sampleArt('equipment'),sampleAtlas)
 scene.load.atlas(directionalTexture,sampleArt('directions'),directionalAtlas)
 scene.load.atlas('epic-knight',epicArt+'knight-actions.webp',epicArt+'knight-actions.json')
 scene.load.atlas('knight-motion',path('knight-motion'),directory+'knight-motion.json')
 for(const name of motionKeys)scene.load.atlas(name,motionDirectory+name+'.webp',motionDirectory+name+'.json')
 for(const name of performanceAtlases){
  const base=import.meta.env.BASE_URL+'art-motion/'+name
  scene.load.atlas('stage-'+name,base+'.webp',base+'.json')
 }
}
export function missingPortraits(scene:Phaser.Scene){
 return [...artKeys,...rangerKit,...rangerAtlases,'knight-motion',...motionKeys,...sampleGround,...sampleActors,'sample-equipment',directionalTexture,'epic-knight',...performanceAtlases.map(name=>'stage-'+name),...[...remasterGround,...remasterProps,...remasterAtlases].map(name=>'remaster-'+name)].filter(name=>{
  if(rangerKit.includes(name))return !scene.textures.exists(name)
  if(rangerAtlases.some(atlas=>atlas===name))return !scene.textures.exists(name)||Array.from({length:16},(_,i)=>String(i)).some(frame=>!scene.textures.get(name).has(frame))
  if(name==='sample-equipment'&&(!scene.textures.exists(name)||Array.from({length:10},(_,slot)=>String(slot)).some(slot=>!scene.textures.get(name).has(slot))))return true
  if(name===directionalTexture&&(!scene.textures.exists(name)||['stride','pass','attack','idle'].some(pose=>Array.from({length:8},(_,i)=>i).some(i=>!scene.textures.get(name).has(pose+'-'+i)))))return true
  if(name==='epic-knight'&&(!scene.textures.exists(name)||knightActions.some(frame=>!scene.textures.get(name).has(frame))))return true
  if(remasterAtlases.some(atlas=>'remaster-'+atlas===name)&&(!scene.textures.exists(name)||(name==='remaster-growth'?growthFrames:Array.from({length:8},(_,i)=>String(i))).some(frame=>!scene.textures.get(name).has(frame))))return true
  if(name.startsWith('stage-')&&(!scene.textures.exists(name)||frameRequirements(name.slice(6)).some(frame=>!scene.textures.get(name).has(frame))))return true
  const source=scene.textures.exists(name)?scene.textures.get(name).getSourceImage():undefined
  return !(source instanceof HTMLImageElement)||source.naturalWidth<(name==='sample-knight-idle'?150:256)||source.naturalHeight<256||motionKeys.includes(name)&&frames.some(frame=>!scene.textures.get(name).has(frame))
 })
}
export class PortraitSprites {
 private images=new Map<object|string,Phaser.GameObjects.Image>()
 private drawn=new Set<object|string>()
 private mesh:HeroMesh
 private bodySize={width:0,height:0}
 private heroPoseAge=0
 heroFrame=''
 private poses=new Map<object|string,{pose:HeroPose;since:number}>()
 constructor(private scene:Phaser.Scene){this.mesh=new HeroMesh(scene)}
 equipment(worn:Record<number,Gear>,pose:HeroPose,direction:number,job:number){
  const body=this.images.get('hero')
  if(!body||pose==='dead'||isIntegratedRangerFrame(body.texture.key))return []
  // Ranger atlases already contain clothing, boots, cloak and bow. Never attach
  // inventory illustrations over a complete native frame; end() hides stale layers.
  const swinging=pose==='attack'||pose==='heavy'||pose==='combo'
  const motion=swinging?'strike':pose==='walk'||pose==='run'?'walk':'idle'
  const blend=swinging?swingMountProgress(pose,this.heroPoseAge):1
  const resting=swinging?photographedKit(worn,'idle',direction):[]
  const angle=body.rotation, sine=Math.sin(angle),cosine=Math.cos(angle),mirror=body.flipX?-1:1
  const slots:number[]=[]
  for(const raw of photographedKit(worn,motion,direction)){
   const part=job===1&&raw.slot===6?{...raw,x:direction>=3&&direction<=5?.58:.42,y:.38,size:.55,rotate:direction>=3&&direction<=5?-3:3}:raw
   if(part.slot===0&&job!==0&&job!==1)continue // The bow, staff and class blades are painted into the class art.
   // Rear detail art retains its original coat. Small parts stay clear of the back silhouette.
   const rear=direction>=5
   if(rear&&[2,3,4,7,8,9].includes(part.slot))continue
   const ranged=job===1?rangerTexture(part.slot,part.gear.grade):undefined
   const rest=job===1&&part.slot===6?part:resting.find(item=>item.slot===part.slot)??part
   const mount=ranged&&part.slot===0?rangerBowMount(body.texture.key,Number(body.frame.name),direction):undefined
   const x=mount?.[0]??Phaser.Math.Linear(rest.x,part.x,blend)
   const shieldRaise=pose==='block'&&part.slot===1?Math.sin(Math.min(1,this.heroPoseAge/.29)*Math.PI)*.10:0
   const y=mount?.[1]??(Phaser.Math.Linear(rest.y,part.y,blend)-shieldRaise)
   const [px,py]=job===1?[x,y]:this.mesh.map(x,y)
   const [tx,ty]=job===1?[x,y-.12]:this.mesh.map(x,y-.12)
   const dx=(px-.5)*this.bodySize.width
   const dy=(py-1)*this.bodySize.height
   const turn=Math.atan2((px-tx)*this.bodySize.width,(py-ty)*this.bodySize.height)
   const key='hero-wear-'+part.slot
   let image=this.images.get(key)
   if(!image){image=this.scene.add.image(body.x,body.y,'sample-equipment',String(part.slot));this.images.set(key,image)}
   const activeTexture=ranged&&this.scene.textures.exists(ranged)?ranged:'sample-equipment'
   const frame=activeTexture===ranged?undefined:String(part.slot)
   if(image.texture.key!==activeTexture)image.setTexture(activeTexture,frame)
   const size=this.bodySize.height*part.size*.91
   const ratio=activeTexture===ranged?image.frame.realWidth/image.frame.realHeight:1
   const width=size*Math.min(1,ratio),height=size*Math.min(1,1/ratio)
   image.setOrigin(part.slot===0&&!ranged?.22:.5,part.slot===0&&!ranged?.78:.5)
   image.setPosition(body.x+dx*cosine-dy*sine,body.y+dx*sine+dy*cosine)
    .setVisible(true).setDisplaySize(width,height).setFlipX(direction>=3&&direction<=5)
    .setRotation(angle+Phaser.Math.DegToRad(mount?.[2]??Phaser.Math.Linear(rest.rotate,part.rotate,blend))*(mount?1:mirror)-turn)
    .setDepth(body.depth+(part.rear||rear&&!mount?-.00016:.0001+part.slot*.000006))
   this.drawn.add(key);slots.push(part.slot)
  }
  return slots
 }
 get visibleWearLayers(){let count=0;for(const [key,image] of this.images)if(typeof key==='string'&&key.startsWith('hero-wear-')&&image.visible)count++;return count}
 begin(){this.drawn.clear()}
 end(){for(const [key,image] of this.images)if(!this.drawn.has(key))image.setVisible(false)}
 reset(){for(const image of this.images.values())image.destroy();this.images.clear();this.poses.clear();this.mesh.reset()}
 draw(key:object|string,name:string,x:number,y:number,height:number,pose:HeroPose,time:number,direction:number,poseElapsed?:number,override?:{atlas:string;frame:string},impact=false,actionDuration=.30,gait?:number){
  let state=this.poses.get(key)
  if(!state||state.pose!==pose){state={pose,since:time};this.poses.set(key,state)}
  const elapsed=Math.max(0,poseElapsed??time-state.since)
  const stroke=Math.sin(Math.min(1,elapsed/.29)*Math.PI)
  const recoil=Math.max(.12,1-elapsed*4.4)
  const fall=Math.min(1,elapsed*6)
  const walking=pose==='run'||pose==='walk'
  const rear=direction>=5&&direction<=7&&adventurers.includes(name)
  const front=adventurers.includes(name)&&(!rear||stagedJobs.includes(name)&&['cast','hurt','dead'].includes(pose))
  const stridePhase=gait===undefined?Math.floor(time*(pose==='run'?11:7))%2:strideFrame(gait)
  const frame=front?(walking?stridePhase?'stride-a':'stride-b':
   pose==='attack'&&elapsed>.045?'strike':pose==='cast'?'channel':pose==='hurt'?'recoil':pose==='dead'?'fall':'__BASE'):'__BASE'
  const response=name==='knight'&&!rear&&(pose==='cast'||pose==='dead'||pose==='hurt')
  const directional=name==='knight'&&!response&&pose!=='cast'&&pose!=='dead'
  const swinging=pose==='attack'||pose==='combo'||pose==='heavy'
  const action=attackFrame(elapsed,pose==='heavy'||pose==='cast'?castRelease:undefined)
  let stage=override
  let nativeFacing=directional
  if(stagedJobs.includes(name)){
   if(walking&&(direction!==1&&direction!==3||stridePhase===0)){
    stage={atlas:name,frame:locomotionFrame(direction)}
    nativeFacing=true
   }
   if(key==='hero'&&(pose==='idle'||pose==='turn')){
    stage={atlas:name,frame:locomotionFrame(direction)}
    nativeFacing=true
   }
   if(swinging||pose==='cast'){
    if(direction<=4)stage={atlas:name,frame:action}
    else if(key==='hero'){
     stage={atlas:name,frame:locomotionFrame(direction)}
     nativeFacing=true
    }
   }
  }
  if(name==='sample-wolf'||name==='sample-warden'){
   const atlas=name.slice('sample-'.length)
   const effect=pose==='dead'?'death':pose==='hurt'?'hurt':pose==='attack'?impact?'contact':'windup':
    pose==='cast'&&atlas==='warden'?impact?'contact':'cast':walking?atlas==='wolf'&&stridePhase===0?'pass':'stride':undefined
   if(effect)stage={atlas,frame:effect}
  }
  const knightSet=name==='knight'?(pose==='run'?stridePhase?'run':'sprint':
   swinging&&action!=='contact'?'guard':pose==='cast'?(elapsed<castRelease?'guard':'cast'):
   pose==='hurt'?(elapsed<.13?'hurt':'guard'):pose==='dead'?(elapsed<.13?'hurt':'fall'):undefined):undefined
  if(knightSet)nativeFacing=true
  const growth=name==='remaster-growth'
  const growthFrame=pose==='dead'?'fall':pose==='attack'?impact?'strike':'windup':walking?(stridePhase?'stride':'pass'):pose==='hurt'?'windup':'idle'
  const ranger=key==='hero'&&name==='archer'?rangerFrame(pose,direction,stridePhase,elapsed):undefined
  if(ranger)nativeFacing=ranger.native
  const texture=ranger?.texture??(growth?name:knightSet?'remaster-'+knightSet:stage?'stage-'+stage.atlas:response?'epic-knight':directional?directionalTexture:frame!=='__BASE'?'motion-'+name:rear?name+'-back':name)
  const beat=walking?(stridePhase?'stride':'pass'):swinging&&action==='contact'?'attack':'idle'
  const responseFrame=pose==='cast'?elapsed<castRelease?'cast-gather':'cast-release':
   pose==='hurt'?elapsed<.11?'hurt-recoil':'hurt-brace':elapsed<.18?'death-kneel':'death-rest'
  const spriteFrame=ranger?.frame??(growth?growthFrame:knightSet?String(direction):stage?.frame??(response?responseFrame:directional?beat+'-'+direction:frame))
  const authored=!!ranger||growth||!!knightSet||!!stage||response||(directional?pose!=='hurt':frame!=='__BASE')
  if(key==='hero'){this.heroFrame=texture+':'+spriteFrame;this.heroPoseAge=elapsed}
  let image=this.images.get(key)
  if(!image){
   image=this.scene.add.image(x,y,texture,spriteFrame).setOrigin(.5,1)
   this.images.set(key,image)
  }else if(image.texture.key!==texture||image.frame.name!==spriteFrame)image.setTexture(texture,spriteFrame)
  this.drawn.add(key)
  const source=image.frame
  const sourceWidth=source.realWidth,sourceHeight=source.realHeight
  const renderedHeight=ranger?height:growth&&pose==='dead'?height*.59:knightSet==='fall'?height*.41:knightSet==='hurt'&&pose==='dead'?height*.78:stage?.frame==='death'?height*.51:response&&pose==='dead'?(spriteFrame==='death-kneel'?58:33):frame==='fall'?35:height
  const rigged=!ranger&&key==='hero'&&adventurers.includes(name)
  const width=renderedHeight*sourceWidth/sourceHeight
  const heading=Math.cos(direction*Math.PI/4)
  const facing=heading<-.2?-1:1
  const moving=pose==='run'||pose==='walk'
  const cycle=time*(pose==='run'?17:12)
  const step=moving?Math.sin(cycle):0
  const swell=pose==='idle'?Math.sin(time*3)*.6:0
  const stretch=pose==='hurt'?.95:1
  const rise=pose==='cast'?-stroke*7:moving?-Math.abs(step)*2.2:swell
  const lunge=pose==='attack'?facing*stroke*12:pose==='hurt'?-facing*recoil*6:step*1.2
  const angle=pose==='dead'?-facing*fall*77:pose==='attack'?facing*stroke*15:pose==='hurt'?-facing*recoil*12:step*2.1
  const narrow=ranger||stage?1:direction===2||direction===6?.86:direction===0||direction===4?.94:1
  const depth=1+y/2000
  image.setFrame(spriteFrame).setVisible(true).setDepth(depth).setFlipX(!nativeFacing&&facing<0).setAngle(authored?0:angle)
   .setPosition(x+(ranger||stage||knightSet?0:lunge),y+(ranger||stage||knightSet?0:rise)).setDisplaySize(width*narrow,renderedHeight*(ranger||stage?1:stretch)+(ranger||stage?0:Math.abs(step)*.9))
   .setAlpha(pose==='dead'?.72:1)
  if(rigged){
   const mesh=this.mesh.update(source,image.flipX,adventurers.indexOf(name),pose,direction,elapsed,actionDuration,gait)
   this.bodySize={width:width*narrow,height:renderedHeight}
   if(mesh)image.setTexture(mesh.key).setOrigin(.5,.5+.5/meshPadding).setPosition(x,y)
    .setDisplaySize(this.bodySize.width*meshPadding,renderedHeight*meshPadding).setAngle(0)
  }else{
   image.setOrigin(.5,1)
   if(ranger)this.bodySize={width:width*narrow,height:renderedHeight}
  }
 }
}
