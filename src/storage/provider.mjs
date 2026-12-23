import { validate, resolveConflict, complete, stats, fresh } from './model.mjs'
export class StorageProvider {
  async getStudentProgress() {
    throw Error('Read unavailable')
  }
  async saveStudentProgress() {
    throw Error('Write unavailable')
  }
  async deleteStudentData() {
    throw Error('Delete unavailable')
  }
  async healthCheck() {
    return false
  }
  async change(uid, fn) {
    const { progress, revision } = await this.getStudentProgress(uid)
    const p = structuredClone(progress ?? fresh())
    fn(p)
    p.updated = Date.now()
    return this.saveStudentProgress(uid, { revision, progress: validate(p) })
  }
  updateCourseProgress(uid, s, track) {
    return this.change(uid, (p) => {
      p[s] = { ...p[s], ...track, updated: Date.now() }
    })
  }
  completeLesson(uid, s, i) {
    return this.change(uid, (p) => complete(p, s, i))
  }
  async getAchievements(uid) {
    return stats((await this.getStudentProgress(uid)).progress ?? fresh()).badges
  }
  updatePreferences(uid, preferences) {
    return this.change(uid, (p) => Object.assign(p.preferences, preferences))
  }
  async exportStudentData(uid) {
    return (await this.getStudentProgress(uid)).progress
  }
  resolveConflict(local, remote) {
    return resolveConflict(local, remote)
  }
}
export class DatabaseStorageProvider extends StorageProvider {
  constructor(adapter) {
    super()
    if (!adapter) throw Error('Database adapter required')
    this.adapter = adapter
  }
  async getStudentProgress(id) {
    const row = await this.adapter.read(id)
    return row
      ? { progress: validate(row.progress), revision: row.revision }
      : { progress: null, revision: null }
  }
  saveStudentProgress(id, { revision, progress }) {
    return this.adapter.compareAndSet(id, revision, validate(progress))
  }
  deleteStudentData(id, revision) {
    return this.adapter.remove(id, revision)
  }
  healthCheck() {
    return this.adapter.healthCheck()
  }
}
