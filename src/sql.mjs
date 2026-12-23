import { fixtures } from './data.mjs'
export function executeSQL(SQL, fixture, query, write = false) {
  if (!query.trim() || query.length > 12000) throw Error('Enter up to 12,000 characters.')
  const db = new SQL.Database()
  try {
    db.run(
      'PRAGMA foreign_keys=ON; CREATE TABLE ports(port TEXT PRIMARY KEY,country TEXT,arrival TEXT); CREATE TABLE cargo(id INTEGER PRIMARY KEY,item TEXT,port TEXT REFERENCES ports(port),coins INTEGER)',
    )
    for (const row of fixture.ports) db.run('INSERT INTO ports VALUES(?,?,?)', row)
    for (const row of fixture.cargo) db.run('INSERT INTO cargo VALUES(?,?,?,?)', row)
    db.run(
      'PRAGMA temp_store=MEMORY; PRAGMA hard_heap_limit=16777216;' +
        (write ? '' : 'PRAGMA query_only=ON;'),
    )
    const clean = query.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, '').trim()
    if (
      /\b(attach|detach|vacuum|pragma|load_extension|randomblob|zeroblob|printf|format)\b/i.test(clean)
    )
      throw Error('This operation is outside the classroom database.')
    if (!write && (!/^(select|with|explain)\b/i.test(clean) || clean.replace(/;\s*$/, '').includes(';')))
      throw Error('Run one read query here.')
    let result,
      count = 0
    for (const statement of db.iterateStatements(query)) {
      if (++count > 8) throw Error('Keep your script to eight statements.')
      const columns = statement.getColumnNames(),
        values = []
      if (columns.length > 32) throw Error('Select fewer columns.')
      while (statement.step()) {
        if (values.length >= 100) throw Error('Use LIMIT 100 or narrow the results.')
        const row = statement.get()
        if (row.some((x) => (typeof x === 'object' && x !== null) || String(x).length > 1000))
          throw Error('Return smaller text or numeric values.')
        values.push(row)
      }
      if (columns.length) result = { columns, values }
    }
    if (!result) throw Error('Finish with a SELECT to show your result.')
    if (JSON.stringify(result).length > 48000) throw Error('Try a smaller report.')
    return result
  } finally {
    db.close()
  }
}
function key(result, ordered) {
  const rows = result.values.map((r) =>
    JSON.stringify(r, (_, v) => (typeof v === 'number' ? Math.round(v * 1e7) / 1e7 : v)),
  )
  return JSON.stringify([result.columns.length, ordered ? rows : rows.sort()])
}
export function runSQL(SQL, lesson, query, practice) {
  const result = executeSQL(SQL, fixtures[0], query, lesson.write)
  if (!practice) return result
  const code = query.replace(/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'/g, ' ').trim()
  const concept = !lesson.requirement || new RegExp(lesson.requirement, 'is').test(code)
  const alias = lesson.title !== 'Aliases' || result.columns[0].toLowerCase() === 'price'
  const pass =
    concept &&
    alias &&
    /\b(from|join)\b/i.test(code) &&
    fixtures.every((f, i) => {
      const attempt = i ? executeSQL(SQL, f, query, lesson.write) : result
      const target = executeSQL(SQL, f, lesson.solution, lesson.write)
      return key(attempt, lesson.ordered) === key(target, lesson.ordered)
    })
  return { ...result, pass }
}
