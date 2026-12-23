export const courses = ['SQL', 'Python'],
  levels = ['Beginner', 'Intermediate', 'Pro']
export const sizes = { SQL: 80, Python: 80 },
  boundaries = { SQL: [0, 28, 55], Python: [0, 28, 55] }
export const chapter = (s, i) => boundaries[s].findLastIndex((n) => n <= i)
export function fresh() {
  const track = () => ({ level: null, index: 0, step: 0, done: [], updated: 0 })
  return {
    version: 1,
    selected: null,
    preferences: { dark: false, size: 14 },
    days: [],
    updated: 0,
    SQL: track(),
    Python: track(),
  }
}
export function check(ok) {
  if (!ok) throw Object.assign(Error('Invalid progress'), { status: 400 })
}
export function keys(value, list) {
  check(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value).length === list.length &&
      list.every((k) => Object.hasOwn(value, k)),
  )
}
const int = (x, max) => Number.isSafeInteger(x) && x >= 0 && x < max
const unique = (a, max) => Array.isArray(a) && a.length <= max && new Set(a).size === a.length
export function validate(p) {
  keys(p, Object.keys(fresh()))
  keys(p.preferences, ['dark', 'size'])
  check(
    p.version === 1 &&
      [null, ...courses].includes(p.selected) &&
      typeof p.preferences.dark === 'boolean' &&
      int(p.preferences.size - 11, 14) &&
      int(p.updated, Date.now() + 86400000),
  )
  check(
    unique(p.days, 366) &&
      p.days.every(
        (d) =>
          typeof d === 'string' &&
          /^\d{4}-\d\d-\d\d$/.test(d) &&
          Number.isFinite(Date.parse(d)) &&
          new Date(d).toISOString().startsWith(d) &&
          Date.parse(d) < Date.now() + 86400000,
      ),
  )
  for (const s of courses) {
    const a = p[s]
    keys(a, ['index', 'level', 'step', 'done', 'updated'])
    check(
      [null, ...levels].includes(a.level) &&
        int(a.index, sizes[s]) &&
        int(a.step, 3) &&
        unique(a.done, sizes[s]) &&
        a.done.every((n) => int(n, sizes[s])) &&
        int(a.updated, Date.now() + 86400000),
    )
  }
  return p
}
export const today = (now = new Date()) =>
  new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const union = (a, b) => [...new Set([...a, ...b])]
export function resolveConflict(local, remote) {
  if (!remote) return validate(local)
  const out = structuredClone(local.updated >= remote.updated ? local : remote)
  for (const s of courses) {
    const a = local[s],
      b = remote[s]
    out[s] = { ...(a.updated >= b.updated ? a : b), done: union(a.done, b.done).sort((x, y) => x - y) }
  }
  out.days = union(local.days, remote.days).sort().slice(-366)
  return validate(out)
}
export function complete(p, s, i, day = today()) {
  const a = p[s],
    first = !a.done.includes(i)
  if (first) a.done.push(i)
  a.updated = p.updated = Date.now()
  p.days = union(p.days, [day]).sort().slice(-366)
  return first
}
export function stats(p, day = today()) {
  const total = courses.reduce((t, k) => t + p[k].done.length, 0),
    badges = []
  let streak = 0,
    t = Date.parse(day)
  if (!p.days.includes(day)) t -= 86400000
  while (p.days.includes(new Date(t).toISOString().slice(0, 10))) {
    streak++
    t -= 86400000
  }
  if (total) badges.push('First voyage')
  if (total >= 10) badges.push('Ten lessons')
  if (streak >= 3) badges.push('Three days running')
  for (const s of courses)
    levels.forEach((level, l) => {
      const start = boundaries[s][l],
        end = boundaries[s][l + 1] ?? sizes[s]
      if (p[s].done.filter((n) => n >= start && n < end).length === end - start)
        badges.push(s + ' · ' + level)
    })
  return { total, xp: total * 10, streak, badges }
}
