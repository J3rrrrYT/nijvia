import { mascot, harbour } from './art.mjs'
import { registry, recommend } from './registry.mjs'
import { blank, openProfile, local, persist } from './storage/local.mjs'
import { synchronizer, importGuest } from './storage/sync.mjs'
import { levels, boundaries, chapter, stats, today, complete } from './storage/model.mjs'
import { grid, esc, visual, explainError } from './visuals.mjs'
import { run } from './run.mjs'
import { createEditor } from './editor.mjs'
const $ = (s) => document.querySelector(s),
  main = $('main'),
  nav = $('nav'),
  modal = $('dialog'),
  cheer = mascot()
const btn = (act, text, cls = '') => `<button class="${cls}" data-act="${act}">${text}</button>`
const lead = (s, label) => `<small class="tag">${s} &nbsp; / &nbsp; ${label}</small>`
const notice = (message) => ($('#notice').textContent = message)
const art =
  '<canvas class="sea" role="img" aria-label="A student and an orange cat watching boats in a coastal village"></canvas>'
const names = Object.keys(registry)
let profile = blank(),
  id = '',
  auth,
  remoteApi,
  cloud,
  api,
  skill,
  editor,
  placement,
  epoch = 0,
  page = 0,
  storageOK = true,
  guest,
  localOnly = false,
  configReady = false
const localInfo = 'Account progress is saved in this browser while cloud sync is unavailable.'
const p = () => profile.progress
const track = () => p()[skill]
const lessons = () => registry[skill].lessons
const activeUser = () => auth?.current()
const stored = (key, value) => {
  try {
    if (value === undefined) return localStorage.getItem(key)
    localStorage.setItem(key, value)
  } catch {}
}
function dialog(title, html, lock = false) {
  $('#heading').textContent = title
  $('#contents').innerHTML = html + '<p id="message" role="status"></p>'
  $('#close').hidden = lock
  modal.oncancel = (e) => {
    if (lock) e.preventDefault()
  }
  modal.showModal()
  modal.scrollTop = 0
}
function msg(value) {
  if ($('#message')) $('#message').textContent = value
}
$('#close').onclick = () => modal.close()
function clear() {
  editor?.destroy()
  editor = null
  page++
  main.replaceChildren()
  $('#contents').replaceChildren()
  modal.close()
  placement = null
}
function paint() {
  const { dark, size } = p().preferences
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.setProperty('--size', size + 'px')
  $('#theme').innerHTML =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7">' +
    (dark
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>'
      : '<path d="M20.7 14.3A9.2 9.2 0 0 1 9.8 3.2a9.2 9.2 0 1 0 10.9 11.1Z"/>') +
    '</svg>'
  if ($('.sea')) harbour($('.sea'), dark)
}
function save(checkpoint = false, draft = false) {
  if (!id) return
  if (cloud) return cloud.changed(checkpoint, draft)
  if (!draft) p().updated = Date.now()
  profile.generation++
  if (storageOK)
    return persist(id, profile).catch(() => {
      storageOK = false
      notice('Storage unavailable. Keep this window open.')
    })
}
function header() {
  const { xp } = stats(p())
  nav.innerHTML =
    (skill && !placement ? btn('journey', 'Lessons ☷') : '') +
    btn('stats', xp + ' XP · Progress') +
    btn('account', id === 'guest' ? 'Guest' : 'Account')
}
function welcome() {
  clear()
  skill = null
  nav.innerHTML = ''
  main.innerHTML = `<div class="welcome"><div><div class="tag">Interactive learning</div><h1>Learn <br>your way<em>.</em></h1><p>Build real skills, one small step at a time.</p>${signInButtons(true)}</div>${art}</div>`
  paint()
}
function signInButtons(withGuest = false) {
  return (
    '<div class="auth">' +
    btn(
      'google',
      '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke-width="3.7"><path stroke="#4285f4" d="M10 10h8q0 5-3.5 7"/><path stroke="#34a853" d="M15 16.5Q7 21 3 14"/><path stroke="#fbbc05" d="M3 14Q1 10 3 6"/><path stroke="#ea4335" d="M3 6Q8 -1 15 4"/></svg>Continue with Google',
      'secondary',
    ) +
    btn(
      'email',
      '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.6"><rect x="2" y="4" width="16" height="12" rx="2"/><path d="m3 6 7 5 7-5"/></svg>Continue with email',
      'cta',
    ) +
    (withGuest ? btn('guest', 'Continue as guest &nbsp; →') : '') +
    '</div>'
  )
}
function home() {
  if (!id) return welcome()
  clear()
  skill = null
  header()
  const info =
    id === 'guest'
      ? 'Guest progress stays in this browser. Clearing site data can erase it.'
      : localOnly
        ? localInfo
        : 'Choose a course to continue learning.'
  main.innerHTML =
    `<div class="intro"><div><div class="tag">Your courses</div><h1>What do you <br>want to master?</h1><p>${info}</p></div>${art}</div>` +
    names
      .map((s) => {
        const { lessons, description } = registry[s],
          a = p()[s],
          percent = Math.round((a.done.length * 100) / lessons.length)
        return `<section class="track"><div><h2>${s}</h2><p>${description}</p></div><div><small>${a.level ? esc(lessons[a.index].title) : 'Beginner to Pro'}</small><div class="meter"><progress aria-label="${s} completion" max="100" value="${percent}"></progress>${percent}% · ${a.done.length}/${lessons.length}</div></div><div>${btn('course:' + s, (a.level ? 'Resume' : 'Start') + ' ' + s + ' →', 'cta')}${a.level ? btn('change:' + s, 'Change level', 'change') : ''}</div></section>`
      })
      .join('')
  paint()
  scrollTo(0, 0)
}
async function loadProfile(key) {
  try {
    return await openProfile(key)
  } catch {
    storageOK = false
    notice('Browser storage unavailable. Changes may be lost.')
    return blank()
  }
}
async function session(user, asGuest = false) {
  const token = ++epoch
  cloud?.stop()
  cloud = null
  api = null
  id = ''
  skill = null
  guest = null
  clear()
  nav.innerHTML = ''
  notice('')
  storageOK = true
  profile = blank()
  if (!user && !asGuest) {
    p().preferences.dark = stored('nijvia-theme') === 'dark'
    welcome()
    return
  }
  if (user && !user.emailVerified) {
    welcome()
    verification()
    return
  }
  const key = user ? 'account:' + user.uid : 'guest'
  const data = await loadProfile(key)
  if (token !== epoch) return
  id = key
  profile = data
  if (!user) {
    if (!p().updated && !names.some((s) => p()[s].level))
      p().preferences.dark = stored('nijvia-theme') === 'dark'
    stored('nijvia-mode', 'guest')
    save()
    home()
    return
  }
  stored('nijvia-mode', 'account')
  api = localOnly ? null : remoteApi(user, activeUser)
  const active = () => token === epoch && activeUser()?.uid === user.uid
  cloud = synchronizer({
    id,
    profile,
    api,
    persist,
    notify: notice,
    isActive: active,
    refresh: () => {
      if (!active() || modal.open) return
      if (!placement && editor && editor.locationKey !== draftKey()) {
        lesson()
        notice('Your course position changed on another device.')
        return
      }
      if (!skill) home()
      else if (!editor && !placement) lesson()
    },
  })
  main.innerHTML = '<p role="status">Opening your courses…</p>'
  if (navigator.onLine) await cloud.flush()
  if (!active()) return
  const browser = await loadProfile('guest')
  if (!active()) return
  home()
  if (!profile.imported && names.some((s) => browser.progress[s].level)) {
    guest = browser
    const existing = !!profile.revision || names.some((s) => p()[s].level) || !navigator.onLine
    dialog(
      'Would you like to keep your progress?',
      `<p>${existing ? 'Merge completed lessons without losing account progress, or restore the account as it was.' : 'Guest work stays in this browser. Keeping it adds course progress to your account.'} Drafts stay local.</p>${btn('keep', existing ? 'Merge my progress' : 'Keep my progress', 'entry')}${btn('fresh', existing ? 'Restore account progress' : 'Start fresh', 'entry')}${btn('logout', 'Sign out', 'entry')}`,
      true,
    )
  }
}
function verification() {
  dialog(
    'Check your inbox',
    '<p>Follow the verification link, then return here.</p>' +
      btn('verified', 'I verified my email', 'entry') +
      btn('resend', 'Resend verification', 'entry') +
      btn('logout', 'Sign out', 'entry'),
    true,
  )
}
function account() {
  const logged = id !== 'guest'
  dialog(
    logged ? 'Your account' : 'Learning as a guest',
    logged
      ? '<p>' +
          (localOnly
            ? localInfo
            : 'Only your learning progress syncs. Code drafts stay on this device.') +
          '</p>' +
          btn('logout', 'Sign out', 'entry') +
          (localOnly
            ? '<small>Account deletion is available once the server can remove saved progress.</small>'
            : btn('delete', 'Delete account', 'entry error'))
      : '<p>Clearing this browser’s site data removes your progress. ' +
          (localOnly ? localInfo : auth ? 'Sign in to carry your learning across devices.' : '') +
          '</p>' +
          signInButtons() +
          btn('logout', 'Leave guest mode', 'entry'),
  )
}
async function identity(act) {
  if (act === 'logout') {
    stored('nijvia-mode', '')
    if (activeUser()) {
      if (cloud && profile.dirty) {
        profile.pending = true
        await save(true)
      }
      await auth.logout()
    } else await session(null)
    return
  }
  if (!auth) {
    dialog(
      'Account access',
      '<p>' +
        (!configReady
          ? 'Checking sign-in availability. Try again shortly.'
          : 'Sign-in is unavailable on this server. All courses are open to guests.') +
        '</p>' +
        btn(id ? 'close' : 'guest', id ? 'Back to learning' : 'Continue as guest', 'cta'),
    )
    return
  }
  const email = $('#email')?.value.trim(),
    password = $('#password')?.value
  if (act === 'email' || act === 'signup') {
    const signup = act === 'signup'
    dialog(
      signup ? 'Create your account' : 'Continue with email',
      `<form id="login"><label>Email address<input required id="email" type="email" autocomplete="email"></label><label>Password<input required id="password" type="password" minlength="6" autocomplete="${signup ? 'new-password' : 'current-password'}"></label><button class="cta" type="submit" data-submit="${signup ? 'register' : 'login'}">${signup ? 'Create account' : 'Sign in'}</button></form>${btn(signup ? 'email' : 'signup', signup ? 'Already registered? Sign in' : 'Create account', 'entry')}${btn('resetPassword', 'Forgot password?', 'entry')}`,
    )
    $('#login').onsubmit = (e) => {
      e.preventDefault()
      action($('[data-submit]').dataset.submit)
    }
    if (signup) {
      const hint = document.createElement('small')
      hint.id = 'password-advice'
      hint.setAttribute('aria-live', 'polite')
      $('#password').setAttribute('aria-describedby', hint.id)
      $('#password').closest('label').after(hint)
      hint.textContent = await auth.passwordAdvice()
    }
  } else if (act === 'google') await auth.google()
  else if (act === 'register') await auth.register(email, password)
  else if (act === 'login') await auth.login(email, password)
  else if (act === 'resetPassword') {
    if (!$('#email').reportValidity()) return
    await auth.reset(email)
    msg('Check your inbox for a password reset link.')
  } else if (act === 'resend') {
    await auth.resend()
    msg('Verification email sent.')
  } else if (act === 'verified' && !(await auth.verified())) msg('Verification is still pending.')
  else if (localOnly && (act === 'delete' || act === 'confirmDelete')) return
  else if (act === 'delete')
    dialog(
      'Delete your account?',
      '<p>This removes the active progress record, local account drafts on this device and your Firebase account. Older encrypted records remain in Git history. Sign in again immediately before deleting.</p>' +
        btn('confirmDelete', 'Delete account and active progress', 'entry error'),
    )
  else if (act === 'confirmDelete') {
    const user = activeUser(),
      key = id,
      service = api
    if (Date.now() - Date.parse(user.metadata.lastSignInTime) > 230000)
      throw { code: 'auth/requires-recent-login' }
    cloud.stop()
    try {
      const current = await service('GET')
      await service('DELETE', { revision: current.revision })
      await local.deleteStudentData(key)
      await auth.remove(user)
    } catch {
      msg('Deletion did not finish. Sign out, sign back in and retry.')
      return
    }
  }
}
function progress() {
  const { total, xp, badges, streak } = stats(p())
  const s = p().selected || 'SQL',
    a = p()[s],
    l = chapter(s, a.index)
  const start = boundaries[s][l],
    end = boundaries[s][l + 1] ?? registry[s].lessons.length
  const n = start + (Math.floor(Date.parse(today()) / 86400000) % (end - start))
  dialog(
    'Your progress',
    `<p>${xp} learning XP · ${total} lessons · ${streak} day streak</p>${names.map((k) => '<h3>' + k + '</h3><p>' + levels.map((v, i) => v + ' ' + p()[k].done.filter((n) => chapter(k, n) === i).length + '/' + ((boundaries[k][i + 1] ?? registry[k].lessons.length) - boundaries[k][i])).join(' · ') + '</p>').join('')}<small>Achievements</small><p>${badges.join(' · ') || 'Complete a lesson to earn your first badge.'}</p><small>Daily challenge · ${s}</small>${btn('daily:' + s + ':' + n, esc(registry[s].lessons[n].title) + (a.done.includes(n) ? ' ✓' : ' →'), 'entry')}<p class="sub">First completions earn 10 XP. Replays count towards your streak.</p>`,
  )
}
function choose(s) {
  const descriptions = [
    'I have never written code before.',
    'I understand the basics.',
    'I want advanced practical challenges.',
    'Help me find my starting point.',
  ]
  dialog(
    'How familiar are you with ' + s + '?',
    '<p>You can visit any lesson later. Skipping ahead keeps earlier lessons open.</p>' +
      [...levels, 'Not sure']
        .map((v, i) =>
          btn(
            'level:' + s + ':' + i,
            '<b>' + v + '</b><span>' + descriptions[i] + '</span>',
            'entry',
          ),
        )
        .join(''),
  )
}
function enter(s, i, level) {
  clear()
  skill = s
  const a = track(),
    changed = p().selected !== s || !a.level || i != null
  if (i != null) {
    a.index = i
    a.step = 0
  }
  a.level = level ?? a.level ?? levels[chapter(s, a.index)]
  p().selected = s
  if (changed) {
    a.updated = Date.now()
    save(true)
  }
  lesson()
}
function journey() {
  dialog(
    skill + ' lessons',
    lessons()
      .map((m, i) => {
        const l = chapter(skill, i)
        return (
          (i === boundaries[skill][l] ? '<small>' + levels[l] + '</small>' : '') +
          btn(
            'jump:' + i,
            (track().done.includes(i) ? '✓ ' : '') + (i + 1) + '. ' + esc(m.title),
            'entry ' + (i === track().index ? 'active' : ''),
          )
        )
      })
      .join(''),
  )
  $('.active')?.scrollIntoView({ block: 'center' })
}
function quiz(m, assessment = false) {
  const options = [m.answer, m.wrong]
  if (Math.random() < 0.5) options.reverse()
  return (
    '<div class="quiz"><small>' +
    (assessment ? 'Concept' : 'Quick check') +
    '</small><p>' +
    esc(m.question) +
    '</p>' +
    options.map((v) => btn('answer:' + Number(v === m.answer), esc(v))).join('') +
    '<p id="why" role="status"></p></div>'
  )
}
function assessment(s, n = 0, score = 0) {
  clear()
  skill = s
  placement = { n, score }
  header()
  const questions = registry[s].assessment
  if (n === questions.length) {
    const l = recommend(score)
    main.innerHTML = `<section class="lesson">${lead(s, 'Placement')}<h1>Start with ${levels[l]}.</h1><p>You answered ${score} of ${n} correctly. Try lesson ${boundaries[s][l] + 1} first. No lessons have been marked complete.</p><br>${btn('level:' + s + ':' + l, 'Start here →', 'cta')}${btn('change:' + s, 'Choose another level')}</section>`
    return
  }
  const m = lessons()[questions[n]],
    code = n === 2 || n === 5
  main.innerHTML = `<section class="lesson">${lead(s, 'Placement · ' + (n + 1) + ' of ' + questions.length)}<h1>${code ? 'Try it in code' : 'A quick question'}</h1>${code ? '<p>' + esc(m.task) + '</p>' : ''}<div class="pair"><section class="panel">${code ? workspace(true) : quiz(m, true)}</section>${view()}</div><div class="row">${btn('home', 'Back to courses')}${btn('skip', 'Skip question →', 'secondary')}</div></section>`
  visuals(m)
  if (code) mount(m, '', true)
}
function nextAssessment(correct) {
  assessment(skill, placement.n + 1, placement.score + Number(correct))
}
const view = () =>
  '<section class="panel"><div id="feedback" role="status"></div><div id="view"></div></section>'
function workspace(exam = false) {
  return `<div class="row"><h3>${skill} editor</h3><div class="controls">${btn('smaller', 'A−')}${btn('bigger', 'A+')}${exam ? '' : btn('hint', 'Hint')}</div></div><div class="editor"></div><div class="controls">${btn('run', exam ? 'Submit answer' : skill === 'SQL' ? 'Run query' : 'Run code', 'cta')}<span class="sub">⌘ / Ctrl + Enter</span>${exam ? '' : btn('reset', 'Reset')}</div>`
}
function visuals(m, word = '', port = '') {
  $('#view').innerHTML = visual(skill, m, word, port)
  $('#view').scrollTop = 0
  $('#view')
    .querySelectorAll('[data-inspect]')
    .forEach((b) => (b.onclick = () => visuals(m, b.dataset.inspect)))
  $('#view')
    .querySelectorAll('[data-port]')
    .forEach((b) => (b.onclick = () => visuals(m, 'join', b.dataset.port)))
}
function currentLesson() {
  return lessons()[placement ? registry[skill].assessment[placement.n] : track().index]
}
const draftKey = () => skill + ':' + track().index + ':' + track().step
function mount(m, code, exam = false) {
  const key = draftKey()
  editor = createEditor(
    $('.editor'),
    skill,
    code,
    (value) => {
      if (!exam) {
        profile.drafts[key] = value
        save(false, true)
      }
    },
    () => attempt(),
    (word) => visuals(m, word),
  )
  editor.locationKey = key
}
function lesson() {
  clear()
  header()
  const a = track(),
    i = a.index,
    j = a.step,
    m = lessons()[i],
    l = chapter(skill, i)
  const next = ['Try example', 'Practise', i === lessons().length - 1 ? 'Finish' : 'Next lesson'][j]
  const intro =
    skill === 'SQL'
      ? 'Write a query in the SQL editor. Click a field or keyword to explore it.'
      : 'Write instructions in the Python editor. Follow the example trace as it runs.'
  const concept = `<small>Guided example</small><pre>${esc(m.example)}</pre>${quiz(m)}`
  main.innerHTML = `<section class="lesson">${lead(skill, levels[l] + ' · Lesson ' + (i + 1) + ' of ' + lessons().length)}<h1>${esc(m.title)}</h1><p>${esc([m.idea, intro, m.task][j])}</p><div class="pair"><section class="panel">${j ? workspace() : concept}</section>${view()}</div><div class="row nav">${j ? btn('previous', '← Previous') : '<span></span>'}<b>${['Quick theory', 'Example', 'Practice'][j]} · ${j + 1} / 3</b>${btn('next', next + ' →', 'cta')}</div></section>`
  visuals(m)
  $('[data-act="next"]').disabled = j === 2 && !a.done.includes(i)
  if (j) mount(m, profile.drafts[draftKey()] ?? (j === 1 ? m.example : ''))
  scrollTo(0, 0)
}
function navigate(delta) {
  const a = track()
  if (a.step === 2 && delta === 1 && !a.done.includes(a.index)) return
  if (a.step + delta === 3) {
    if (a.index + 1 === lessons().length) {
      home()
      progress()
      return
    }
    a.index++
    a.step = 0
  } else a.step += delta
  a.updated = Date.now()
  save(a.step === 0)
  lesson()
}
async function attempt() {
  const button = $('[data-act="run"]')
  if (!editor || !button || button.disabled) return
  const here = page,
    locationKey = draftKey(),
    m = currentLesson(),
    practice = !!placement || track().step === 2,
    query = editor.value()
  const feedback = $('#feedback')
  editor.error('')
  button.disabled = true
  feedback.textContent = 'Running…'
  feedback.className = ''
  const result = await run(skill, m, query, practice)
  if (here !== page) return
  if (locationKey !== draftKey()) {
    lesson()
    notice('Your course position changed on another device.')
    return
  }
  button.disabled = false
  if (editor.value() !== query) {
    feedback.textContent = 'Code changed. Run it again.'
    return
  }
  if (result?.error || !result) {
    const error = String(result?.error ?? 'Run failed')
    feedback.className = 'error'
    feedback.textContent = error + ' ' + explainError(error)
    editor.error(error)
    return
  }
  if (placement) {
    nextAssessment(result.pass === true)
    return
  }
  const output =
    skill === 'SQL'
      ? grid(result.columns, result.values)
      : '<pre>' +
        esc(result.log || '(no output)') +
        '</pre>' +
        (result.trace?.length
          ? '<small>Execution trace</small>' +
            result.trace.map((t) => '<div class="trace">' + esc(t) + '</div>').join('')
          : '')
  $('#view').innerHTML =
    '<div class="row"><h3>Result</h3>' +
    btn('source', skill === 'SQL' ? 'View tables' : 'View input') +
    '</div>' +
    output
  $('#view').scrollTop = 0
  if (!practice) {
    feedback.textContent = 'Change a value and run again, or try the practice task.'
    return
  }
  if (!result.pass) {
    feedback.className = 'error'
    feedback.textContent =
      skill === 'SQL'
        ? 'Check the columns, row order and filters. Your query must work on changing shipments.'
        : 'Use data so the result works on other inputs too. Here the expected output is ' +
          result.expected
    return
  }
  const a = track(),
    newDay = !p().days.includes(today()),
    first = complete(p(), skill, a.index)
  save(first || newDay)
  header()
  cheer()
  $('[data-act="next"]').disabled = false
  feedback.className = 'success'
  feedback.textContent = (first ? 'Correct · +10 XP. ' : 'Correct again. ') + m.idea
}
async function action(command) {
  const [act, s, arg] = command.split(':'),
    i = Number(arg)
  try {
    switch (act) {
      case 'guest':
        return await session(null, true)
      case 'close':
        return modal.close()
      case 'home':
        return home()
      case 'account':
        return account()
      case 'stats':
        return progress()
      case 'keep':
      case 'fresh':
        if (act === 'keep') importGuest(profile, guest)
        profile.imported = true
        guest = null
        await save(act === 'keep', act === 'fresh')
        home()
        return
      case 'course':
        return p()[s].level ? enter(s) : choose(s)
      case 'change':
        return choose(s)
      case 'level':
        return i === 3 ? assessment(s) : enter(s, boundaries[s][i], levels[i])
      case 'daily':
        return enter(s, i)
      case 'journey':
        return journey()
      case 'jump':
        return enter(skill, Number(s))
      case 'answer':
        if (placement) return nextAssessment(s === '1')
        $('#why').textContent = (s === '1' ? 'Correct. ' : 'Try again. ') + currentLesson().idea
        if (s === '1') cheer()
        return
      case 'skip':
        return nextAssessment(false)
      case 'previous':
        return navigate(-1)
      case 'next':
        return navigate(1)
      case 'smaller':
      case 'bigger':
        p().preferences.size = Math.max(
          11,
          Math.min(24, p().preferences.size + (act === 'bigger' ? 1 : -1)),
        )
        paint()
        save(true)
        return
      case 'source':
        return visuals(currentLesson())
      case 'hint':
        return dialog(
          'A little help',
          '<p>' +
            esc(currentLesson().idea) +
            '</p><details><summary>Show one solution</summary><pre>' +
            esc(currentLesson().solution) +
            '</pre></details>',
        )
      case 'reset':
        delete profile.drafts[draftKey()]
        save(false, true)
        lesson()
        return
      case 'run':
        return await attempt()
      default:
        return await identity(act)
    }
  } catch (e) {
    const message =
      {
        'auth/invalid-email': 'Enter a valid email address.',
        'auth/email-already-in-use': 'Try signing in or resetting your password.',
        'auth/weak-password': 'Choose a stronger password.',
        'auth/password-does-not-meet-requirements':
          'Check the password requirements and try again.',
        'auth/invalid-credential': 'Check your email and password or use Forgot password.',
        'auth/operation-not-allowed':
          'This sign-in method is unavailable. Try another method or continue as a guest.',
        'auth/unauthorized-domain':
          'Google sign-in is unavailable at this address. Try email or continue as a guest.',
        'auth/network-request-failed': 'Check your connection and try again.',
        'auth/popup-closed-by-user': 'Sign-in cancelled.',
        'auth/popup-blocked': 'Allow the sign-in popup and try again.',
        'auth/requires-recent-login': 'Sign out and sign in again before deleting.',
        'auth/too-many-requests': 'Please wait before trying again.',
      }[e.code] ?? 'We could not finish that action. Check your details and connection.'
    if (modal.open) msg(message)
    else notice(message)
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]')
  if (b && !b.disabled) action(b.dataset.act)
})
$('#logo').onclick = home
$('#theme').onclick = () => {
  p().preferences.dark = !p().preferences.dark
  if (!id || id === 'guest') stored('nijvia-theme', p().preferences.dark ? 'dark' : 'light')
  paint()
  save(true)
}
addEventListener('online', () => {
  if (cloud) {
    if (profile.dirty) profile.pending = true
    cloud.flush()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && cloud) cloud.schedule(1200)
})
async function boot() {
  if ('serviceWorker' in navigator && document.documentElement.dataset.host !== 'guest') {
    navigator.serviceWorker.register('/offline.js', { updateViaCache: 'none' }).catch(() => {})
  }
  let config
  try {
    if (document.documentElement.dataset.host === 'guest') {
      configReady = true
      return session(null, stored('nijvia-mode') === 'guest')
    }
    let r
    try {
      r = await fetch('/api/config', { cache: 'no-store', signal: AbortSignal.timeout(6000) })
    } catch {
      config = JSON.parse(stored('nijvia-web') || '{}')
      localOnly = stored('nijvia-sync') === 'local'
    }
    if (r?.ok) {
      config = await r.json()
      localOnly = r.headers.get('X-Nijvia-Sync') === 'local'
      stored('nijvia-web', JSON.stringify(config))
      stored('nijvia-sync', localOnly ? 'local' : 'remote')
    }
    if (config?.apiKey) {
      const lib = await import('./auth.mjs')
      remoteApi = lib.remoteApi
      auth = await lib.connect(config, session)
    }
  } catch {
    notice('Account sign-in unavailable. You can still learn as a guest.')
  }
  configReady = true
  await session(activeUser(), !activeUser() && stored('nijvia-mode') === 'guest')
}
boot()
