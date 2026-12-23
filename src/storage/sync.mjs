import { validate, resolveConflict } from './model.mjs'
export function importGuest(account, guest) {
  account.progress = resolveConflict(guest.progress, account.progress)
  account.drafts = { ...guest.drafts, ...account.drafts }
  account.dirty = account.pending = true
  account.imported = true
}
export function synchronizer({ id, profile, api, persist, notify, refresh, isActive }) {
  let timer,
    blockedUntil = 0,
    running = false,
    delay = 2000,
    stopped = false,
    again = false
  const active = () => !stopped && isActive()
  function save() {
    return persist(id, profile).catch(() =>
      notify('Browser storage is unavailable. Keep this tab open.'),
    )
  }
  function schedule(ms = 4500) {
    clearTimeout(timer)
    if (api && active()) timer = setTimeout(flush, Math.max(ms, blockedUntil - Date.now()))
  }
  function changed(checkpoint = false, draft = false) {
    if (!active()) return
    profile.generation++
    if (!draft) {
      profile.change = (profile.change || 0) + 1
      profile.progress.updated = Date.now()
      profile.dirty = true
      if (checkpoint) {
        profile.pending = true
        schedule()
      }
    }
    return save()
  }
  async function flush() {
    if (!api || !active()) return
    if (blockedUntil > Date.now()) {
      schedule(0)
      return
    }
    if (running) {
      again = true
      return
    }
    running = true
    try {
      const generation = profile.generation
      const remote = await api('GET')
      if (!active()) return
      if (remote.progress) validate(remote.progress)
      if (profile.revision !== remote.revision) {
        if (!remote.progress && profile.revision)
          throw Object.assign(Error('deleted'), { status: 410 })
        profile.progress = profile.dirty
          ? resolveConflict(profile.progress, remote.progress)
          : (remote.progress ?? profile.progress)
        profile.revision = remote.revision
        await save()
        if (active() && generation === profile.generation) refresh()
      }
      if (!active()) return
      if (profile.pending && profile.dirty) {
        const sent = profile.change
        const { revision } = await api('PUT', {
          progress: structuredClone(profile.progress),
          revision: profile.revision,
        })
        if (!active()) return
        profile.revision = revision
        if (profile.change === sent) profile.dirty = profile.pending = false
        else schedule()
        await save()
      }
      delay = 2000
      notify('')
    } catch (e) {
      if (!active()) return
      if ([400, 401, 403, 410].includes(e.status)) {
        notify(
          e.status === 410
            ? 'Account data removed elsewhere. Sign out.'
            : 'Sign in again to resume syncing.',
        )
        return
      }
      if (e.retryAfter) blockedUntil = Date.now() + e.retryAfter
      schedule(Math.max(e.retryAfter || 0, e.status === 409 ? 500 : delay))
      delay = Math.min(300000, delay * 2)
    } finally {
      running = false
      if (again) {
        again = false
        schedule(300)
      }
    }
  }
  return {
    changed,
    flush,
    schedule,
    stop() {
      stopped = true
      clearTimeout(timer)
    },
  }
}
