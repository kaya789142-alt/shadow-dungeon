import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium,devices} from 'playwright'

const folder=process.env.SHADOW_EVIDENCE_DIR
if(folder)await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.SHADOW_CHROMIUM})
const formal='shadow-dungeon.v1'
const archive='shadow-dungeon.character.verification'
const sample='shadow-dungeon.showcase-v6.v1'
try{
 const context=await browser.newContext({
  ...devices['iPad Pro 11 landscape'],
  ...(folder?{recordVideo:{dir:folder,size:{width:1194,height:834}}}:{})
 })
 await context.addInitScript(({formal,archive,sample})=>{
  for(const key of [formal,archive])if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({name:'正式版保留',gold:97486}))
  // Restore only the QA sample, after pagehide has saved the previous run.
  const next=sessionStorage.getItem('showcase-qa-next')
  if(next){localStorage.setItem(sample,next);sessionStorage.removeItem('showcase-qa-next')}
 },{formal,archive,sample})
 const page=await context.newPage()
 const failed=[]
 page.on('pageerror',error=>failed.push(error.message))
 page.on('response',response=>{if(!response.ok()&&response.url().includes('art-showcase'))failed.push(response.url())})
 const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),sample)
 const button=(name)=>page.getByRole('button',{name,exact:true})
 const shot=async name=>{if(folder)await page.screenshot({path:folder+'/'+name+'.png',scale:'css'})}
 await page.goto(process.env.SHADOW_TEST_URL??'http://localhost:5173/')
 await button('妖精森林試玩').tap()
 const dialog=page.getByRole('dialog',{name:'裝備欄'})
 await dialog.waitFor()
 await page.locator('.ranger-kit-portrait[data-set="0"]').waitFor({state:'visible'})
 await page.waitForFunction(()=>document.querySelector('.ranger-kit-portrait')?.naturalWidth>0)
 await shot('woodland')
 await dialog.getByRole('button',{name:'換上月鋼巡弓'}).tap()
 assert.equal(Object.values((await read()).worn).filter(gear=>gear.grade===2).length,6)
 await page.locator('.ranger-kit-portrait[data-set="1"]').waitFor({state:'visible'})
 await page.waitForFunction(()=>document.querySelector('.ranger-kit-portrait')?.naturalWidth>0)
 await shot('moonsteel')
 await dialog.locator('[data-action="doll-slot:2"]').tap()
 await dialog.getByRole('button',{name:'卸除',exact:true}).tap()
 await dialog.locator('.ranger-reference').waitFor({state:'visible'})
 assert.equal(await dialog.locator('.ranger-doll img').count(),1)
 assert.equal(await dialog.locator('.ranger-wear-stack').count(),0)
 await dialog.getByRole('button',{name:'換上月鋼巡弓'}).tap()
 await dialog.locator('.ranger-kit-portrait[data-set="1"]').waitFor({state:'visible'})
 await page.keyboard.press('Escape')
 // Keep the manual-loot test independent of the default-on automatic pickup.
 if((await read()).pickup.enabled)await button('切換自動拾取').tap()
 assert.equal((await read()).pickup.enabled,false)
 const game=page.locator('#game')
 const angles=[['d'],['d','s'],['s'],['a','s'],['a'],['a','w'],['w'],['d','w']]
 // Each direction starts from the same reserved clearing. Do not let earlier
 // directions move the next test into a tree; never bypass production collision.
 const checkpoint=await read()
 assert.equal(checkpoint.zone,1)
 assert.equal(checkpoint.pickup.enabled,false)
 const reset=async(x,y)=>{
  await page.evaluate(({checkpoint,x,y})=>{
   sessionStorage.setItem('showcase-qa-next',JSON.stringify({...checkpoint,x,y}))
  },{checkpoint,x,y})
  await page.reload()
  await button('繼續冒險').tap()
  await game.waitFor({state:'visible'})
  assert.equal((await read()).pickup.enabled,false)
 }
 for(const [direction,keys] of angles.entries()){
  await reset(280,543)
  try{
   for(const k of keys)await page.keyboard.down(k)
   for(const frame of [direction*2,direction*2+1]){
    await page.waitForFunction(({direction,frame})=>{
     const d=document.querySelector('#game').dataset
     return d.pose==='ranger-gait:'+frame&&d.facing===String(direction)&&['walk','run'].includes(d.motion)
    },{direction,frame})
    console.log('QA gait direction='+direction+' frame='+frame)
   }
   assert.equal(await game.getAttribute('data-wear-layers'),'0')
   if(direction===7)await shot('trail')
  }catch(error){
   console.error('gait failure',direction,await page.evaluate(key=>({dataset:{...document.querySelector('#game').dataset},focus:document.activeElement?.tagName,saved:((h)=>({x:h?.x,y:h?.y,hp:h?.hp}))(JSON.parse(localStorage.getItem(key)))}),sample))
   await shot('gait-fail-'+direction)
   throw error
  }finally{
   for(const k of keys)await page.keyboard.up(k)
  }
 }
 // Keep the combat/loot test independent of movement, with the original sample.
 await reset(checkpoint.x,checkpoint.y)
 await page.keyboard.press('4')
 await page.waitForFunction(()=>/^ranger-actions:[567]$/.test(document.querySelector('#game').dataset.pose))
 await page.waitForFunction(()=>document.querySelector('#game').dataset.motion==='idle')
 await button('普通攻擊').tap()
 await page.waitForFunction(()=>document.querySelector('#game').dataset.pose==='ranger-actions:3')
 await shot('release')
 await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).stats.kill>0,sample)
 const before=(await read()).gold
 await button('拾取戰利品').tap()
 await page.waitForFunction(({key,before})=>JSON.parse(localStorage.getItem(key)).gold>before,{key:sample,before})
 await shot('loot')
 const fps=await page.evaluate(()=>new Promise(resolve=>{
  const start=performance.now()
  let count=0
  const sample=now=>{
   if(now-start>=2500){resolve(Math.round(count*1000/(now-start)));return}
   count++;requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
 }))
 assert.equal(await game.getAttribute('data-kit'),'')
 assert.equal(await game.getAttribute('data-wear-layers'),'0')
 assert.ok((await read()).worn[0], 'Bow remains equipped in saved test character')
 await page.reload()
 const local=await page.evaluate(({sample,formal,archive})=>[sample,formal,archive].map(key=>JSON.parse(localStorage.getItem(key))),{sample,formal,archive})
 assert.equal(local[0].job,1)
 assert.ok(local[0].gold>before)
 for(const record of local.slice(1))assert.deepEqual(record,{name:'正式版保留',gold:97486})
 assert.deepEqual(failed,[])
 console.log('兩套六件裝備、八方向 16 格、施法、放箭、擊殺、手動拾取、重新讀檔與正式角色隔離通過。橫向 Chromium 短測 '+fps+' FPS。')
 await context.close()
}finally{await browser.close()}
