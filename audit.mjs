import { execFileSync } from 'node:child_process'
// Inspect reachable history and the index. Never echo matched content.
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
const seen = new Set()
const paths =
  /^(?:.*\/)?(?:\.env(?!\.example$)(?:\..*)?|\.dev\.vars.*|.*\.(?:key|pem|p12|bin|sql|dump|db|sqlite|csv)|.*service[-_]?account.*\.json|(?:students|student-data|credentials|backups|private|secrets)\/.*)$/i
const credentials =
  /(?:gh[pousr]_[\w-]{25,}|github_pat_[\w-]{25,}|AIza[\w-]{32,}|-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----|AKIA[0-9A-Z]{16}|https:\/\/[^/\s:]+:[^/@\s]+@|(?:DATA_TOKEN|PROGRESS_KEY|DATABASE_URL)\s*=\s*["']?[a-zA-Z0-9+/_=-]{27,})/
let failures = 0
function scan(hash, path, type = 'blob') {
  if (path && paths.test(path)) {
    failures++
    console.error('Sensitive path at object', hash)
  }
  if (seen.has(hash)) return
  seen.add(hash)
  if (type === 'blob' && git('cat-file', '-t', hash).trim() !== 'blob') return
  const content = git('cat-file', type, hash)
  if (credentials.test(content)) {
    failures++
    console.error('Possible credential in object', hash)
  }
  if (
    type === 'blob' &&
    !content.includes('\0') &&
    /[a-zA-Z0-9._%+-]+@[\w.-]+\.[a-zA-Z]{2,}/.test(content)
  ) {
    console.warn('Review email-like string in', path)
  }
}
for (const line of git('rev-list', '--objects', '--all').trim().split('\n')) {
  const [hash, ...rest] = line.split(' ')
  if (!hash) continue
  if (!rest.length) scan(hash, '', 'commit')
  else scan(hash, rest.join(' '))
}
for (const entry of git('ls-files', '--stage', '-z').split('\0')) {
  if (entry) {
    const [meta, path] = entry.split('\t')
    scan(meta.split(' ')[1], path)
  }
}
console.log(seen.size + ' Git objects checked. ' + failures + ' potential secrets or prohibited paths.')
if (failures) process.exitCode = 1
