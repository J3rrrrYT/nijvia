importScripts('sql-wasm.js')
const ready=initSqlJs()
onmessage=async({data:{query,rows,solution,ordered}})=>{
 try{
 const SQL=await ready, db=new SQL.Database()
 db.run('CREATE TABLE cargo(id INTEGER PRIMARY KEY, item TEXT, port TEXT, coins INTEGER)')
 for(const row of rows)db.run('INSERT INTO cargo VALUES(?,?,?,?)',row)
 db.run("CREATE TABLE ports(port TEXT, country TEXT);INSERT INTO ports VALUES ('Coral','India'),('Mist','Japan'),('Reef','Italy')")
 db.run('PRAGMA query_only=ON')
 function read(q){
 if(!/^(select|with)\b/i.test(q.trim())||q.replace(/;\s*$/,'').includes(';'))throw Error('Run one SELECT statement at a time.')
 const s=db.prepare(q), columns=s.getColumnNames(), values=[]
 while(s.step()){
 if(values.length>=100)throw Error('Try a smaller result using LIMIT 100.')
 values.push(s.get())
 }
 s.free()
 return {columns,values}
 }
 const target=read(solution),result=read(query)
 function key(data){let a=data.values.map(r=>JSON.stringify(r));return JSON.stringify([data.columns.length,ordered?a:a.sort()])}
 postMessage({...result,pass:key(result)===key(target)})
 db.close()
 }catch(e){postMessage({error:e.message})}
}
