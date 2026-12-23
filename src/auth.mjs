import { initializeApp } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  validatePassword,
  signOut,
  deleteUser,
  onAuthStateChanged,
  reload,
  browserLocalPersistence,
  setPersistence,
} from 'firebase/auth'
function guidance({ passwordPolicy }) {
  const rules = passwordPolicy.customStrengthOptions
  const parts = []
  if (rules.minPasswordLength) parts.push('at least ' + rules.minPasswordLength + ' characters')
  if (rules.containsLowercaseLetter) parts.push('a lowercase letter')
  if (rules.containsUppercaseLetter) parts.push('an uppercase letter')
  if (rules.containsNumericCharacter) parts.push('a number')
  if (rules.containsNonAlphanumericCharacter) parts.push('a special character')
  if (!parts.length) return ''
  const instruction = passwordPolicy.enforcementState === 'ENFORCE' ? 'Use ' : 'We recommend '
  return instruction + new Intl.ListFormat('en').format(parts) + '.'
}
export async function connect(config, changed) {
  const session = getAuth(initializeApp(config))
  await setPersistence(session, browserLocalPersistence)
  await session.authStateReady()
  let current = session.currentUser
  onAuthStateChanged(session, (user) => {
    if (current?.uid === user?.uid) return
    current = user
    changed(user)
  })
  return {
    current: () => session.currentUser,
    google: () => signInWithPopup(session, new GoogleAuthProvider()),
    passwordAdvice: () =>
      validatePassword(session, '')
        .then(guidance)
        .catch(() => ''),
    login: (email, password) => signInWithEmailAndPassword(session, email, password),
    async register(email, password) {
      const { user } = await createUserWithEmailAndPassword(session, email, password)
      await sendEmailVerification(user)
    },
    reset: (email) => sendPasswordResetEmail(session, email),
    resend: () => sendEmailVerification(session.currentUser),
    async verified() {
      const user = session.currentUser
      await reload(user)
      if (!user.emailVerified) return false
      await user.getIdToken(true)
      await changed(user)
      return true
    },
    logout: () => signOut(session),
    remove: (user) => deleteUser(user),
  }
}
export function remoteApi(user, current) {
  return async (method, body) => {
    const token = await user.getIdToken()
    if (current()?.uid !== user.uid) throw { status: 401 }
    const r = await fetch('/api/progress', {
      method,
      signal: AbortSignal.timeout(18000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!r.ok)
      throw Object.assign(Error('Account unavailable'), {
        status: r.status,
        retryAfter: Number(r.headers.get('Retry-After')) * 1000,
      })
    return r.json()
  }
}
