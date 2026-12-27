export const SKILL_CAP=5
export const branches=[
 {id:'attack',name:'攻擊專精',description:'攻擊技能傷害',color:'#d8a568'},
 {id:'control',name:'控制專精',description:'控制技能傷害',color:'#86c6e4'},
 {id:'support',name:'支援專精',description:'支援技能魔力消耗',color:'#9bc88c'}
]
export function skillBranch(effect){
 return effect==='freeze'?'control':['hit','area','dash'].includes(effect)?'attack':'support'
}
export function branchProgress(skills,ranks,branch){
 const members=skills.map((skill,index)=>({skill,index})).filter(({skill})=>skillBranch(skill.effect)===branch)
 const min=members.length?Math.min(...members.map(({index})=>ranks[index]||0)):0
 return {members,min,bonus:min>=5?.10:min>=3?.05:0,total:members.reduce((sum,{index})=>sum+(ranks[index]||0),0)}
}
export function skillTraining(skills,ranks,index,level,books,safe){
 const rank=ranks[index]
 if(!Number.isInteger(index)||!skills[index]||!Number.isInteger(rank)||rank<0||rank>SKILL_CAP)
  return {rank:0,cost:0,required:0,available:false,reason:'無效技能',nextRank:0}
 const cost=Math.max(1,rank),required=1+index*2
 const reason=rank===SKILL_CAP?'已滿階':!safe?'請回安全區域':level<required?'等級不足':books<cost?'技能書不足':''
 return {rank,cost,required,available:!reason,reason,nextRank:Math.min(SKILL_CAP,rank+1)}
}
export function skillStats(skills,ranks,index,rankOverride){
 const skill=skills[index], rank=rankOverride??ranks[index],branch=skillBranch(skill.effect)
 const projected=ranks.slice();projected[index]=rank
 const {bonus}=branchProgress(skills,projected,branch)
 const boost=1+(Math.max(rank,1)-1)*.18
 return {boost,damageBoost:boost*(branch==='support'?1:1+bonus),mana:branch==='support'?Math.max(1,Math.round(skill.mana*(1-bonus))):skill.mana,cooldown:skill.cooldown,bonus}
}
const effectLabels={hit:'單體攻擊',area:'範圍攻擊',heal:'治療',shield:'減傷護盾',freeze:'攻擊並冰凍',dash:'突進打擊',stealth:'短暫隱身',summon:'召喚夥伴'}
const explanation={
 hit:'鎖定範圍內的單一敵人並造成傷害。',
 area:'對範圍內多個敵人造成傷害，適合清理怪群。',
 freeze:'對單一敵人造成傷害並使其短暫冰凍，創造拉開距離的機會。',
 dash:'突進至目標附近並造成傷害。',
 heal:'立即恢復自身生命，最高不超過生命上限。',
 shield:'在持續時間內減輕受到的傷害。',
 stealth:'短暫隱身並解除目前鎖定；主動攻擊會解除隱身。',
 summon:'召喚夥伴協助作戰，期間結束後消失。'
}
function effectValue(skill,stats,pets){
 const boost=stats.boost
 if(skill.effect==='heal')return '恢復生命 '+Math.round(skill.power*boost*100)+'%'
 if(skill.effect==='shield')return '減傷 '+Math.round(skill.power*100)+'% · '+(5*boost).toFixed(1)+' 秒'
 if(skill.effect==='stealth')return '隱身 '+(5*boost).toFixed(1)+' 秒'
 if(skill.effect==='summon')return (pets[skill.power]?.[0]||'夥伴')+' · '+Math.round(52*boost)+' 秒'
 return '傷害 ×'+(skill.power*stats.damageBoost).toFixed(2)+(skill.effect==='freeze'?' · 冰凍 '+(2.1*boost).toFixed(1)+' 秒':'')
}
export function renderSkillTree({job,hero,village,icon,skillIcons,pets,button}){
 const ranks=hero.skills,learned=ranks.filter(r=>r>0).length,points=ranks.reduce((a,b)=>a+b,0)
 const perk=(branch,bonus)=>branch==='support'?'魔力消耗 −'+Math.round(bonus*100)+'%':'技能傷害 +'+Math.round(bonus*100)+'%'
 return `<div class="skill-tree-v2"><div class="st-overview"><div><strong>${job.name} · 技能專精</strong><span>等級 ${hero.level}　已習得 ${learned}/${job.skills.length}　階級 ${points}/${job.skills.length*SKILL_CAP}</span></div><div class="st-books"><span>技能書 <b>${hero.items.book}</b> 本</span>${village?button('books','購買技能書'):''}</div></div><div class="st-rule">${village?'安全區域，可學習及升級':'戰鬥區域，僅供查看'} · 同分支全技能達 3 / 5 階解鎖專精</div><div class="st-branches">${branches.map(branch=>{
 const p=branchProgress(job.skills,ranks,branch.id)
 if(!p.members.length)return ''
 return `<section class="st-branch" style="--branch:${branch.color}"><header class="st-branch-head"><h3>${branch.name}</h3><span class="st-perk ${p.bonus?'active':''}">${perk(branch.id,p.bonus)}</span><div class="st-milestones"><span class="${p.min>=3?'achieved':''}">3 階 · ${perk(branch.id,.05)}</span><span class="${p.min>=5?'achieved':''}">5 階 · ${perk(branch.id,.10)}</span></div><progress value="${p.total}" max="${p.members.length*5}" aria-label="${branch.name}進度"></progress></header><div class="st-nodes">${p.members.map(({skill,index})=>{
 const t=skillTraining(job.skills,ranks,index,hero.level,hero.items.book,village)
 const now=skillStats(job.skills,ranks,index),next=skillStats(job.skills,ranks,index,t.nextRank)
 const status=t.rank===5?'MAX':t.available?'可'+(t.rank?'升級':'學習'):t.reason
 return `<article class="st-node ${t.available?'available':t.rank?'learned':'locked'}" data-skill-index="${index}"><header class="st-node-head"><div class="st-icon" data-skill-icon="${index}">${icon(skillIcons[index],24)}</div><div><strong>${skill.name}</strong><small>鍵位 ${index+1} · ${effectLabels[skill.effect]}</small></div><b class="st-rank">${t.rank}/5</b></header><div class="st-pips" aria-label="目前 ${t.rank} 階">${Array.from({length:5},(_,i)=>`<i class="${i<t.rank?'filled':''}"></i>`).join('')}</div><p class="st-desc">${explanation[skill.effect]}</p><div class="st-stats"><div><small>目前</small><b>${t.rank?effectValue(skill,now,pets):'尚未學習'}</b></div>${t.rank<5?`<div class="st-next"><small>第 ${t.nextRank} 階</small><b>${effectValue(skill,next,pets)}</b></div>`:''}</div><div class="st-meta">${t.rank?now.mana:next.mana} 魔力 · ${skill.cooldown} 秒冷卻${['hit','area','freeze','dash'].includes(skill.effect)?' · 範圍 '+skill.range:''}${t.rank>0&&next.mana!==now.mana?' · 下一階 '+next.mana+' 魔力':''}</div>${t.rank<5?`<div class="st-require">需求 Lv.${t.required} · 技能書 ${t.cost} 本</div><button type="button" class="button ${t.available?'primary':''} st-learn" data-action="learn:${index}" ${t.available?'':'disabled'} aria-label="${t.available?(t.rank?'升級':'學習')+skill.name:t.reason}">${t.available?(t.rank?'升級':'學習')+' · '+t.cost+' 書':status}</button>`:'<div class="st-max">已達最高階級</div>'}</article>`
 }).join('')}</div></section>`
 }).join('')}</div></div>`
}
