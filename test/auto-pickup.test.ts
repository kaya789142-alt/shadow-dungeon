import test from 'node:test'
import assert from 'node:assert/strict'
import {canCollect, collectDrop, defaultPickup} from '../src/inventory.ts'
test('auto pickup takes gold and items, honors filters and prevents repeat collection',()=>{
 const drop:any={x:20,y:10,gold:27,material:'book',gear:{uid:'g',slot:3,grade:2}}
 const hero:any={zone:1,gold:10,items:{book:0},itemAcquiredAt:{},bag:[],drops:{1:[drop]},pickup:{...defaultPickup,groups:[...defaultPickup.groups]}}
 assert.equal(defaultPickup.enabled,true)
 assert.equal(defaultPickup.range,300)
 assert.equal(canCollect(hero,drop,true),true)
 const result=collectDrop(hero,drop,true)
 assert.equal(result.gold,27);assert.equal(result.material,'book');assert.equal(result.gear?.uid,'g')
 assert.equal(hero.gold,37);assert.equal(hero.items.book,1);assert.equal(hero.bag.length,1);assert.equal(hero.drops[1].length,0)
 collectDrop(hero,drop,true);assert.equal(hero.gold,37);assert.equal(hero.items.book,1)
})
test('full bag leaves equipment on ground while gold and materials are recovered',()=>{
 const drop:any={x:0,y:0,gold:21,material:'red',gear:{uid:'kept',slot:3,grade:1}}
 const hero:any={zone:1,gold:0,items:{red:0},itemAcquiredAt:{},bag:Array.from({length:60},(_,i)=>({uid:String(i)})),drops:{1:[drop]},pickup:{...defaultPickup,groups:[...defaultPickup.groups]}}
 const result=collectDrop(hero,drop,true)
 assert.equal(result.full,true);assert.equal(hero.gold,21);assert.equal(hero.items.red,1);assert.equal(hero.bag.length,60)
 assert.equal(hero.drops[1][0].gear.uid,'kept');assert.equal(canCollect(hero,drop,true),false)
})
