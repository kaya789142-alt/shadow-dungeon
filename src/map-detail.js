// Shared deterministic scenery and blend weights for adjacent world tiles.
export const remasteredZones=[0,1,2,3];
export const mapOffset=(zone,width=1500,height=1024)=>({x:(zone%8)*width,y:(zone<8?1:0)*height});
const smooth=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t)};
export const campClearing=(x,y)=>smooth((1-Math.hypot((x-819)/365,(y-532)/215))*3.2)*.58;
export function campScenery(random){
 const objects=[
  {name:'gate',x:115,y:540,size:107,collision:0,layer:true},
  {name:'gate',x:1380,y:535,size:105,collision:0,flip:true,layer:true},
  {name:'gate',x:1154,y:752,size:87,collision:0,layer:true},
  {name:'watchpost',x:534,y:402,size:178,collision:34,layer:true},
  {name:'stall',x:626,y:445,size:118,collision:19,layer:true},
  {name:'stall',x:717,y:409,size:128,collision:19,flip:true,layer:true},
  {name:'stall',x:789,y:652,size:123,collision:19,layer:true},
  {name:'stall',x:888,y:647,size:115,collision:19,flip:true,layer:true},
  {name:'stall',x:996,y:437,size:137,collision:19,layer:true},
  {name:'watchpost',x:1110,y:670,size:155,collision:29,flip:true,layer:true},
  {name:'rocks',x:1318,y:868,size:54,collision:13,layer:true},
  {name:'rocks',x:1438,y:884,size:62,collision:13,flip:true,layer:true}
 ];
 const reserved=[[115,540],[1380,535],[1072,362],[1154,752],[1382,848],[760,535],[1200,590]];
 for(let i=0;i<285;i++){
  const x=60+random()*1380,y=56+random()*912;
  if(Math.abs(y-535)<76||Math.abs(x-760)<66||reserved.some(p=>Math.hypot(x-p[0],y-p[1])<72)||objects.some(p=>Math.hypot(x-p.x,y-p.y)<(p.size>110?69:45)))continue;
  const clearing=campClearing(x,y)>.12;
  const tree=!clearing&&random()<.68;
  const name=tree?(random()<.48?'fir':random()<.48?'beech':'oak-variant'):random()<.48?'ferns':random()<.64?'rocks':'fallen';
  const size=tree?112+random()*78:name==='ferns'?32+random()*19:38+random()*32;
  objects.push({name,x,y,size,collision:tree?12+size*.048:name==='ferns'?0:12,layer:name!=='ferns',flip:random()>.5});
 }
 return objects;
}

export const cemeteryStone=(x,y)=>smooth(x/240)*Math.max(.48*smooth((1-Math.hypot((x-825)/560,(y-535)/360))*2),.94*smooth((40-Math.abs(y-535))/33));
export function cemeteryScenery(random){
 const objects=[{name:'gate',x:115,y:540,size:108,collision:0,layer:true},{name:'gate',x:1380,y:535,size:105,collision:0,layer:true},{name:'gate',x:1154,y:752,size:87,collision:0,layer:true},{name:'tomb',x:825,y:402,size:100,collision:18,layer:true}];
 for(let i=0;i<320;i++){
  const x=54+random()*1392,y=65+random()*900;
  if(Math.abs(y-535)<70||Math.abs(x-760)<64||[[115,540],[1380,535],[1072,362],[1154,752],[1382,848],[1200,590]].some(p=>Math.hypot(x-p[0],y-p[1])<65)||objects.some(p=>Math.hypot(x-p.x,y-p.y)<(p.size>100?74:45)))continue;
  const edge=smooth(x/280); const grave=random()<.64*edge; const tree=!grave&&random()<.49;
  const name=grave?'tomb':tree?(random()<.5?'fir':'beech'):random()<.62?'rocks':'ferns';
  const size=grave?52+random()*34:tree?105+random()*70:name==='rocks'?36+random()*29:28+random()*14;
  objects.push({name,x,y,size,collision:grave?12:tree?18:name==='rocks'?11:0,layer:name!=='ferns',flip:random()>.5});
 }
 return objects;
}
