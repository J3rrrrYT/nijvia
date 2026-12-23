import fs from 'node:fs'
import assert from 'node:assert/strict'
import init from './dist/sql-wasm.js'
import {loadMicroPython} from './dist/micropython.mjs'
const {rows,courses}=Function(fs.readFileSync('dist/course.js','utf8')+';return {rows,courses}')()
let output
const run=Function('importScripts','initSqlJs','postMessage',fs.readFileSync('dist/engine.js','utf8')+';return onmessage')(()=>{},init,x=>output=x)
for(let m of courses.SQL){
await run({data:{rows,query:m[2],solution:m[5]}})
assert.ok(output.values?.length,m[0]+output.error)
await run({data:{rows,query:m[5],solution:m[5]}})
assert.ok(output.pass)
assert.ok(output.values.length)
}
let log=''
const mp=await loadMicroPython({linebuffer:true,stdout:s=>log+=s+'\n'})
for(let m of courses.Python){
mp.runPython(m[2]);log=''
mp.runPython(m[5])
assert.equal(log.trim(),m[6])
}
console.log('24 examples and answers passed')
