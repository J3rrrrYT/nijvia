import {createCipheriv,createDecipheriv,createHmac,randomBytes} from 'node:crypto'
export function clean(input){
 const out={version:1}
 for(const course of ['SQL','Python']){
  const {started,index,step,done}=input[course]
  const valid=n=>Number.isInteger(n)&&n>=0&&n<12
  if(typeof started!=='boolean'||!valid(index)||![0,1,2].includes(step)||!Array.isArray(done)||done.length>12||!done.every(valid))throw Error('invalid record')
  out[course]={started,index,step,done:[...new Set(done)]}
 }
 return out
}
export function store(repo,token,key,request=fetch){
 if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!token||key.length!==32)throw Error('Invalid server configuration')
 const api='https://api.github.com/repos/'+repo
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'}
 return async(uid,update)=>{
  const id=createHmac('sha256',key).update('nijvia:'+uid).digest('hex')
  const url=api+'/contents/students/'+id+'.bin'
  const meta=await request(api,{headers,redirect:'error'})
  if(!meta.ok||(await meta.json()).private!==true)throw Error('Private repository required')
  const res=await request(url,{headers,redirect:'error'})
  if(!res.ok&&res.status!==404)throw Error('Read failed')
  const existing=res.ok?await res.json():null
  if(!update){
   if(!existing)return {revision:null,progress:null}
   const b=Buffer.from(existing.content,'base64')
   const decipher=createDecipheriv('aes-256-gcm',key,b.subarray(0,12))
   decipher.setAAD(Buffer.from(id));decipher.setAuthTag(b.subarray(12,28))
   return {revision:existing.sha,progress:clean(JSON.parse(Buffer.concat([decipher.update(b.subarray(28)),decipher.final()]).toString()))}
  }
  if((existing?.sha??null)!==update.revision)throw Error('conflict')
  const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv)
  cipher.setAAD(Buffer.from(id))
  const payload=Buffer.concat([cipher.update(JSON.stringify(clean(update.progress))),cipher.final()])
  const content=Buffer.concat([iv,cipher.getAuthTag(),payload]).toString('base64')
  const put=await request(url,{method:'PUT',headers,redirect:'error',body:JSON.stringify({message:'Save lesson progress',content,sha:existing?.sha})})
  if(!put.ok)throw Error(put.status===409?'conflict':'Write failed')
  return {revision:(await put.json()).content.sha}
 }
}
