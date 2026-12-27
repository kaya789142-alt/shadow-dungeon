export const remasteredZones:number[]
export function mapOffset(zone:number,width?:number,height?:number):{x:number;y:number}
export function campClearing(x:number,y:number):number
export function campScenery(random:()=>number):{name:string;x:number;y:number;size:number;collision:number;flip?:boolean;layer?:boolean}[]

export function cemeteryStone(x:number,y:number):number
export function cemeteryScenery(random:()=>number):ReturnType<typeof campScenery>
