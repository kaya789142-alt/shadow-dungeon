import assert from 'node:assert/strict';
import {bossTell,spellHits,bossSpells,enemyOffset,attackTiming,drawSpell} from '../src/enemy-combat.js';
import {remasteredZones,cemeteryScenery,cemeteryStone} from '../src/map-detail.js';
const def={pattern:0,name:'狼',boss:true,ranged:false}, mob={x:100,y:100,definition:def,hp:100,hurt:0}, hero={x:200,y:100};
let a=bossTell(mob,hero,0,10);assert.equal(bossSpells[a.spell].kind,'circle');assert(spellHits(a,hero));assert(!spellHits(a,{x:300,y:100}));
let b=bossTell(mob,hero,1,20);assert.equal(bossSpells[b.spell].kind,'beam');assert(spellHits(b,hero));assert(!spellHits(b,{x:200,y:150}));assert(!spellHits(b,{x:50,y:100}));
let c=bossTell(mob,hero,2,30);assert.equal(bossSpells[c.spell].kind,'ring');assert(spellHits(c,hero));assert(!spellHits(c,mob));assert(!spellHits(c,{x:400,y:100}));assert(c.end-c.start<a.end-a.start);
const g=new Proxy({}, {get:()=>()=>g});for(const t of [a,b,c]){drawSpell(g,t,t.start+.2);drawSpell(g,{...t,released:t.end},t.end+.1,true)}
mob.definition={...def,boss:false};mob.strikeAngle=0;mob.windup=2;assert(attackTiming(def)>.3);assert(enemyOffset(mob,1.9).x<0);mob.windup=undefined;mob.impact=2.36;assert(enemyOffset(mob,2.18).x>12);assert.equal(enemyOffset(mob,2.5).x,0);
let seed=9;let props=cemeteryScenery(()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296});assert(remasteredZones.includes(3));assert.equal(cemeteryStone(0,535),0);assert(cemeteryStone(700,535)>.5);assert(props.filter(p=>p.name==='tomb').length>12);assert(props.every(p=>p.name==='gate'||Math.abs(p.y-535)>=70));console.log('PASS: three spell geometries, 6 drawing passes, attack phases, cemetery blend and scenery');
