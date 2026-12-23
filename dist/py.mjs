import {loadMicroPython} from './micropython.mjs'
self.onmessage=async({data:{query,expected}})=>{
 let log=''
 try{
 const mp=await loadMicroPython({linebuffer:true,stdout:s=>{if(log.length<5000)log+=s.slice(0,5000)+'\n'}})
 mp.runPython(query)
 postMessage({log,pass:log.trim()===expected.trim()})
 }catch(e){postMessage({error:String(e)})}
}
