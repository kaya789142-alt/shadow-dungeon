import test from 'node:test'
import assert from 'node:assert/strict'
import {skillStats,skillTraining,branchProgress,renderSkillTree} from '../src/skill-tree.js'
const skills=[
 {name:'多重箭',effect:'area',mana:9,cooldown:4,power:1.4,range:120},
 {name:'穿透箭',effect:'hit',mana:11,cooldown:5,power:1.8,range:160},
 {name:'寒木箭',effect:'freeze',mana:10,cooldown:6,power:1.2,range:160},
 {name:'林隱',effect:'stealth',mana:12,cooldown:12,power:0,range:0},
 {name:'召喚荊棘狼',effect:'summon',mana:22,cooldown:30,power:0,range:0},
] as any
test('only allowed training consumes the existing exact cost; caps, level, books, safe zone',()=>{
 const ranks=[1,0,0,0,0]
 assert.equal(skillTraining(skills,ranks,0,1,1,true).available,true)
 assert.equal(skillTraining(skills,ranks,0,1,1,true).nextRank,2)
 assert.equal(skillTraining(skills,ranks,1,2,1,true).reason,'等級不足')
 assert.equal(skillTraining(skills,ranks,1,3,0,true).reason,'技能書不足')
 assert.equal(skillTraining(skills,ranks,0,20,10,false).reason,'請回安全區域')
 assert.equal(skillTraining(skills,[5,0,0,0,0],0,20,10,true).reason,'已滿階')
 assert.equal(skillTraining(skills,ranks,6,20,10,true).available,false)
 assert.deepEqual(ranks,[1,0,0,0,0])
 assert.equal(skillTraining(skills,[4,0,0,0,0],0,20,4,true).cost,4)
})
test('branch mastery changes combat calculations, not save shape',()=>{
 const ranks=[3,2,3,3,3]
 assert.equal(branchProgress(skills,ranks,'attack').bonus,0)
 assert.equal(branchProgress(skills,ranks,'control').bonus,.05)
 const next=skillStats(skills,ranks,1,3)
 assert.equal(next.bonus,.05)
 assert.ok(Math.abs(next.damageBoost-1.36*1.05)<1e-10)
 assert.equal(skillStats(skills,[5,5,5,5,5],0).bonus,.1)
 assert.equal(skillStats(skills,ranks,3).mana,11)
 assert.equal(skillStats(skills,[5,5,5,5,5],4).mana,20)
 assert.ok(Math.abs(skillStats(skills,ranks,2).boost-1.36)<1e-10)
 assert.deepEqual(ranks,[3,2,3,3,3])
})
test('tree describes skills and explains why they cannot upgrade',()=>{
 const hero={level:19,skills:[1,1,1,1,1],items:{book:0}}
 const html=renderSkillTree({job:{name:'妖精',skills},hero,village:true,icon:()=>'',skillIcons:[],pets:[['荊棘狼']],button:()=>''})
 for(const label of ['攻擊專精','控制專精','支援專精','多重箭','穿透箭','寒木箭','林隱','召喚荊棘狼','技能書不足','目前','第 2 階','冷卻','冰凍','召喚夥伴'])
  assert.ok(html.includes(label),label)
 assert.equal((html.match(/data-skill-index=/g)||[]).length,5)
 assert.equal((html.match(/ disabled /g)||[]).length,5)
})
