import init from '../dist/sql-wasm.js'
import { runSQL } from './sql.mjs'
self.onmessage = async ({ data: { query, lesson, practice, wasm } }) => {
  try {
    const SQL = await init({ wasmBinary: new Uint8Array(wasm) })
    self.postMessage(runSQL(SQL, lesson, query, practice))
  } catch (e) {
    self.postMessage({ error: String(e.message).slice(0, 500) })
  }
}
