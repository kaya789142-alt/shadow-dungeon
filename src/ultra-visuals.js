// V6.0 original battle presentation. Render-only; never changes Drop or save state.
const pools = new WeakMap()
const cell = {red:9, blue:10}
const extra = {book:2, shard:3}
export function preloadBattleArt(scene, base) {
  scene.load.spritesheet('ultra-loot', base + 'art-ultra/loot.webp', {frameWidth:256, frameHeight:256})
  scene.load.spritesheet('ultra-items', base + 'art-v30/items.webp', {frameWidth:192, frameHeight:192})
}
export function renderBattleLoot(scene, graphics, drops, hero, gearName, materialNames, qualityColors, rangerTexture) {
  let pool = pools.get(scene)
  if (!pool) { pool = new Map(); pools.set(scene, pool) }
  const camera = scene.cameras.main, zoom = camera.zoom
  const cx = camera.scrollX+camera.width/2, cy = camera.scrollY+camera.height/2
  const candidates = drops.filter(d => Math.abs(d.x-cx)<camera.width/zoom/2+45 && Math.abs(d.y-cy)<camera.height/zoom/2+45)
  const shown = new Set(candidates.sort((a,b)=>(b.gear?.grade??-1)-(a.gear?.grade??-1)).slice(0,64))
  for (const [drop, entry] of pool) if (!shown.has(drop)) {
    entry.sprites.forEach(sprite=>sprite.destroy()); entry.label.destroy(); pool.delete(drop)
  }
  const occupied = []
  for (const drop of shown) {
    const gear = drop.gear, material = drop.material
    const color = gear ? qualityColors[gear.grade] : '#f4d19b'
    const forms = []
    if (gear) {
      const ranger = (gear.job===1 || (hero.job===1 && gear.slot!==0)) && rangerTexture(gear.slot,gear.grade)
      const usable = ranger && scene.textures.exists(ranger)
      forms.push({texture:usable?ranger:'sample-equipment',frame:usable?'__BASE':String(gear.slot),size:30})
    }
    if (material) {
      forms.push(material in cell
        ? {texture:'ultra-items',frame:cell[material],size:26}
        : {texture:'ultra-loot',frame:extra[material]??1,size:27})
    }
    if (drop.gold>0) forms.push({texture:'ultra-loot',frame:0,size:forms.length?21:29})
    if (!forms.length) continue
    let entry = pool.get(drop)
    if (!entry) {
      const label = scene.add.text(0,0,'',{fontFamily:'"Noto Sans TC Variable", "Noto Sans TC", sans-serif',fontSize:'11px',fontStyle:'bold',stroke:'#100e0c',strokeThickness:3,padding:{x:3,y:1}})
        .setResolution(2).setScale(.5).setOrigin(.5,1).setDepth(2.3)
      entry={sprites:[],label}; pool.set(drop,entry)
    }
    while(entry.sprites.length>forms.length) entry.sprites.pop().destroy()
    forms.forEach((form,index)=>{
      let sprite=entry.sprites[index]
      if (!sprite) {sprite=scene.add.image(drop.x,drop.y,form.texture,form.frame).setOrigin(.5,.84);entry.sprites.push(sprite)}
      else if(sprite.texture.key!==form.texture||String(sprite.frame.name)!==String(form.frame))sprite.setTexture(form.texture,form.frame)
      const ratio=sprite.frame.realWidth/sprite.frame.realHeight, size=form.size
      sprite.setPosition(drop.x+(index-(forms.length-1)/2)*15,drop.y+index*3)
        .setDisplaySize(size*Math.min(1,ratio),size*Math.min(1,1/ratio)).setDepth(1+drop.y/2000-.00025+index*.00002)
    })
    const near = Math.hypot(hero.x-drop.x,hero.y-drop.y)<220
    const caption=gear?gearName(gear):material?materialNames[material]:drop.gold+' 金幣'
    const show = near && (gear||material||drop.gold>0) && Math.hypot(hero.x-drop.x,hero.y-22-drop.y)>36 && !occupied.some(p=>Math.abs(p.x-drop.x)<95&&Math.abs(p.y-drop.y)<27)
    if (show) occupied.push(drop)
    if(entry.label.text!==caption)entry.label.setText(caption)
    if(entry.label.style.color!==color)entry.label.setColor(color)
    entry.label.setPosition(drop.x,drop.y-27).setVisible(!!show)
    // Keep soft contact shadow and a subdued rarity halo, not colored item blocks.
    graphics.fillStyle(0x090d0b,.48).fillEllipse(drop.x,drop.y+1,forms.length>1?44:26,10)
    if(gear&&gear.grade>=2) {
      const hue=parseInt(color.slice(1),16)
      graphics.fillStyle(hue,.15).fillEllipse(drop.x,drop.y+1,34,12)
      graphics.lineStyle(1,hue,.64).strokeEllipse(drop.x,drop.y+1,33,12)
    }
  }
}
// Native ranger frames contain all body parts and a bow, so inventory icons must not be layered over them.
export function isIntegratedRangerFrame(texture) {
 return texture==='ranger-gait'||texture==='ranger-actions'
}
// Use one complete original outfit illustration when six visible pieces agree.
// Rings, necklaces and belts are shown in their slots, not pasted onto the illustration.
export function rangerPortrait(worn) {
 const slots=[0,2,3,4,5,6]
 if (!slots.every(slot=>worn[slot]) || Boolean(worn[1])) return null
 const grade=worn[0].grade>=2?1:0
 return slots.every(slot=>(worn[slot].grade>=2?1:0)===grade)?grade:null
}
