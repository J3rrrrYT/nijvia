async function cloud(){
 const box=el('cloud')
 box.textContent='Checking sign-in availability…'
 try{
 const r=await fetch('./api/config',{cache:'no-store'})
 if(!r.ok)throw Error()
 const cfg=await r.json()
 if(!cfg.apiKey)throw Error()
 const base='https://www.gstatic.com/firebasejs/11.10.0/firebase-'
 const [app,auth]=await Promise.all(['app','auth'].map(n=>import(base+'firebase-'+n+'.js')))
 const session=auth.getAuth(app.getApps()[0]||app.initializeApp(cfg))
 await auth.setPersistence(session,auth.browserSessionPersistence)
 await session.authStateReady()
 const user=session.currentUser
 box.replaceChildren()
 const msg=document.createElement('p');box.append(msg)
 function button(label,fn){
 const b=document.createElement('button');b.textContent=label;box.append(b)
 b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){msg.textContent=e.message==='stale'?'Newer progress exists. Reopen Account to review it.':'Could not complete this action. Check credentials, verification and connectivity.'}finally{b.disabled=false}}
 }
 if(!user){
 msg.textContent='Save your course progress across devices.'
 button('Continue with Google',async()=>{await auth.signInWithPopup(session,new auth.GoogleAuthProvider());cloud()})
 const input=type=>{const i=document.createElement('input');i.type=type;i.placeholder=type==='email'?'Email address':'Password';i.setAttribute('aria-label',i.placeholder);box.append(i);return i}
 const email=input('email'),password=input('password')
 button('Sign in',async()=>{await auth.signInWithEmailAndPassword(session,email.value.trim(),password.value);cloud()})
 button('Create account',async()=>{const u=await auth.createUserWithEmailAndPassword(session,email.value.trim(),password.value);await auth.sendEmailVerification(u.user);cloud()})
 button('Reset password',async()=>{await auth.sendPasswordResetEmail(session,email.value.trim());msg.textContent='Check your inbox for reset instructions.'})
 return
 }
 button('Sign out',async()=>{await auth.signOut(session);cloud()})
 await auth.reload(user)
 if(!user.emailVerified){
 msg.textContent='Verify your email, then reopen Account.'
 button('Send verification email',async()=>{await auth.sendEmailVerification(user);msg.textContent='Check your email.'})
 return
 }
 async function api(data){
 const res=await fetch('./api/progress',{method:data?'PUT':'GET',headers:{Authorization:'Bearer '+await user.getIdToken(true),'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined})
 if(!res.ok)throw Error(res.status===409?'stale':'offline')
 return res.json()
 }
 msg.textContent='Loading account…'
 let {revision,progress}=await api()
 function summary(){msg.textContent=user.email+' · '+(progress?'Saved lessons: SQL '+progress.SQL.done.length+', Python '+progress.Python.done.length+'.':'No account save yet.')+' Only completion and lesson position transfer. Code drafts stay on this browser, including after sign-out.'}
 summary()
 button('Save to account',async()=>{
 if(!confirm('Save this browser’s lesson progress to your account? This replaces any existing account save.'))return
 const next={version:1}
 for(const s of ['SQL','Python']){const {index,step,done,started}=state[s];next[s]={index,step,done,started}}
 revision=(await api({revision,progress:next})).revision;progress=next;summary()
 })
 button('Restore progress',()=>{
 if(!progress){msg.textContent='No saved lessons yet.';return}
 if(!confirm('Replace local lesson progress with your account save? Drafts remain local.'))return
 const next={...state}
 for(const s of ['SQL','Python'])next[s]={...progress[s],drafts:state[s].drafts}
 state=validate(next);modal.close();home()
 })
 }catch{if(box.textContent==='Checking sign-in availability…')box.replaceChildren();box.insertAdjacentText('beforeend','Guest mode · Progress saves on this device. Account sync is unavailable.')}
}
