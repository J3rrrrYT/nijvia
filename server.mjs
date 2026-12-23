import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {store} from './storage.mjs'
const env=process.env
const config=JSON.parse(env.FIREBASE_WEB_CONFIG)
const {apiKey,authDomain,projectId,appId}=config
if(!apiKey||!projectId||!authDomain||!appId)throw Error('Missing Firebase web app settings')
const records=store(env.DATA_REPO,env.DATA_TOKEN,Buffer.from(env.PROGRESS_KEY,'base64'))
const mime={js:'text/javascript',mjs:'text/javascript',css:'text/css',html:'text/html',wasm:'application/wasm',png:'image/png'}
createServer(async(req,res)=>{
 function json(status,body){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
 try{
 const path=new URL(req.url,'http://localhost').pathname
 if(path==='/api/config')return json(200,{apiKey,authDomain,projectId,appId})
 if(path==='/api/progress'){
  const auth=req.headers.authorization
  if(!auth?.startsWith('Bearer ')||!['GET','PUT'].includes(req.method))return json(401,{})
  // Firebase validates the ID token against the configured project's key.
  const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:auth.slice(7)})})
  if(!r.ok)return json(401,{})
  const user=(await r.json()).users?.[0]
  if(!user?.localId||!user.emailVerified||user.disabled)return json(403,{})
  let update
  if(req.method==='PUT'){
   let body=''
   for await(const part of req){body+=part;if(body.length>4096)return json(413,{})}
   update=JSON.parse(body)
   if(!update?.progress)return json(400,{})
  }
  return json(200,await records(user.localId,update))
 }
 const file=path==='/'?'index.html':path.slice(1)
 if(!/^[a-zA-Z0-9_-]+\.(html|js|css|mjs|wasm|png)$/.test(file))return json(404,{})
 const bytes=await readFile(new URL('./dist/'+file,import.meta.url))
 res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]});res.end(bytes)
 }catch(err){json(err.message==='conflict'?409:503,{})}
}).listen(Number(env.PORT||8080))
