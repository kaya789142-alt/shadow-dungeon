import assert from 'node:assert/strict'
import {chromium,devices} from 'playwright'

const browser=await chromium.launch({executablePath:process.env.SHADOW_CHROMIUM})
const key='shadow-dungeon.v1'
const directions=[['d'],['d','s'],['s'],['a','s'],['a'],['a','w'],['w'],['d','w']]
try{
 for(let job=0;job<5;job++){
  const context=await browser.newContext(devices['iPad Pro 11 landscape'])
  try{
   const page=await context.newPage()
   const errors=[]
   page.on('pageerror',error=>errors.push(error.message))
   const button=name=>page.getByRole('button',{name,exact:true})
   const motion=(pose,direction)=>page.waitForFunction(({pose,direction})=>{
    const game=document.querySelector('#game')
    return game.dataset.motion===pose&&(direction===undefined||game.dataset.facing===String(direction))
   },{pose,direction})
   await page.goto(process.env.SHADOW_TEST_URL??'http://localhost:5173/')
   await button('開始冒險').tap()
   await page.getByLabel('角色名稱').fill('重製角色 '+job)
   await page.locator('[data-action="job:'+job+'"]').tap()
   await button('進入燼燈村').tap()
   await motion('idle')
   for(const [direction,keys] of directions.entries()){
    for(const k of keys)await page.keyboard.down(k)
    await motion('walk',direction)
    await page.keyboard.down('Shift')
    await motion('run',direction)
    await page.keyboard.up('Shift')
    for(const k of keys)await page.keyboard.up(k)
   }
   await button('暗影地下城首頁').tap()
   await page.evaluate(key=>{
    const hero=JSON.parse(localStorage.getItem(key))
    Object.assign(hero,{zone:1,x:218,y:535,level:19,gold:481,hp:310,mp:99})
    hero.skills=hero.skills.map(()=>1)
    for(const gear of hero.bag.splice(0))hero.worn[gear.slot]=gear
    localStorage.setItem(key,JSON.stringify(hero))
   },key)
   await page.reload()
   await button('繼續冒險').tap()
   await motion('idle')
   const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
   assert.equal(saved.gold,481)
   assert.equal(saved.job,job)
   assert.match(await page.locator('#game').getAttribute('data-kit'),/(^|,)3(,|$)/)
   await page.locator('[data-action="cast:'+([2,3,3,1,1][job])+'"]').tap()
   await motion('cast')
   await motion('idle')
   await button('普通攻擊').tap()
   await motion('attack')
   if(process.env.SHADOW_EVIDENCE_DIR)await page.screenshot({path:process.env.SHADOW_EVIDENCE_DIR+'/job-'+job+'.png',scale:'css'})
   assert.deepEqual(errors,[])
   console.log('職業 '+job+' 通過八方向行走、跑步、攻擊、施法及角色讀檔')
  }finally{await context.close()}
 }
}finally{await browser.close()}
