import assert from 'node:assert/strict'
import { chromium, devices } from 'playwright'

const browser=await chromium.launch({executablePath:process.env.SHADOW_CHROMIUM})
const key='shadow-dungeon.v1'
const directions=[['d'],['d','s'],['s'],['a','s'],['a'],['a','w'],['w'],['d','w']]
try{
 const page=await browser.newPage(devices['iPad Pro 11 landscape'])
 const failures=[]
 page.on('pageerror',error=>failures.push(error.message))
 const loaded=new Set()
 page.on('response',response=>{
  if(response.ok()&&response.url().includes('/art-remaster/'))loaded.add(response.url().split('/').at(-1))
 })
 const button=name=>page.getByRole('button',{name,exact:true})
 const save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
 const shot=async name=>{
  if(process.env.SHADOW_EVIDENCE_DIR)await page.screenshot({path:process.env.SHADOW_EVIDENCE_DIR+'/'+name+'.png',scale:'css'})
 }
 await page.goto(process.env.SHADOW_TEST_URL??'http://localhost:5173/')
 await button('開始冒險').tap()
 await page.getByLabel('角色名稱').fill('重製騎士')
 await button('進入燼燈村').tap()
 const loadScene=async(zone,x,y)=>{
  await button('暗影地下城首頁').tap()
  await page.evaluate(({key,zone,x,y})=>{
   const hero=JSON.parse(localStorage.getItem(key))
   Object.assign(hero,{zone,x,y,level:19,gold:484,hp:660})
   hero.skills[2]=1
   if(!hero.worn[0])hero.worn[0]=hero.bag.shift()
   localStorage.setItem(key,JSON.stringify(hero))
  },{key,zone,x,y})
  await page.reload()
  await button('繼續冒險').tap()
  await page.waitForFunction(()=>!!document.querySelector('#game').dataset.pose)
 }
 await loadScene(0,675,555)
 assert.equal((await save()).gold,484)
 assert.equal(loaded.size,30)
 await shot('village')
 for(const [direction,keys] of directions.entries()){
  await page.keyboard.down('Shift')
  for(const k of keys)await page.keyboard.down(k)
  await page.waitForFunction(value=>document.querySelector('#game').dataset.pose==='remaster-run:'+value,direction)
  await page.waitForFunction(value=>document.querySelector('#game').dataset.pose==='remaster-sprint:'+value,direction)
  for(const k of keys)await page.keyboard.up(k)
  await page.keyboard.up('Shift')
 }
 await page.keyboard.press('3')
 await page.waitForFunction(()=>document.querySelector('#game').dataset.pose?.startsWith('remaster-cast:'))
 assert.match(await page.locator('#game').getAttribute('data-kit'),/(^|,)0(,|$)/)
 await shot('cast')
 await loadScene(1,945,551)
 await shot('bridge')
 await page.keyboard.press('d',{delay:1350})
 await button('暗影地下城首頁').tap()
 assert.ok((await save()).x>1100,'should be able to traverse the new wooden bridge')
 await button('繼續冒險').tap()
 await loadScene(1,218,535)
 await button('切換自動練功').tap()
 await page.waitForFunction(()=>document.querySelector('#game').dataset.pose?.includes(':attack-'))
 await shot('combat')
 await page.waitForFunction(key=>!!JSON.parse(localStorage.getItem(key)).stats.kill,key)
 assert.deepEqual(failures,[])
 console.log('30 個重製資源、舊角色金幣、八方向雙跑格、施法與武器疊圖、過橋及擊殺通過')
}finally{await browser.close()}
