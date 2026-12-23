import { pythonRuntime } from './python.mjs'
self.onmessage = async ({ data: { lesson, query, practice, wasm } }) => {
  const url = URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' }))
  try {
    const engine = await pythonRuntime(url)
    self.postMessage(engine.run(lesson, query, practice))
  } catch (e) {
    self.postMessage({ error: String(e).slice(-700) })
  } finally {
    URL.revokeObjectURL(url)
  }
}
