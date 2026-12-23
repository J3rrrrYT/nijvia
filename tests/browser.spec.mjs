import { test, expect } from '@playwright/test'
const go = (page, name) => page.locator('[data-act="' + name + '"]').click()
const visit = (page) => page.goto('/')
const start = async (page, s) => {
  await go(page, 'course:' + s)
  await go(page, 'level:' + s + ':0')
}
const editor = (page) => page.locator('.cm-content')
const code = async (page, value) => {
  await editor(page).focus()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(value)
  await page.keyboard.press('ControlOrMeta+Enter')
}
test('missing Firebase settings keep both sign-in buttons connected to guest access', async ({ page }) => {
  await page.route('**/api/config', route => route.fulfill({json:{}}))
  await visit(page)
  for (const method of ['google', 'email']) {
    await go(page, method)
    await expect(page.locator('dialog')).toContainText('unavailable')
    if (method === 'google') await page.locator('#close').click()
  }
  await page.locator('dialog [data-act=guest]').click()
  await expect(page.locator('h1')).toContainText('master')
})
test('welcome, guest and classroom fit desktop screens', async ({ page }, info) => {
  await visit(page)
  for (const screen of [
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
  ]) {
    const [width, height] = screen
    await page.setViewportSize({ width, height })
    await expect(page.locator('h1')).toContainText('Learn')
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 2),
    ).toBeTruthy()
    if (width === 1366) await page.screenshot({ path: info.outputPath('welcome.png') })
  }
  await go(page, 'guest')
  await expect(page.locator('h1')).toContainText('master')
  const snapshot = () =>
    page.locator('.sea').evaluate((c) =>
      c
        .getContext('2d')
        .getImageData(0, 0, 1672, 640)
        .data.reduce((a, b) => a + b, 0),
    )
  const first = await snapshot()
  await page.waitForTimeout(600)
  expect(await snapshot()).not.toEqual(first)
  await page.locator('#theme').click()
  await expect(page.locator('html')).toHaveClass('dark')
  await expect(page.locator('.sea')).toHaveAttribute('data-scene', 'night')
  await page.locator('#kitten').click()
  await expect(page.locator('#kitten canvas')).toHaveAttribute('data-pose', 'play')
  await page.waitForTimeout(1000)
  await expect(page.locator('#kitten canvas')).toHaveAttribute('data-pose', 'reach')
  await page.setViewportSize({ width: 1366, height: 768 })
  await expect(page.locator('.sea')).toHaveAttribute('data-scene', 'night')
  await page.screenshot({ path: info.outputPath('home.png') })
  await expect(page.locator('body')).not.toContainText(
    /(play|pause) scene|export progress|import backup/i,
  )
  await start(page, 'SQL')
  await expect(page.locator('[data-act="previous"]')).toHaveCount(0)
  await go(page, 'next')
  for (const [width, height] of [
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    if (width === 1366) await page.screenshot({ path: info.outputPath('editor.png') })
  }
})
for (const [s, valid, bad] of [
  ['SQL', 'select coins from cargo', 'select item from cargo'],
  ['Python', 'print(data)', 'print("Tea")'],
]) {
  test(s + ' example, practice, draft, reload, retries and XP', async ({ page }) => {
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text())
    })
    page.on('pageerror', (e) => console.log(e.message))
    await visit(page)
    await go(page, 'guest')
    await start(page, s)
    await go(page, 'next')
    await go(page, 'run')
    await expect(page.locator('#feedback')).toContainText('Change a value', { timeout: 8500 })
    if (s === 'Python') await expect(page.locator('#view')).toContainText('Execution trace')
    await go(page, 'next')
    await code(page, bad)
    await expect(page.locator('#feedback')).toHaveClass('error')
    await page.reload()
    await go(page, 'course:' + s)
    await expect(editor(page)).toContainText(bad)
    await code(page, valid)
    await expect(page.locator('#feedback')).toContainText('+10 XP')
    await go(page, 'run')
    await expect(page.locator('#feedback')).toContainText('Correct again')
    await expect(page.locator('nav')).toContainText('10 XP')
    await page.locator('#logo').click()
    await go(page, 'account')
    await go(page, 'logout')
    await expect(page.locator('h1')).toContainText('Learn')
    await go(page, 'guest')
    await expect(page.locator('nav')).toContainText('10 XP')
  })
}
test('placement mixes concepts and real code without granting XP', async ({ page }) => {
  await visit(page)
  await go(page, 'guest')
  await go(page, 'course:SQL')
  await go(page, 'level:SQL:3')
  await go(page, 'answer:1')
  await go(page, 'answer:1')
  await code(page, 'select port,item from cargo order by port, item desc')
  await go(page, 'answer:1')
  await go(page, 'answer:1')
  await code(page, 'select id,item,sum(coins) over(order by id) from cargo order by id')
  await expect(page.locator('main')).toContainText('6 of 6')
  await go(page, 'level:SQL:2')
  await expect(page.locator('h1')).toHaveText('Named queries')
  await expect(page.locator('nav')).toContainText('0 XP')
  await go(page, 'journey')
  await go(page, 'jump:0')
  await expect(page.locator('h1')).toHaveText('What is data?')
  await go(page, 'answer:0')
  await expect(page.locator('#why')).toContainText('Try again')
  await go(page, 'answer:1')
  await expect(page.locator('#why')).toContainText('Correct')
  await page.locator('[data-port=Coral]').click()
  await expect(page.locator('#view')).toContainText('325 coins')
  await go(page, 'next')
  await page.locator('.cm-content').getByText('SELECT', { exact: true }).click()
  await expect(page.locator('#view')).toContainText('chooses the columns')
  await go(page, 'bigger')
  await expect(editor(page)).toHaveCSS('font-size', '15px')
})
test('Python placement and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page)
  await go(page, 'guest')
  await go(page, 'course:Python')
  await go(page, 'level:Python:3')
  for (let i = 0; i < 6; i++) await go(page, 'skip')
  await expect(page.locator('h1')).toContainText('Beginner')
  await expect(page.locator('#kitten canvas')).toHaveAttribute('data-pose', 'sit')
})
test('guest offline reload, isolated execution and no account traffic', async ({
  page,
  context,
  browserName,
}) => {
  let requests = 0
  page.on('request', (r) => {
    if (r.url().includes('/api/progress')) requests++
  })
  await visit(page)
  await go(page, 'guest')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await start(page, 'Python')
  await go(page, 'next')
  await context.setOffline(true)
  await page.reload()
  await go(page, 'course:Python')
  await go(page, 'run')
  await expect(page.locator('#feedback')).toContainText('Change a value')
  await code(page, 'while True:\n    pass')
  await expect(page.locator('#feedback')).toContainText('Time limit', { timeout: 9000 })
  expect(requests).toEqual(0)
})
test('each reference answer earns one completion in the browser', async ({ page, browserName }) => {
  test.skip(!process.env.FULL_LESSONS, 'Set FULL_LESSONS=1 to test all 160 lessons')
  test.setTimeout(360000)
  await visit(page)
  await go(page, 'guest')
  for (const s of ['SQL', 'Python']) {
    await start(page, s)
    for (let i = 0; i < 80; i++) {
      await go(page, 'next')
      await go(page, 'run')
      await expect(page.locator('#feedback'), s + ' guided ' + (i + 1)).toContainText('Change a value')
      await go(page, 'next')
      await go(page, 'hint')
      const solution = await page.locator('dialog pre').textContent()
      await page.locator('#close').click()
      await code(page, solution)
      await expect(page.locator('#feedback'), s + ' practice ' + (i + 1)).toContainText('+10 XP')
      await go(page, 'next')
    }
    await page.locator('#close').click()
  }
  await expect(page.locator('nav')).toContainText('1600 XP')
  await expect(page.locator('.track').filter({ hasText: '100%' })).toHaveCount(2)
})
