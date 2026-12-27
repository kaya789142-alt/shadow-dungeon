import test from 'node:test'
import assert from 'node:assert/strict'
import {markMonsterDrop,isExpiredDrop,pruneGroundDrops,persistentGroundDrops,MONSTER_DROP_LIFETIME} from '../src/loot-lifetime.js'
import {collectDrop,canCollect,defaultPickup} from '../src/inventory.ts'
test('monster drops expire at exactly ten minutes; chest and old unidentified ground items are not deleted',()=>{
 const now=1_000_000
 const a=markMonsterDrop({x:10,y:20,gold:11},now),b=markMonsterDrop({x:20,y:30,gold:17},now+1),chest={x:5,y:2,gold:20}
 const drops={1:[a,chest],2:[b]}
 assert.equal(MONSTER_DROP_LIFETIME,600000)
 assert.equal(isExpiredDrop(a,now+599999),false)
 assert.equal(pruneGroundDrops(drops,now+599999),0)
 assert.equal(pruneGroundDrops(drops,now+600000),1)
 assert.deepEqual(drops[1],[chest]);assert.deepEqual(drops[2],[b])
 assert.equal(pruneGroundDrops(drops,now+600001),1)
})
test('offline, return to title and saved snapshots remove only transient monster drops',()=>{
 const drop=markMonsterDrop({x:20,y:10,gold:27,material:'book'},1000)
 const chest={x:5,y:5,gold:17}
 const drops={1:[drop,chest]}
 assert.deepEqual(persistentGroundDrops(drops),{1:[chest]})
 assert.equal(drops[1].length,2)
 assert.equal(pruneGroundDrops(drops,1001,true),1)
 assert.deepEqual(drops[1],[chest])
})
test('expired monster item is not collectable even at manual pickup time',()=>{
 const drop=markMonsterDrop({x:20,y:10,gold:27,material:'book'},Date.now()-600001)
 const hero:any={zone:1,gold:10,items:{book:0},itemAcquiredAt:{},bag:[],drops:{1:[drop]},pickup:{...defaultPickup}}
 assert.equal(canCollect(hero,drop,true),false)
 assert.equal(collectDrop(hero,drop).gold,0)
 assert.equal(hero.gold,10);assert.equal(hero.items.book,0)
})
