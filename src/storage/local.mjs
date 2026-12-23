import { StorageProvider } from './provider.mjs'
import { fresh, validate, resolveConflict } from './model.mjs'
let db
function connect() {
  return (db ??= new Promise((resolve, reject) => {
    const r = indexedDB.open('nijvia', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('profiles')
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  }))
}
async function transaction(id, action) {
  const database = await connect()
  return new Promise((resolve, reject) => {
    const tx = database.transaction('profiles', 'readwrite'),
      table = tx.objectStore('profiles'),
      r = table.get(id)
    let value, problem
    r.onsuccess = () => {
      try {
        value = action(r.result, table)
      } catch (e) {
        problem = e
        tx.abort()
      }
    }
    tx.oncomplete = () => resolve(value)
    tx.onabort = tx.onerror = () => reject(problem ?? tx.error)
  })
}
export class LocalStorageProvider extends StorageProvider {
  async healthCheck() {
    return !!(await connect())
  }
  getStudentProgress(id) {
    return transaction(id, (data) => data ?? { revision: null, progress: null })
  }
  saveStudentProgress(id, { revision, progress }) {
    return transaction(id, (old, table) => {
      if ((old?.revision ?? null) !== revision) throw Object.assign(Error('conflict'), { status: 409 })
      const next = { ...old, revision: (revision ?? 0) + 1, progress: validate(progress) }
      table.put(next, id)
      return next
    })
  }
  deleteStudentData(id) {
    localStorage.removeItem('nijvia-recovery:' + id)
    return transaction(id, (_, table) => table.delete(id))
  }
}
export const local = new LocalStorageProvider()
export const blank = () => ({
  progress: fresh(),
  drafts: {},
  revision: null,
  dirty: false,
  pending: false,
  generation: 0,
})
export async function openProfile(id) {
  let data
  const key = 'nijvia-recovery:' + id
  const backup = JSON.parse(localStorage.getItem(key) || 'null')
  try {
    data = await local.getStudentProgress(id)
  } catch {
    data = {}
  }
  if (backup?.progress && (!data.progress || backup.generation >= data.generation)) {
    validate(backup.progress)
    data = backup
  }
  if (data.progress) {
    validate(data.progress)
    return data
  }
  const profile = blank()
  if (id === 'guest') {
    // Preserve earlier sampler progress by topic, leaving the original key intact.
    const old = JSON.parse(localStorage.getItem('nijvia-student-1') || 'null')
    if (old?.version === 1) {
      profile.progress.preferences.dark = !!old.dark
      for (const [s, map] of Object.entries(legacyMap)) {
        const a = old[s],
          b = profile.progress[s]
        if (!a?.started) continue
        b.index = map[a.index]
        b.level = ['Beginner', 'Intermediate', 'Pro'][Math.floor(a.index / 4)]
        b.done = [...new Set(a.done.map((i) => map[i]))]
        for (const [k, v] of Object.entries(a.drafts ?? {})) {
          const [i, j] = k.split('-')
          if (map[i] != null && typeof v === 'string')
            profile.drafts[s + ':' + map[i] + ':' + j] = v.slice(0, 12000)
        }
      }
      validate(profile.progress)
    }
  }
  return profile
}
const legacyMap = {
  SQL: [2, 8, 15, 22, 28, 33, 34, 43, 51, 55, 59, 64],
  Python: [3, 7, 11, 18, 28, 23, 35, 32, 42, 40, 62, 79],
}
export async function persist(id, profile) {
  const snap = structuredClone(profile)
  // Keep a synchronous, profile-specific journal until IndexedDB confirms the transaction.
  const key = 'nijvia-recovery:' + id,
    entry = JSON.stringify(snap)
  let journal = false
  try {
    localStorage.setItem(key, entry)
    journal = true
  } catch {}
  try {
    await transaction(id, (previous, table) => {
      if (previous && previous.generation > snap.generation) {
        snap.progress = resolveConflict(snap.progress, previous.progress)
        snap.drafts = { ...previous.drafts, ...snap.drafts }
        snap.dirty ||= previous.dirty
        snap.pending ||= previous.pending
      }
      table.put(snap, id)
    })
    if (journal && localStorage.getItem(key) === entry) localStorage.removeItem(key)
  } catch (e) {
    if (!journal) throw e
  }
}
