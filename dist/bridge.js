// An opaque origin with no account, cookies, network or IndexedDB access.
window.addEventListener('message',function receive(event){
 if(event.source!==parent)return
 window.removeEventListener('message',receive)
 const {script,...task}=event.data
 const port=event.ports[0]
 const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
 const worker=new Worker(url,{type:'module'})
 const done=value=>{
 worker.terminate();URL.revokeObjectURL(url);clearTimeout(limit)
 port.postMessage(value);port.close()
 }
 const limit=setTimeout(()=>done({error:'Time limit reached. Check the stopping condition.'}),5000)
 worker.onmessage=e=>{
 try{
 const value=e.data
 if(JSON.stringify(value).length>64000)throw Error()
 done(value)
 }catch{done({error:'Keep output small.'})}
 }
 worker.onerror=()=>done({error:'The exercise could not run. Check browser permissions.'})
 worker.postMessage(task,[task.wasm])
})
