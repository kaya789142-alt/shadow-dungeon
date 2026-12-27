// Deterministic telegraphs and hit tests share the same geometry.
export const bossSpells=[
 {name:'幽影落雷',color:0xa899ff,kind:'circle'},
 {name:'裂魂光束',color:0xe8a2ff,kind:'beam'},
 {name:'亡魂震波',color:0x75cddd,kind:'ring'}
];
export function bossTell(mob,hero,phase,clock){
 const spell=((mob.definition.pattern||0)+(mob.spellCount||0))%bossSpells.length;
 mob.spellCount=(mob.spellCount||0)+1;
 const kind=bossSpells[spell].kind,duration=1.48-phase*.14;
 return {spell,phase,start:clock,end:clock+duration,x:kind==='circle'?hero.x:mob.x,y:kind==='circle'?hero.y:mob.y,angle:Math.atan2(hero.y-mob.y,hero.x-mob.x),radius:kind==='circle'?63+phase*12:kind==='ring'?160+phase*12:0,length:275+phase*15,half:24+phase*5,inner:52};
}
export function spellHits(t,p){
 const dx=p.x-t.x,dy=p.y-t.y,r=Math.hypot(dx,dy),k=bossSpells[t.spell].kind;
 if(k==='circle')return r<=t.radius;
 if(k==='ring')return r>=t.inner&&r<=t.radius;
 const c=Math.cos(t.angle),s=Math.sin(t.angle),along=dx*c+dy*s,side=-dx*s+dy*c;
 return along>=0&&along<=t.length&&Math.abs(side)<=t.half;
}
function beamCorners(t){const c=Math.cos(t.angle),s=Math.sin(t.angle),x=t.x,y=t.y,h=t.half,l=t.length;return [{x:x-s*h,y:y+c*h},{x:x+c*l-s*h,y:y+s*l+c*h},{x:x+c*l+s*h,y:y+s*l-c*h},{x:x+s*h,y:y-c*h}]}
function circle(g,x,y,r,color,alpha){g.lineStyle(2,color,alpha).strokeCircle(x,y,r)}
export function drawSpell(g,t,clock,release=false){
 const spec=bossSpells[t.spell],{color,kind}=spec;
 const p=Math.max(0,Math.min(1,release?(clock-t.released)/.48:(clock-t.start)/(t.end-t.start)));
 const a=release?1-p:.66+.25*p;
 if(kind==='beam'){
  const v=beamCorners(t);g.fillStyle(color,(release?.35:.13)*a).fillPoints(v,true).lineStyle(2,color,a).strokePoints(v,true);
  const c=Math.cos(t.angle),s=Math.sin(t.angle);
  g.lineStyle(release?7:2,release?0xf9edff:color,a).lineBetween(t.x,t.y,t.x+c*t.length,t.y+s*t.length);
  for(let i=1;i<=4;i++){const f=i/5,q=t.x+c*t.length*f,r=t.y+s*t.length*f;g.lineStyle(1,color,.65*a).lineBetween(q-s*t.half,r+c*t.half,q+s*t.half,r-c*t.half)}
 }else{
  if(kind==='circle')g.fillStyle(color,(release?.29:.12)*a).fillCircle(t.x,t.y,t.radius);
  else g.lineStyle(t.radius-t.inner,color,(release?.29:.12)*a).strokeCircle(t.x,t.y,(t.radius+t.inner)/2);
  circle(g,t.x,t.y,t.radius,color,a);if(kind==='ring')circle(g,t.x,t.y,t.inner,color,a);
  const r=kind==='ring'?t.inner+(t.radius-t.inner)*p:t.radius*(release?.5+.5*p:1-.68*p);
  circle(g,t.x,t.y,r,release?0xf6efff:color,a*.88);
  for(let i=0;i<12;i++){const n=i*Math.PI/6,dx=Math.cos(n),dy=Math.sin(n);g.lineStyle(2,color,a).lineBetween(t.x+dx*(t.radius-7),t.y+dy*(t.radius-7),t.x+dx*t.radius,t.y+dy*t.radius)}
  if(release&&kind==='circle')for(let i=0;i<5;i++){const dx=(i-2)*13;g.lineStyle(2,color,a*.82).lineBetween(t.x+dx*.25,t.y-85*(1-p),t.x+dx,t.y)}
 }
}
export function attackTiming(def){return def.ranged?.52:/狼|獸|蛛|蛾|飛蜥/.test(def.name)?.35:.46}
export function enemyOffset(mob,clock){
 if(mob.hp<=0||mob.hurt>clock)return {x:0,y:0};
 const angle=mob.strikeAngle??mob.tell?.angle??0;
 if(mob.windup!==undefined){const p=Math.max(0,Math.min(1,1-(mob.windup-clock)/attackTiming(mob.definition)));const k=-Math.sin(p*Math.PI/2)*(mob.definition.ranged?4:9);return {x:Math.cos(angle)*k,y:Math.sin(angle)*k}}
 if((mob.impact||0)>clock){const p=Math.max(0,Math.min(1,1-(mob.impact-clock)/.36));const k=Math.sin(p*Math.PI)* (mob.definition.ranged||mob.definition.boss?7:22);return {x:Math.cos(angle)*k,y:Math.sin(angle)*k}}
 return {x:0,y:0}
}
export function enemyAttackPoint(mob,reach){const angle=mob.strikeAngle??0;return {x:mob.x+Math.cos(angle)*reach*.8,y:mob.y+Math.sin(angle)*reach*.8}}
