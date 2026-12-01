import type { Pose } from './art'

export type HeroPose=Pose|'combo'|'heavy'|'block'|'evade'|'pickup'|'drink'|'revive'
type Joint=[number,number]
type Key=[number,...number[]]
const curves:Partial<Record<HeroPose,Key[]>>={
 attack:[[0,0,0,0,0],[.22,-.16,.15,-.84,.36],[.46,.78,-.45,1,-.55],[.74,.27,.32,.46,-.1],[1,0,0,0,0]],
 combo:[[0,.12,-.04,.24,0],[.24,-.32,.22,.4,-.71],[.46,.85,-.35,-.75,.95],[.72,.4,.18,-.45,.33],[1,0,0,0,0]],
 heavy:[[0,0,0,0,0],[.14,-.48,.36,-1.3,-.61],[.26,.96,-.47,1.55,-.85],[.62,.54,.28,.57,.14],[1,0,0,0,0]],
 cast:[[0,0,0,0,0],[.20,-.23,.15,-.4,-.82],[.48,.38,-.25,.8,-.76],[.76,.10,-.16,.53,-.42],[1,0,0,0,0]],
 hurt:[[0,0,0,0,0],[.23,-.86,.1,-.31,.6],[.58,-.32,.46,-.12,.43],[1,0,0,0,0]],
 block:[[0,0,0,0,0],[.22,-.31,.39,-.3,-1],[.52,-.27,.31,-.22,-.93],[1,0,0,0,0]],
 evade:[[0,0,0,0,0],[.36,-.93,.68,.4,-.30],[.72,-.48,.37,.15,.31],[1,0,0,0,0]],
 pickup:[[0,0,0,0,0],[.36,.43,1.15,.95,.53],[.62,.44,.93,1.05,.5],[1,0,0,0,0]],
 drink:[[0,0,0,0,0],[.32,-.19,-.08,-.89,.10],[.7,-.19,-.08,-.89,.10],[1,0,0,0,0]],
 dead:[[0,0,0,0,0],[.32,-.70,.83,.85,.45],[.72,-.14,1.1,.5,.64],[1,0,0,0,0]],
 revive:[[0,-.3,1.1,.88,.76],[.36,-.19,.88,.5,.18],[.70,.24,.34,.3,.15],[1,0,0,0,0]]
}
const styles=[
 {steps:6.7,stride:.80,reach:1,weight:1.07},
 {steps:7.8,stride:1.05,reach:.80,weight:.83},
 {steps:6.0,stride:.78,reach:1.17,weight:.91},
 {steps:8.4,stride:1.17,reach:1.08,weight:.88},
 {steps:6.2,stride:.86,reach:.95,weight:1.16}
]
const smooth=(t:number)=>t*t*(3-2*t)
export const motionAge=(age:number,pose:HeroPose)=>{
 const cadence=pose==='idle'?12:30
 return Math.floor(age*cadence)/cadence
}

export function heroRig(job:number,pose:HeroPose,direction:number,age:number,duration:number){
 const style=styles[job]??styles[0]
 const facing=Math.cos(direction*Math.PI/4)
 const side=Math.sin(direction*Math.PI/4)
 const cycle=age*style.steps*(pose==='run'?1.33:1)*Math.PI
 let lean=0, crouch=0, weapon=0, offhand=0, stride=0
 const keys=curves[pose]
 if(keys){
  const phase=Math.min(1,age/Math.max(.01,duration))
  const next=keys.findIndex(key=>key[0]>phase)
  if(next>0){
   const a=keys[next-1],b=keys[next]
   const ratio=smooth((phase-a[0])/(b[0]-a[0]))
   const blend=(index:number)=>a[index]+(b[index]-a[index])*ratio
   lean=blend(1);crouch=blend(2);weapon=blend(3);offhand=blend(4)
  }
 }else if(pose==='walk'||pose==='run'){
  stride=Math.sin(cycle)*style.stride*(pose==='run'?1.38:1)
  lean=(pose==='run'?.25:.08)+Math.cos(cycle)*.08
  crouch=Math.abs(Math.sin(cycle))*.30
  weapon=-stride*.47;offhand=stride*.46
 }else{
  const breath=Math.sin(age*2.6)
  lean=breath*.06;crouch=breath*.14;weapon=breath*.07;offhand=breath*.08
 }

 // These joints are expressed in the painted actor's projected coordinates.
 // Near and far feet have separate arcs so the contact foot remains planted.
 const joints:[number,number,number,number,number][]=[
  [.50,.20,lean*facing*.072,crouch*.070,1.1],
  [.50,.47,lean*facing*.043,crouch*.048,1.2],
  [.29,.55,weapon*style.reach*(facing*.066+.028),(-weapon*.052+crouch*.037)*style.weight,1],
  [.71,.53,offhand*(-facing*.061+.025),offhand*.067+crouch*.034,1],
  [.31,.88,stride*(facing*.067+.028),-Math.max(0,stride)*(.064+.015*side),1],
  [.69,.88,-stride*(facing*.067+.028),-Math.max(0,-stride)*(.064-.015*side),1]
 ]
 return (x:number,y:number):Joint=>{
  let dx=0,dy=0,total=.24
  for(const [jx,jy,ex,ey,strength] of joints){
   const distance=((x-jx)*1.07)**2+((y-jy)*1.55)**2
   const w=strength*Math.max(0,1-distance*16)**2
   dx+=ex*w;dy+=ey*w;total+=w
  }
  return [x+dx/total,y+dy/total]
 }
}
