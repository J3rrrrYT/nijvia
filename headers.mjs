import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
const bridgeScript = readFileSync(new URL('./dist/bridge.js', import.meta.url), 'utf8').replaceAll(
  '\r\n',
  '\n',
)
const digest = createHash('sha256').update(bridgeScript).digest('base64')
const trusted = "'sha256-" + digest + "' 'wasm-unsafe-eval'"
export const sandboxDocument = readFileSync(new URL('./dist/bridge.html', import.meta.url), 'utf8')
  .replace("'self' blob:", trusted + ' blob:')
  .replace('<script src="/bridge.js"></script>', () => '<script>' + bridgeScript + '</script>')
export function headers() {
  return {
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self' " +
      trusted +
      " https://apis.google.com; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self' https://*.firebaseapp.com https://accounts.google.com; connect-src 'self' blob: https://*.googleapis.com https://*.firebaseapp.com; base-uri 'none'; object-src 'none'; frame-ancestors 'none'",
  }
}
