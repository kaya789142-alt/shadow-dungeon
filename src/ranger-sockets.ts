import { meleeContact } from './animation.ts'

type Mount=[x:number,y:number,angle:number]
// Walk pairs share the same feet baseline and retain the grip on alternating arms.
const steps:Mount[][]=[
 [[.52,.52,69],[.55,.54,66]], [[.52,.55,62],[.57,.55,58]],
 [[.39,.60,36],[.40,.58,38]], [[.36,.55,-57],[.39,.56,-60]],
 [[.46,.53,-70],[.44,.54,-70]], [[.43,.53,-65],[.44,.54,-66]],
 [[.66,.57,45],[.65,.54,49]], [[.66,.53,66],[.65,.55,63]]
]
const action:Mount[]=[
 [.53,.52,66],[.68,.35,5],[.72,.33,3],[.73,.34,4],
 [.52,.52,66],[.50,.55,67],[.48,.56,68],[.52,.53,67],
 [.51,.52,66],[.45,.55,63],[.44,.62,67],[.50,.67,69],
 [.47,.60,67],[.48,.71,69],[.52,.78,84],[.52,.87,88]
]
export const rangerRelease=meleeContact
export const rangerReleaseFrame=3
export function rangerBowMount(texture:string,frame:number,direction:number):Mount{
 if(texture==='ranger-gait')return steps[direction][frame%2]
 const [x,y,angle]=action[frame]??action[4]
 return direction>=3&&direction<=5?[1-x,y,-angle]:[x,y,angle]
}
