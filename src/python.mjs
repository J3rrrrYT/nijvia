import { loadMicroPython } from '../dist/micropython.mjs'
// Instrument the authored examples only. User code runs exactly as written.
export function traceExample(program) {
  return program
    .split('\n')
    .flatMap((line, i) => {
      const text = line.trim(),
        indent = line.slice(0, line.length - text.length)
      if (!text || text.startsWith('@')) return [line]
      const block = text.endsWith(':')
      const changed = text.match(/^(\w+)\s*(?:[+*-]?=[^=]|\.append|\[.*\]\s*=)/)
      const loop = text.match(/^for (\w+) in /)
      const value = loop?.[1] ?? changed?.[1]
      const snapshot =
        'print(' +
        JSON.stringify('› ' + (i + 1) + '  ' + text.slice(0, 65)) +
        (value ? ', "→", repr(' + value + ')' : '') +
        ')'
      if (/^(return|break|continue|yield)\b/.test(text)) return [indent + snapshot, line]
      return [line, indent + (block ? '    ' : '') + snapshot]
    })
    .join('\n')
}
export async function pythonRuntime(url) {
  let log = []
  const mp = await loadMicroPython({
    url,
    heapsize: 1024 * 1024,
    linebuffer: false,
    stdout: (bytes) => {
      if (log.length >= 14000) throw Error('Too much output. Print a smaller sample.')
      log.push(bytes[0])
    },
  })
  function execute(code, input) {
    log = []
    mp.runPython('exec(' + JSON.stringify(code) + ', {"data": ' + JSON.stringify(input) + '})')
    return new TextDecoder().decode(new Uint8Array(log)).trim()
  }
  return {
    execute,
    run(lesson, query, practice) {
      if (!query.trim() || query.length > 12000) throw Error('Enter up to 12,000 characters.')
      const { inputs, requirement } = lesson
      const output = execute(query, inputs[0])
      let trace = []
      if (query === lesson.example) {
        trace = execute(traceExample(query), inputs[0])
          .split('\n')
          .filter((x) => x.startsWith('›'))
          .slice(0, 35)
      }
      if (!practice) return { log: output, trace }
      const valid =
        !requirement ||
        new RegExp(requirement, 's').test(query.replace(/"[^"\n]*"|'[^'\n]*'|#[^\n]*/g, ' '))
      const expected = inputs.map((x) => execute(lesson.solution, x))
      const pass =
        valid && inputs.every((input, i) => expected[i] === (i ? execute(query, input) : output))
      return { log: output, pass, expected: expected[0], trace }
    },
  }
}
