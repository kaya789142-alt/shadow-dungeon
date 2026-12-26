import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium,devices} from 'playwright'
const folder=process.env.SHADOW_EVIDENCE_DIR
if(folder)await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.SHADOW_CHROMIUM})
const sample='shadow-dungeon.showcase-v6.v1'
try{
 const page=await browser.newPage(devices['iPad Pro 11 landscape'])
 const errors=[],loaded=new Set()
 page.on('pageerror',error=>errors.push(error.message))
 page.on('response',r=>{if(r.ok()&&r.url().includes('/art-remaster/'))loaded.add(r.url().split('/').at(-1))})
 const button=name=>page.getByRole('button',{name,exact:true})
 await page.goto(process.env.SHADOW_TEST_URL??'http://localhost:5173/')
 await button('妖精森林試玩').tap()
 await page.getByRole('dialog',{name:'裝備欄'}).waitFor()
 await page.keyboard.press('Escape')
 for(const [name,zone,x,y] of [['boundary',1,218,535],['bridge',1,945,551],['village',0,774,555]]){
  await button('暗影地下城首頁').tap()
  await page.evaluate(({sample,zone,x,y})=>{
   const hero=JSON.parse(localStorage.getItem(sample))
   Object.assign(hero,{zone,x,y,level:6})
   localStorage.setItem(sample,JSON.stringify(hero))
  },{sample,zone,x,y})
  await page.reload()
  await button('繼續冒險').tap()
  await page.waitForFunction(()=>!!document.querySelector('#game').dataset.pose)
  if(name==='boundary')await page.waitForFunction(()=>Number(document.querySelector('#game').dataset.maps)>=2)
  await page.waitForTimeout(500)
  if(folder)await page.screenshot({path:folder+'/visual-'+name+'.png',scale:'css'})
 }
 for(const asset of ['bridge.webp','oak-variant.webp'])assert.ok(loaded.has(asset),asset+' actually loaded')
 assert.deepEqual(errors,[])
 console.log('原創橋與橡樹載入、三固定地點渲染截圖及錯誤檢查通過。Chromium 模擬 iPad，非實機。')
}finally{await browser.close()}
