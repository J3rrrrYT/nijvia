import './build.mjs'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
await mkdir('.guest', { recursive: true })
const names = [
  'style.css',
  'app.js',
  'sql.js',
  'python.js',
  'sql-wasm.wasm',
  'micropython.wasm',
  'day.png',
  'night.png',
  'LICENSE',
  'MP-LICENSE',
  'third-party.txt',
  'Apache-2.0.txt',
]
for (const font of ['dm-sans', 'fraunces', 'jetbrains-mono'])
  names.push(font + '.woff2', font + '-LICENSE.txt')
for (const name of names) await copyFile('.build/' + name, '.guest/' + name)
const html = await readFile('.build/index.html', 'utf8')
await writeFile(
  '.guest/index.html',
  html.replace('<html lang="en">', '<html lang="en" data-host="guest">'),
)
