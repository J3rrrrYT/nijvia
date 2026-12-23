const engines = {}
async function asset(name, binary) {
  const r = await fetch('/' + name)
  if (!r.ok) throw Error('Runtime unavailable')
  return binary ? r.arrayBuffer() : r.text()
}
export async function run(skill, lesson, query, practice) {
  if (!query.trim() || query.length > 12000) return { error: 'Write between 1 and 12,000 characters.' }
  const sql = skill === 'SQL'
  let script, wasm
  try {
    ;[script, wasm] = await (engines[skill] ??= Promise.all([
      asset(sql ? 'sql.js' : 'python.js'),
      asset(sql ? 'sql-wasm.wasm' : 'micropython.wasm', true),
    ]))
  } catch {
    delete engines[skill]
    return { error: 'Reconnect to download this runtime.' }
  }
  return new Promise((resolve) => {
    const frame = document.createElement('iframe'),
      channel = new MessageChannel()
    frame.hidden = true
    frame.setAttribute('sandbox', 'allow-scripts')
    frame.srcdoc = SANDBOX_DOCUMENT
    function done(data) {
      clearTimeout(limit)
      frame.remove()
      channel.port1.close()
      resolve(data)
    }
    const limit = setTimeout(() => done({ error: 'Time limit reached. Try a smaller input.' }), 7200)
    channel.port1.onmessage = (e) => done(e.data)
    frame.onload = () =>
      frame.contentWindow?.postMessage({ script, wasm, query, lesson, practice }, '*', [channel.port2])
    document.body.append(frame)
  })
}
