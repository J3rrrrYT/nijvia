import {store} from './storage.mjs'
import {randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
const files=new Map()
let privateFlag=true
const records=store('owner/data','test',randomBytes(32),async(url,opt)=>{
 if(!url.includes('/contents/'))return Response.json({private:privateFlag})
 if(opt.method==='PUT'){
 const f={sha:'abc',content:JSON.parse(opt.body).content}
 files.set(url,f);return Response.json({content:f})
 }
 return files.has(url)?Response.json(files.get(url)):new Response(null,{status:404})
})
const track={index:3,step:1,done:[1,2],started:true,drafts:{secret:'ignore'}}
const data={progress:{SQL:track,Python:track,email:'ignore'},revision:null}
await records('one',data)
assert.deepEqual((await records('one')).progress.SQL.done,[1,2])
assert.equal((await records('two')).progress,null)
assert.ok(!JSON.stringify(await records('one')).includes('ignore'))
await assert.rejects(records('one',data),/conflict/)
privateFlag=false
await assert.rejects(records('one'),/Private/)
console.log('Mock private storage checks passed')
