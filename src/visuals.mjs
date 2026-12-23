import { fields, fixtures } from './data.mjs'
export const esc = (v) =>
  String(v ?? 'NULL')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export function grid(columns, values, lit = [], rows = []) {
  return (
    '<table>' +
    [columns, ...values]
      .map((row, i) => {
        const cell = i ? 'td' : 'th'
        return (
          '<tr class="' +
          (rows.includes(i) ? 'lit' : '') +
          '">' +
          row
            .map(
              (c, j) =>
                '<' +
                cell +
                ' class="' +
                (lit.includes(columns[j]) ? 'lit' : '') +
                '">' +
                esc(c) +
                '</' +
                cell +
                '>',
            )
            .join('') +
          '</tr>'
        )
      })
      .join('') +
    '</table>'
  )
}
const glossary = {
  select: 'SELECT chooses the columns you want in the result, from left to right.',
  from: 'FROM points to the table that supplies the rows.',
  where: 'WHERE tests each row. Only true comparisons pass.',
  order: 'ORDER BY sorts rows. A second field breaks ties.',
  by: 'BY introduces the fields used for sorting or grouping.',
  group: 'GROUP BY collects rows with matching labels before a calculation.',
  having: 'HAVING keeps groups that pass a test on their summary.',
  count: 'COUNT(*) counts every matching row. COUNT(column) skips missing values.',
  avg: 'AVG divides the sum by the number of known values.',
  sum: 'SUM adds the selected values in each group.',
  min: 'MIN finds the lowest known value.',
  max: 'MAX finds the highest known value.',
  join: 'JOIN pairs rows by a shared key. Select a port below to trace matches.',
  on: 'ON gives the comparison for matching rows across tables.',
  as: 'AS gives the result a temporary name.',
  distinct: 'DISTINCT removes repeated result rows.',
  limit: 'LIMIT caps the number of rows returned.',
  over: 'OVER defines a window of related rows.',
  partition: 'PARTITION BY starts a separate calculation in each group.',
  with: 'WITH names an intermediate result for this query.',
  desc: 'DESC sorts highest first.',
  asc: 'ASC sorts lowest first.',
  data: 'The classroom supplies this input. It changes between practice checks.',
  print: 'print sends a value to the console.',
  for: 'Each iteration gives the loop variable a new value.',
  if: 'Only a true condition enters this block.',
  return: 'return sends a result back to the caller.',
  def: 'def names a reusable function.',
}
export function visual(skill, lesson, word = '', port = '') {
  const name = word.toLowerCase(),
    data = fixtures[0]
  const text =
    glossary[name] ??
    (fields[name]
      ? 'The ' + name + ' table supplies these fields.'
      : Object.values(fields).flat().includes(name)
        ? 'Follow the highlighted ' + name + ' column down the table.'
        : '')
  const hint = text ? '<p class="success">' + esc(text) + '</p>' : ''
  if (skill === 'Python')
    return (
      hint +
      '<small>Input · changes between checks</small><pre>data = ' +
      esc(JSON.stringify(lesson.inputs[0])) +
      '</pre><p>Run the guided example to follow each instruction in execution order. Files and variables start fresh on every run.</p>'
    )
  if (['group', 'sum', 'count', 'groups'].includes(name) && !port) {
    const grouped = data.ports.flatMap(([v]) => {
      const items = data.cargo.filter((r) => r[2] === v)
      return items.length
        ? [
            [
              v,
              items.map((r) => r[3]).join(' + '),
              items.length,
              items.reduce((sum, r) => sum + r[3], 0),
            ],
          ]
        : []
    })
    return (
      hint +
      '<small>One group per active port</small>' +
      grid(['port', 'coins', 'count', 'sum'], grouped, ['sum']) +
      '<button class="pill" data-inspect="cargo">Show rows</button>'
    )
  }
  if (['order', 'desc', 'asc', 'sort'].includes(name)) {
    const desc = name !== 'asc'
    const sorted = [...data.cargo].sort((a, b) => (desc ? b[3] - a[3] : a[3] - b[3]))
    return (
      hint +
      '<p>Sample ordering by price</p><button class="pill" data-inspect="' +
      (desc ? 'asc' : 'desc') +
      '">Sort ' +
      (desc ? 'lowest' : 'highest') +
      ' first</button><button class="pill" data-inspect="cargo">Original rows</button>' +
      grid(fields.cargo, sorted, ['coins'])
    )
  }
  if (name === 'where')
    return (
      hint +
      '<small>Example · coins ≥ 80</small>' +
      grid(
        fields.cargo,
        data.cargo,
        ['coins'],
        data.cargo.flatMap((r, i) => (r[3] >= 80 ? [i + 1] : [])),
      ) +
      '<button class="pill" data-inspect="cargo">Show rows</button>'
    )
  const tables = name === 'ports' ? ['ports', 'cargo'] : ['cargo', 'ports']
  const lit = word
    ? [name]
    : fields.cargo.filter((x) =>
        new RegExp('\\b' + x + '\\b', 'i').test(lesson.example.split(/from/i)[0]),
      )
  const links = data.ports
    .map(([v]) => '<button class="pill" data-port="' + v + '">' + v + '</button>')
    .join('')
  return (
    hint +
    '<small>Trace a port across both tables</small><div>' +
    links +
    '</div>' +
    (['order', 'group', 'where', 'sum'].some((x) => lesson.example.toLowerCase().includes(x))
      ? '<div><button class="pill" data-inspect="sort">Sort</button><button class="pill" data-inspect="where">Filter</button><button class="pill" data-inspect="groups">Group totals</button></div>'
      : '') +
    tables
      .map((table) => {
        const columns = fields[table],
          rows = data[table]
        const highlight = rows.flatMap((r, i) =>
          port && r[columns.indexOf('port')] === port ? [i + 1] : [],
        )
        const matches = rows.filter((r) => r[columns.indexOf('port')] === port)
        const summary =
          table === 'cargo' && port
            ? ' · ' + matches.length + ' rows · ' + matches.reduce((t, r) => t + r[3], 0) + ' coins'
            : ''
        return (
          '<h3 class="' +
          (name === table ? 'lit' : '') +
          '">' +
          table +
          esc(summary) +
          '</h3>' +
          grid(columns, rows, lit, highlight)
        )
      })
      .join('')
  )
}
export function explainError(error) {
  if (/SyntaxError|syntax error/i.test(error))
    return 'Check punctuation, keyword order, quotes and closing brackets.'
  if (/no such column/i.test(error))
    return 'Compare the name with the headings below. Wrap text values in single quotes.'
  if (/no such table/i.test(error))
    return 'Check the source after FROM. This database starts with cargo and ports.'
  if (/NameError/i.test(error)) return 'Define that name first. Check capital letters and quotes.'
  if (/Indentation/i.test(error))
    return 'Line up related statements. Indent the body of a loop or condition by four spaces.'
  if (/TypeError/i.test(error))
    return 'Check the types of both values. Convert text with int or numbers with str.'
  if (/IndexError/i.test(error)) return 'Positions start at zero and stop before the list length.'
  if (/KeyError/i.test(error)) return 'Look for a missing or misspelled dictionary key.'
  return 'Try a smaller change to the guided example and run it again.'
}
