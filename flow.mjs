import fs from 'node:fs'
import assert from 'node:assert/strict'
const source=['course','learn','cloud','ui'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n')
const mem=new Map()
const localStorage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)}
const node=()=>({style:{},classList:{toggle(){}},querySelectorAll:()=>[],append(){},setAttribute(){},showModal(){},close(){},getContext:()=>({fillRect(){},clearRect(){}})})
function boot(){
 const refs={}
 const get=k=>refs[k]??=node()
 const document={querySelector:get,getElementById:get,body:node(),createElement:node,documentElement:node()}
 const app=Function('localStorage','document','scrollTo',source+';return {choose,home,enter,state,info,nav,render,validate}') (localStorage,document,()=>{})
 return {app,get}
}
let {app,get}=boot()
assert.ok(get('main').innerHTML.indexOf('Start SQL')<get('main').innerHTML.indexOf('Start Python'))
for(const s of ['SQL','Python']){
 for(let i=0;i<3;i++){
 const btn=[node(),node(),node()]
 get('dialog').querySelectorAll=()=>btn
 app.choose(s);btn[i].onclick()
 assert.equal(app.state[s].index,i*4)
 assert.equal(app.state[s].done.length,0)
 for(let j=i*4;j<i*4+4;j++){
 app.state[s].index=j;app.render()
 assert.match(get('main').innerHTML,/Quick check/)
 }
 app.nav(1);get('textarea').value=s+' draft';get('textarea').oninput();app.home()
 }
}
const replay=boot()
for(const s of ['SQL','Python']){
 replay.app.enter(s)
 assert.equal(replay.get('textarea').value,s+' draft')
}
assert.throws(()=>app.validate({version:1}))
console.log('Level routing, 24 checks, draft persistence and validation passed')
replay.app.home()
replay.app.state.SQL.index=0
replay.app.state.SQL.step=0
replay.app.enter('SQL')
assert.doesNotMatch(replay.get('main').innerHTML,/← Skills|← Previous/)
assert.doesNotMatch(source,/Pause scene|Play scene/)
