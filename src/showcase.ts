export const showcaseGearSlots=[0,2,3,4,5,6] as const

export const rangerSets=['woodland','moonsteel'] as const
export const rangerGearNames=['弓','頭盔','盔甲','手套','靴子','披風'] as const
export const rangerTexture=(slot:number,grade:number)=>{
 const index=showcaseGearSlots.findIndex(value=>value===slot)
 return index<0?undefined:'ranger-'+rangerSets[grade>=2?1:0]+'-'+index
}
export const rangerArt=(key:string)=>import.meta.env.BASE_URL+'art-showcase/'+key+'.webp'
export const rangerAtlases=['ranger-gait','ranger-actions'] as const
