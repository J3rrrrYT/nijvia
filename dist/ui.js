const el=id=>document.getElementById(id),main=document.querySelector('main'),modal=document.querySelector('dialog')
const esc=x=>String(x??'NULL').replaceAll('&','&amp;').replaceAll('<','&lt;')
const key='nijvia-student-1',levels=['Beginner','Intermediate','Pro'],steps=['Introduction','Example','Practice']
const fresh=()=>({index:0,step:0,done:[],drafts:{},started:false})
let state={version:1,dark:true,SQL:fresh(),Python:fresh()},skill=null,w,timer,stored=true
function validate(s){
 if(s?.version!==1||typeof s.dark!=='boolean')throw Error()
 for(const name of ['SQL','Python']){
 const a=s[name],integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<max
 if(!integer(a.index,12)||!integer(a.step,3)||typeof a.started!=='boolean'||!Array.isArray(a.done)||!a.done.every(n=>integer(n,12))||new Set(a.done).size!==a.done.length||!a.drafts||typeof a.drafts!=='object'||Array.isArray(a.drafts)||!Object.entries(a.drafts).every(([k,v])=>/^(?:[0-9]|1[01])-[12]$/.test(k)&&typeof v==='string'&&v.length<=12000))throw Error()
 }
 return s
}
try{const v=localStorage.getItem(key);if(v)state=validate(JSON.parse(v))}catch{stored=false}
function save(){
 try{if(!stored)throw Error();localStorage.setItem(key,JSON.stringify(state));el('saved').textContent='✓ Saved in this browser'}catch{el('saved').className='warning';el('saved').textContent='Storage unavailable · Export before leaving'}
}
function paint(){document.body.classList.toggle('dark',state.dark);el('theme').textContent=state.dark?'☼':'☾'}
function backup(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='Nijvia-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
el('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 try{
 if(file.size>1500000)throw Error()
 const next=validate(JSON.parse(await file.text()))
 if(confirm('Replace both course records with this backup? Only import your own work. Review code before running it.')){state=next;stored=true;paint();home()}
 }catch{alert('Invalid Nijvia backup. Your progress is unchanged.')}
}
function stop(){w?.terminate();clearTimeout(timer)}
function bar(a){return '<progress aria-label="Course completion" max="12" value="'+a.done.length+'"></progress><span>'+Math.round(a.done.length*100/12)+'% · '+a.done.length+'/12</span>'}
function home(){
 stop();skill=null;save();el('top').innerHTML='<button onclick="info()">Account</button>'
 main.innerHTML='<div class="hero intro"><small>Nijvia / Learning journeys</small><h1>What do you<br>want to master?</h1><p>Choose a skill and start at your own level.</p></div>'+catalogue()
 main.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>{const s=b.dataset.course;state[s].started?enter(s):choose(s)})
 main.querySelectorAll('[data-change]').forEach(b=>b.onclick=()=>choose(b.dataset.change))
 animate()
}
function info(){dialog('Your account','<div id=cloud></div><details><summary>Browser storage and backup</summary><p>Lessons, last step and code drafts save automatically in this browser. Other people using this browser profile can see them.</p><p>Before changing computers, clearing site data or leaving private browsing, export a backup. Import it on the next device. Only run code you trust.</p><button class=cta onclick="backup()">Export progress</button> <button id=restore>Import backup</button></details>');el("restore").onclick=()=>{modal.close();el("file").click()};cloud()}
function enter(s){skill=s;state[s].started=true;render()}
function journey(){
 const a=state[skill]
 dialog(skill+' journey',courses[skill].map(([t],n)=>(n%4?'':'<small>'+levels[n>>2]+'</small>')+'<button class="entry '+(a.index===n?'active':'')+'" onclick="jump('+n+')">'+(a.done.includes(n)?'✓ ':'')+(n+1)+'. '+t+'</button>').join(''))
}
function jump(n){modal.close();const a=state[skill];if(a.index!==n){a.index=n;a.step=0}render()}
function nav(delta){
 const a=state[skill];let n=a.index*3+a.step+delta
 if(n<0||n>35)return home()
 a.index=Math.floor(n/3);a.step=n%3;render()
}
function grid(cols,data,lit=[]){return '<table>'+[cols,...data].map((r,i)=>'<tr>'+r.map((c,k)=>'<td class="'+(lit.includes(cols[k])?'lit':'')+'">'+(i?'':'<b>')+esc(c)+(i?'':'</b>')+'</td>').join('')+'</tr>').join('')+'</table>'}
function header(){
 const a=state[skill]
 el('top').innerHTML='<button onclick="journey()">Lessons ☷</button>'+bar(a)
}
function source(){
 const a=state[skill]
 el('view').innerHTML=skill==='SQL'?'<h3>cargo</h3>'+grid(['id','item','port','coins'],rows,a.index===1?['item']:[])+(a.index===7?'<h3>ports</h3>'+grid(['port','country'],[['Coral','India'],['Mist','Japan'],['Reef','Italy']]):''):'<h3>Python console</h3><p>Run code to see its output. Each run starts with a clean workspace.</p><small>MicroPython · browser runtime</small>'
}
function lesson(){return courses[skill][state[skill].index]}
function hint(){const m=lesson();dialog('A little help','<p>'+esc(m[3])+'</p><details><summary>Show one solution</summary><pre>'+esc(m[5])+'</pre></details>')}
function render(){
 stop();save();header()
 const a=state[skill],i=a.index,j=a.step,m=lesson(),id=i+'-'+j
 main.innerHTML='<div class=hero><small>'+skill+' / '+levels[i>>2]+' / Lesson '+String(i+1).padStart(2,'0')+'</small><h1>'+m[0]+'.</h1><p>'+esc(m[[1,3,4][j]])+'</p></div><div class=pair><section class=panel>'+(j?'<div class=row><h3>'+skill+' editor</h3><button onclick="hint()">☼ Hint</button></div><div class=editor><pre id=nums></pre><textarea maxlength=12000 spellcheck=false aria-label="Code editor" placeholder="Write your answer here…"></textarea></div><div class=controls><button id=run class=cta onclick="run()">▶　Run '+(skill==='SQL'?'query':'code')+'</button><small>⌘ / Ctrl + Enter</small><button id=reset>Reset</button></div>':'<small>Step 1 of 3 · Quick theory</small><h2 style="margin:14px 0">How it works</h2><p>'+esc(topics[skill][i])+'</p><pre>'+esc(m[2])+'</pre>'+quiz())+'</section><section class=panel><div id=feedback role=status></div><div id=view></div></section></div><div class="row nav">'+(!i&&!j?'<span></span>':'<button onclick="nav(-1)">← Previous</button>')+' <b>'+steps[j]+' · '+(j+1)+' / 3</b><button id=next class=cta onclick="nav(1)">'+(j===0?'Try example':j===1?'Practise':i===11?'Finish':'Next lesson')+' →</button></div>'
 source();el('next').disabled=j===2&&!a.done.includes(i)
 if(j){
 const q=document.querySelector('textarea')
 q.value=a.drafts[id]??(j===1?m[2]:'')
 function lines(){el('nums').textContent=q.value.split('\n').map((_,k)=>k+1).join('\n')}
 lines()
 q.onscroll=()=>el('nums').scrollTop=q.scrollTop; q.oninput=()=>{a.drafts[id]=q.value;lines();save()}
 q.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}else if(e.key==='Tab'&&!e.shiftKey&&skill==='Python'){e.preventDefault();q.setRangeText('    ',q.selectionStart,q.selectionEnd,'end');q.oninput()}}
 el('reset').onclick=()=>{delete a.drafts[id];render()}
 }
 scrollTo(0,0)
}
function run(){
 if(el('run').disabled)return
 const a=state[skill],i=a.index,m=lesson(),sql=skill==='SQL',query=document.querySelector('textarea').value
 if(!query.trim()){el('feedback').textContent='Write a first line or open Hint.';return}
 el('run').disabled=true;el('feedback').textContent='Running…'
 w=sql?new Worker('engine.js'):new Worker('py.mjs',{type:'module'})
 function finish({error,pass,columns,values,log}){
 stop();el('run').disabled=false
 const result=el('feedback')
 if(error){result.textContent=error+' · '+m[3];source();return}
 el('view').innerHTML='<div class=row><h3>Result</h3><button onclick="source()">'+(sql?'View tables':'Console')+'</button></div>'+(sql?grid(columns,values):'<pre>'+esc(log||'(no output)')+'</pre>')
 if(a.step===1){result.textContent='Example run. Change a value or move on to practice.';return}
 if(pass){
 if(!a.done.includes(i))a.done.push(i)
 save();header();el('next').disabled=false
 result.textContent=a.done.length===12?'✓ All 12 lessons complete!':'✓ Your output matches. Lesson complete.'
 }else result.textContent=sql?'Check the requested columns, rows and order. '+m[3]:'Compare your output with the expected result: '+m[6]
 }
 w.onmessage=e=>finish(e.data);w.onerror=()=>finish({error:'Could not load the runtime. Reload and try again.'})
 timer=setTimeout(()=>finish({error:'Time limit reached. Check your loop or query.'}),6500)
 w.postMessage({query,rows,solution:m[5],ordered:[3,9,11].includes(i),expected:m[6]})
}
const cat=document.querySelector('canvas'),ctx=cat.getContext('2d')
// Pixel sprite with fixed body proportions and jointed front paw.
function draw(direction=0,reach=0){
 const palette={x:'#492c24',o:'#ed8c38',a:'#ffb858',w:'#ffefcc',p:'#ed897a'}
 const sprite=[
 '.....x.......x....',
 '.....xx.....xx....',
 '.....xoxxxxxox....',
 '.....xpaaoaapx....',
 '....xoooaoaooox...',
 '....xaoooooooax...',
 '....xawwwwwwwax...',
 '....xwwwpwwwwwx...',
 '.....xwwxwwwwx....',
 '......xwwwxxx.....',
 '.....xoaawwwox....',
 '....xooaawwwox....',
 '...xoooawwwwox....',
 '...xoooawwwwox....',
 '...xaaooawwwox....',
 '...xooooxwwxox....',
 '....xwwwxwwxwx....',
 '.....xxxxxxxx.....']
 ctx.clearRect(0,0,26,22)
 function block(x,y,w,h,c){ctx.fillStyle=palette[c];ctx.fillRect(x,y,w,h)}
 for(const [x,y] of [[0,11],[0,12],[1,13],[1,14],[2,15],[3,16],[4,16],[5,16]])block(x+2,y+2,2,2,'a')
 sprite.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='.')block(x+4,y+2,1,1,c)}))
 for(const x of [10,15])block(x+direction,7,1,2,'x')
 if(reach){
 const side=direction<0?-1:1
 for(let n=0;n<6;n++)block((side<0?9:17)+side*n,14-Math.round(n*reach/6),2,2,'o')
 block(side<0?3:22,14-reach,3,2,'w')
 }
}
document.onpointermove=e=>{
 const r=cat.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 const near=Math.hypot(x,y)<72
 draw(near?Math.sign(x):0,near?Math.min(6,Math.max(1,Math.round(3-y/8))):0)
}
document.documentElement.onpointerleave=()=>draw()
draw();paint();home()
function dialog(title,html){el('heading').textContent=title;el('contents').innerHTML=html;modal.showModal()}
