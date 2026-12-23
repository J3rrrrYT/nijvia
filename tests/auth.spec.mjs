import { test, expect } from '@playwright/test'
import { build } from 'esbuild'
import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { api } from '../api.mjs'
import { demo, repository } from './fixture.mjs'
test.use({ serviceWorkers: 'block' })
test.skip(process.env.AUTH_EMULATOR !== '1', 'Start local Firebase Auth Emulator first')
const emulator = 'http://localhost:9099'
const endpoint = emulator + '/identitytoolkit.googleapis.com/v1/accounts:'
const env = demo()
const repo = repository(env)
async function intercept(page) {
  await page.context().grantPermissions(['local-network-access'], { origin: env.APP_ORIGIN })
  const source = await readFile('src/auth.mjs', 'utf8')
  const script = await build({
    stdin: {
      contents:
        "import {connectAuthEmulator} from 'firebase/auth';" +
        source.replace(
          'await setPersistence',
          `connectAuthEmulator(session,'${emulator}',{disableWarnings:true});await setPersistence`,
        ),
      resolveDir: process.cwd(),
    },
    format: 'esm',
    bundle: true,
    write: false,
  })
  await page.route('**/auth-*.js', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: script.outputFiles[0].text }),
  )
  await page.route('**/api/**', async (route) => {
    const r = route.request()
    const result = await api(
      new Request(r.url(), {
        headers: r.headers(),
        body: r.postData() ?? undefined,
        method: r.method(),
      }),
      env,
      'test',
      async (url, opts) =>
        url.includes('accounts:lookup')
          ? fetch(endpoint + 'lookup?key=demo-only', opts)
          : repo.request(url, opts),
    )
    return route.fulfill({
      status: result.status,
      contentType: 'application/json',
      body: await result.text(),
    })
  })
  await page.route('http://localhost:8080/', async (route) => {
    const r = await route.fetch()
    const headers = r.headers()
    headers['content-security-policy'] = headers['content-security-policy']
      .replace("connect-src 'self'", "connect-src 'self' " + emulator)
      .replace("frame-src 'self'", "frame-src 'self' " + emulator)
    await route.fulfill({ response: r, headers })
  })
  await page.goto('/')
}
const go = (page, act) =>
  page
    .locator('[data-act="' + act + '"]:visible')
    .last()
    .click()
async function credentials(page, email, password) {
  await page.fill('#email', email)
  await page.fill('#password', password)
  await page.click('[data-submit]')
}
async function emailAction(email, type, operation, newPassword) {
  const url = emulator + '/emulator/v1/projects/demo-nijvia/oobCodes'
  let code
  await expect
    .poll(async () => {
      const { oobCodes } = await (await fetch(url)).json()
      code = oobCodes.find((row) => row.email === email && row.requestType === type)?.oobCode
      return !!code
    })
    .toBe(true)
  const r = await fetch(endpoint + operation + '?key=demo-only', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ oobCode: code, newPassword }),
  })
  expect(r.ok).toBeTruthy()
}
test('Firebase emulator registration, verification, merge, persistence, password reset, second device and deletion', async ({
  page,
  browser,
}) => {
  test.setTimeout(60000)
  const email = randomUUID() + '@example.invalid',
    first = randomUUID(),
    second = randomUUID()
  await intercept(page)
  await go(page, 'guest')
  await go(page, 'course:SQL')
  await go(page, 'level:SQL:1')
  await go(page, 'account')
  await go(page, 'email')
  await go(page, 'signup')
  await credentials(page, email, first)
  await expect(page.locator('#heading')).toContainText('Check your inbox')
  await emailAction(email, 'VERIFY_EMAIL', 'update')
  await go(page, 'verified')
  await expect(page.locator('#heading')).toContainText('keep your progress')
  await go(page, 'keep')
  await expect(page.locator('nav')).toContainText('Account')
  await expect(page.locator('main')).toContainText('Resume SQL')
  await expect.poll(() => repo.files.size, { timeout: 10000 }).toEqual(1)
  await page.reload()
  await expect(page.locator('nav')).toContainText('Account')
  await go(page, 'account')
  await go(page, 'logout')
  await go(page, 'email')
  await page.fill('#email', email)
  await go(page, 'resetPassword')
  await emailAction(email, 'PASSWORD_RESET', 'resetPassword', second)
  const other = await browser.newPage({ serviceWorkers: 'block' })
  await intercept(other)
  await go(other, 'email')
  await credentials(other, email, second)
  await expect(other.locator('main')).toContainText('Resume SQL')
  await go(other, 'course:SQL')
  await expect(other.locator('h1')).toHaveText('COUNT')
  await go(other, 'account')
  await go(other, 'delete')
  await go(other, 'confirmDelete')
  await expect(other.locator('h1')).toContainText('Learn')
  await expect.poll(() => repo.files.size).toEqual(0)
  await other.close()
})
test('Firebase Google provider popup in emulator', async ({ page }) => {
  await intercept(page)
  const opening = page.context().waitForEvent('page', { timeout: 10000 })
  await go(page, 'google')
  const popup = await opening
  await popup.setViewportSize({ width: 640, height: 760 })
  await popup.waitForLoadState('load')
  await popup.getByText(/add new account/i).click()
  await popup.getByText(/auto-generate user information/i).click({ timeout: 4000 })
  await popup.getByRole('button', { name: /sign in with google.com/i }).click()
  await expect(page.locator('nav')).toContainText('Account')
  await go(page, 'account')
  await go(page, 'logout')
  await expect(page.locator('h1')).toContainText('Learn')
})
