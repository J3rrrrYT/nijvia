import {build} from 'esbuild'
import {copyFile, mkdir, writeFile} from 'node:fs/promises'
await mkdir('.build',{recursive:true})
for(const name of ['index.html','style.css','day.png','night.png','LICENSE','MP-LICENSE','micropython.wasm','sql-wasm.wasm','bridge.html','bridge.js']){
 await copyFile('dist/'+name,'.build/'+name)
}
for(const name of ['dm-sans','fraunces','jetbrains-mono']){
 const dir='node_modules/@fontsource-variable/'+name
 await copyFile(dir+'/files/'+name+'-latin-wght-normal.woff2','.build/'+name+'.woff2')
 await copyFile(dir+'/LICENSE','.build/'+name+'-LICENSE.txt')
}
await build({entryPoints:['src/app.mjs'],outdir:'.build',bundle:true,splitting:true,format:'esm',minify:true,legalComments:'eof'})
for(const name of ['sql','python']){
 await build({entryPoints:['src/'+name+'-worker.mjs'],outfile:'.build/'+name+'.js',bundle:true,format:'esm',define:{process:'undefined','import.meta.url':'self.location.href'},minify:true,external:['node:*','fs','path','url','crypto'],legalComments:'eof'})
}
