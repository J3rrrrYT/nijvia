import {sandboxDocument} from './headers.mjs'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {copyFile, mkdir, writeFile,readFile} from 'node:fs/promises'
await mkdir('.build',{recursive:true})
const files=['index.html','style.css','day.png','night.png','LICENSE','MP-LICENSE','micropython.wasm','sql-wasm.wasm']
for(const name of files){
 await copyFile('dist/'+name,'.build/'+name)
}
for(const name of ['dm-sans','fraunces','jetbrains-mono']){
 files.push(name+'.woff2')
 const dir='node_modules/@fontsource-variable/'+name
 await copyFile(dir+'/files/'+name+'-latin-wght-normal.woff2','.build/'+name+'.woff2')
 await copyFile(dir+'/LICENSE','.build/'+name+'-LICENSE.txt')
}
const app=await build({define:{SANDBOX_DOCUMENT:JSON.stringify(sandboxDocument)},metafile:true,entryPoints:['src/app.mjs'],outdir:'.build',bundle:true,splitting:true,format:'esm',minify:true,legalComments:'eof'})
for(const name of ['sql','python']){
 await build({entryPoints:['src/'+name+'-worker.mjs'],outfile:'.build/'+name+'.js',bundle:true,format:'esm',define:{process:'undefined','import.meta.url':'self.location.href'},minify:true,external:['node:*','fs','path','url','crypto'],legalComments:'eof'})
}

files.push('sql.js','python.js',...Object.keys(app.metafile.outputs).map(file=>file.split('/').pop()))
const version=createHash('sha256')
for(const file of files)version.update(await readFile('.build/'+file))
const assets=['/',...files.filter(f=>!['LICENSE','MP-LICENSE','index.html'].includes(f)).map(f=>'/'+f)]
const sw=await readFile('dist/offline.js','utf8')
await writeFile('.build/offline.js',sw.replace('ASSET_VERSION',version.digest('hex').slice(0,16)).replace('ASSET_FILES',JSON.stringify(assets)))
