import { sandboxDocument } from './headers.mjs'
import { createHash } from 'node:crypto'
import { build } from 'esbuild'
import { copyFile, mkdir, writeFile, readFile } from 'node:fs/promises'
await mkdir('.build', { recursive: true })
const files = [
  'index.html',
  'style.css',
  'day.png',
  'night.png',
  'LICENSE',
  'MP-LICENSE',
  'micropython.wasm',
  'sql-wasm.wasm',
]
for (const name of files) {
  await copyFile('dist/' + name, '.build/' + name)
}
for (const name of ['dm-sans', 'fraunces', 'jetbrains-mono']) {
  files.push(name + '.woff2')
  const dir = 'node_modules/@fontsource-variable/' + name
  await copyFile(dir + '/files/' + name + '-latin-wght-normal.woff2', '.build/' + name + '.woff2')
  await copyFile(dir + '/LICENSE', '.build/' + name + '-LICENSE.txt')
}
const app = await build({
  define: { SANDBOX_DOCUMENT: JSON.stringify(sandboxDocument) },
  metafile: true,
  entryPoints: ['src/app.mjs'],
  outdir: '.build',
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  legalComments: 'eof',
})
for (const name of ['sql', 'python']) {
  await build({
    entryPoints: ['src/' + name + '-worker.mjs'],
    outfile: '.build/' + name + '.js',
    bundle: true,
    format: 'esm',
    define: { process: 'undefined', 'import.meta.url': 'self.location.href' },
    minify: true,
    external: ['node:*', 'fs', 'path', 'url', 'crypto'],
    legalComments: 'eof',
  })
}

files.push(
  'sql.js',
  'python.js',
  ...Object.keys(app.metafile.outputs).map((file) => file.split('/').pop()),
)
const version = createHash('sha256')
for (const file of files) version.update(await readFile('.build/' + file))
const assets = [
  '/',
  ...files.filter((f) => !['LICENSE', 'MP-LICENSE', 'index.html'].includes(f)).map((f) => '/' + f),
]
const sw = await readFile('dist/offline.js', 'utf8')
await writeFile(
  '.build/offline.js',
  sw
    .replace('ASSET_VERSION', version.digest('hex').slice(0, 16))
    .replace('ASSET_FILES', JSON.stringify(assets)),
)
const licenses = new Set()
const modules = new Set(
  Object.keys(app.metafile.inputs)
    .filter((n) => n.startsWith('node_modules/'))
    .map((n) =>
      n
        .split('/')
        .slice(1, n[13] === '@' ? 3 : 2)
        .join('/'),
    ),
)
for (const name of modules) {
  const directory = 'node_modules/' + name
  const pkg = JSON.parse(await readFile(directory + '/package.json', 'utf8'))
  let terms = ''
  for (const filename of ['LICENSE', 'LICENSE.txt', 'LICENSE.md', 'LICENCE']) {
    try {
      terms = await readFile(directory + '/' + filename, 'utf8')
      break
    } catch {}
  }
  if (!terms && pkg.license === 'Apache-2.0')
    terms = 'See Apache-2.0.txt. Copyright Google LLC and contributors.'
  if (!terms) throw Error('Check licence for ' + name)
  licenses.add(name + ' ' + pkg.version + ' · ' + pkg.license + '\n' + terms)
}
await writeFile('.build/third-party.txt', [...licenses].join('\n\n'))
await copyFile('dist/Apache-2.0.txt', '.build/Apache-2.0.txt')
const { headers } = await import('./headers.mjs')
await writeFile(
  '.build/_headers',
  '/*\n' +
    Object.entries(headers())
      .map(([key, value]) => '  ' + key + ': ' + value)
      .join('\n') +
    '\n',
)
await writeFile('.build/.assetsignore', 'bridge.html\nbridge.js\n')
