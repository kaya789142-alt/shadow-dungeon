import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
const code=await readFile(process.argv[2]||'dist/sw.js','utf8')
const load=hostname=>{
 const listeners=new Map()
 let skipped=0,claimed=0,cacheCalls=0
 const self={
  location:{hostname},
  registration:{scope:'https://'+hostname+'/'},
  addEventListener(type,handler){listeners.set(type,handler)},
  skipWaiting(){skipped++;return Promise.resolve()},
  clients:{claim(){claimed++;return Promise.resolve()}}
 }
 const caches={keys(){cacheCalls++;throw Error('unexpected hosted cache access')}}
 runInNewContext(code,{self,caches,URL,Set})
 return {listeners,get skip(){return skipped},get claim(){return claimed},get cacheCalls(){return cacheCalls}}
}
const hosted=load('shadow-dungeon-v6-ultra-test.turfychrysanthemum128.chatgpt.site')
assert.equal(hosted.listeners.has('fetch'),false,'hosted navigation must bypass the service worker')
for(const type of ['install','activate']){
 let pending
 hosted.listeners.get(type)({waitUntil(promise){pending=promise}})
 await pending
}
assert.equal(hosted.skip,1)
assert.equal(hosted.claim,1)
assert.equal(hosted.cacheCalls,0)
let identity
hosted.listeners.get('message')({data:'shadow-build',ports:[{postMessage(value){identity=value}}]})
const expected=JSON.parse(await readFile('dist/release.json','utf8'))
assert.equal(identity.version,expected.version)
assert.equal(identity.id,expected.id)
const regular=load('kaya789142-alt.github.io')
assert.equal(regular.listeners.has('fetch'),true,'non-hosted site retains offline behavior')
console.log('PASS: hosted worker no fetch interceptor; immediate activate; release handshake; no cache mutation; regular host retains PWA.')
