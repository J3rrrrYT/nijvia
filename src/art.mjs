const reduced = matchMedia('(prefers-reduced-motion: reduce)')
// Pixel coordinates stay integral. Each pose is painted once to the sprite atlas.
const head = [
  '..xx..........xx..',
  '..xox........xox..',
  '..xapxx....xxpax..',
  '..xappxooooxppax..',
  '.xxaooososs oooaxx.'.replace(' ', ''),
  '.xaoooosooosoooax.',
  'xaooooooooooooooax',
  'xaoowwoooooowwooax',
  'xoooowwwwwwwwoooox',
  'xooowwwppppwwwooox',
  '.xawwwwwxxwwwwwax.',
  '..xwwwwxwwxwwwwx..',
  '...xxwwwwwwwwxx...',
  '.....xxxxxxxx.....',
]
const coat = [
  '...xooowwwwox...',
  '..xooawwwwwaox..',
  '.xsoowwwwwwwox..',
  '.xooowwwwwwwaox.',
  'xooaowwwwwwwaox.',
  'xsoooawwwwwaoox.',
  'xoooxowwwwoxosx.',
  'xaoxowwwwwwxoox.',
  'xowxowwxxwwxowx.',
  '.xwwwwxxxxwwwwx.',
  '..xxxx....xxxx..',
]
const palette = {
  x: '#482d2d',
  o: '#f28a32',
  s: '#c95026',
  a: '#ffba53',
  w: '#fff0ca',
  p: '#f28173',
  b: '#241f2c',
  h: '#fff',
}
const poses = [
  'sit',
  'idle',
  'blink',
  'wag',
  'left',
  'right',
  'up',
  'stretch',
  'reach',
  'play',
  'sleep',
  'cheer',
]
export function mascot() {
  const cat = document.querySelector('#kitten canvas'),
    ctx = cat.getContext('2d')
  const sheet = document.createElement('canvas')
  sheet.width = 36 * 4
  sheet.height = 32 * poses.length
  const pen = sheet.getContext('2d')
  function box(x, y, w, h, c) {
    pen.fillStyle = palette[c]
    pen.fillRect(x, y, w, h)
  }
  const sprite = (rows, x, y) =>
    rows.forEach((r, j) =>
      [...r].forEach((c, i) => {
        if (palette[c]) box(x + i, y + j, 1, 1, c)
      }),
    )
  for (const [row, pose] of poses.entries())
    for (let frame = 0; frame < 4; frame++) {
      pen.setTransform(1, 0, 0, 1, frame * 36, row * 32)
      const high = [0, 1, 2, 1][frame],
        sleep = pose === 'sleep',
        stretch = pose === 'stretch',
        cheer = pose === 'cheer',
        side = pose === 'left' ? -1 : pose === 'right' ? 1 : 0
      const dy = cheer ? -high * 2 : 0,
        shift = pose === 'wag' || pose === 'play' ? high * 2 : high
      // hooked striped tail
      for (const border of [true, false]) {
        for (const [j, [x, y]] of [
          [12, 26],
          [9, 26],
          [6, 25],
          [4, 23],
          [3, 20],
          [3, 17],
          [4 + shift, 15],
          [6 + shift, 14],
        ].entries()) {
          const d = border ? 1 : 0
          box(x - d, y + dy - d, 3 + 2 * d, 3 + 2 * d, border ? 'x' : j === 7 ? 'w' : j % 3 ? 'o' : 's')
        }
      }
      if (sleep || stretch) {
        box(6, 20, 22, 9, 'x')
        box(7, 19, 17, 8, 'o')
        box(9, 18, 13, 2, 'x')
        for (const x of [10, 14, 18]) box(x, 20, 2, 4, 's')
        box(24, 26, stretch ? 10 : 6, 3, 'x')
        box(25, 26, stretch ? 8 : 4, 2, 'w')
      } else sprite(coat, 11, 18 + dy)
      const x = (sleep || stretch ? 14 : 10) + side,
        y =
          dy +
          (sleep ? 13 : stretch ? 10 + high : pose === 'up' ? 3 : pose === 'idle' ? 5 + (high === 2) : 5)
      sprite(head, x, y)
      for (const q of [4, 12]) {
        let eye = x + q + side,
          top = y + (pose === 'up' ? 5 : 6)
        if (sleep || pose === 'blink' || cheer) {
          box(eye, top + 1, 3, 1, 'b')
          if (cheer) box(eye + 1, top, 1, 1, 'b')
        } else {
          box(eye, top, 2, 3, 'b')
          box(eye, top, 1, 1, 'h')
        }
        box(x + q - 1, y + 9, 2, 1, 'p')
      }
      if (['play', 'reach', 'cheer'].includes(pose))
        for (const dir of cheer ? [-1, 1] : [1]) {
          const height = pose === 'play' ? high * 4 : high + 4
          for (const border of [1, 0])
            for (let n = 0; n <= 7; n++) {
              const px = 18 + dir * (5 + n),
                py = 21 + dy - Math.round((n * height) / 5)
              box(
                px - border,
                py - border,
                3 + border * 2,
                3 + border * 2,
                border ? 'x' : n >= 6 ? 'w' : 'o',
              )
            }
        }
      if (cheer || sleep) {
        box(30, 4 + high, 1, 5, 'a')
        box(28, 6 + high, 5, 1, 'a')
      }
    }
  let active = performance.now(),
    until = 0,
    action = '',
    look = 'sit'
  function play(p) {
    action = p
    until = performance.now() + 920
  }
  cat.parentElement.onclick = () => play('play')
  addEventListener('pointermove', (e) => {
    active = performance.now()
    const r = cat.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2

    look =
      Math.hypot(x, y) < 37
        ? 'reach'
        : Math.hypot(x, y) > 155
          ? 'sit'
          : y < -16
            ? 'up'
            : x < 0
              ? 'left'
              : 'right'
    // Mirror only the reaching paw.
    cat.style.scale = x < 0 && look === 'reach' ? '-1 1' : ''
  })
  document.documentElement.onpointerleave = () => {
    look = 'sit'
    cat.style.scale = ''
  }
  addEventListener('keydown', () => (active = performance.now()))
  function draw() {
    const t = performance.now(),
      idle = t - active
    let pose = reduced.matches
      ? 'sit'
      : t < until
        ? action
        : idle > 45000
          ? 'sleep'
          : idle > 43000
            ? 'stretch'
            : look !== 'sit'
              ? look
              : t % 4200 < 170
                ? 'blink'
                : t % 8400 < 2100
                  ? 'wag'
                  : t % 7000 < 3500
                    ? 'idle'
                    : 'sit'
    const frame = reduced.matches
      ? 0
      : Math.floor(t / (pose === 'play' || pose === 'cheer' ? 105 : 330)) % 4
    ctx.clearRect(0, 0, 36, 32)
    ctx.drawImage(sheet, frame * 36, poses.indexOf(pose) * 32, 36, 32, 0, 0, 36, 32)
    cat.dataset.pose = pose
  }
  draw()
  setInterval(draw, 85)
  return () => play('cheer')
}

export function harbour(canvas, dark) {
  const img = new Image(),
    c = canvas.getContext('2d')
  const current = Symbol()
  canvas.current = current
  canvas.width = 1672
  canvas.height = 941
  c.imageSmoothingEnabled = false
  img.src = dark ? '/night.png' : '/day.png'
  function paint() {
    if (!canvas.isConnected || canvas.current !== current) return
    canvas.dataset.scene = dark ? 'night' : 'day'
    c.drawImage(img, 0, 0)
    if (reduced.matches) return
    const t = performance.now() / 1000,
      s = Math.sin
    function light(x, y, r, k) {
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, 'rgba(255,200,98,' + k + ')')
      g.addColorStop(1, 'rgba(255,170,67,0)')
      c.fillStyle = g
      c.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    function layer(x, y, w, h, dx, dy, polygon) {
      c.save()
      if (polygon) {
        c.beginPath()
        for (const [a, b] of polygon) c.lineTo(a + dx, b + dy)
        c.closePath()
        c.clip()
      }
      c.drawImage(img, x, y, w, h, x + dx, y + dy, w, h)
      c.restore()
    }
    // Sample narrow bands of open sea for independent ripples and reflections.
    for (let i = 0; i < 65; i++) {
      const x = (i * 397) % (dark ? 1460 : 1550),
        y = 520 + ((i * 79) % (dark ? 158 : 197))
      if (
        (dark && ((x > 840 && x < 1100) || (y > 610 && x > 690) || (x < 700 && x > 425 && y < 565))) ||
        (!dark && (x > 1070 || x < 195))
      )
        continue
      layer(x, y, 40 + (i % 5) * 10, 4, Math.round(s(t * 1.4 + i) * 9), 0)
      c.fillStyle = 'rgba(255,231,172,' + (0.13 + 0.13 * s(t * 1.6 + i)) + ')'
      c.fillRect(x + 14 * s(t + i), y, 23, 3)
    }
    if (dark) {
      layer(530, 390, 146, 174, 0, Math.round(3 * s(t)), [
        [539, 512],
        [615, 392],
        [663, 524],
        [671, 532],
        [649, 559],
        [550, 559],
        [537, 536],
        [609, 531],
        [609, 515],
      ])
      light(808, 698, 90, 0.35 + 0.13 * s(t * 5))
      for (const [x, y] of [
        [1445, 191],
        [1367, 294],
        [1248, 362],
        [957, 498],
        [1129, 493],
        [1397, 412],
        [1577, 463],
      ])
        light(x, y, 37, 0.31 + 0.14 * s(t * 2 + x))
      for (let i = 0; i < 44; i++) {
        c.fillStyle = 'rgba(255,235,195,' + (0.48 + 0.45 * s(i + t * 1.3)) + ')'
        c.fillRect((i * 97) % 1570, (i * 113) % 167, 4, 4)
      }
      const f = t % 23
      if (f < 1)
        for (let j = 0; j < 23; j++) {
          c.fillStyle = 'rgba(255,244,213,' + (1 - j / 23) * s(f * Math.PI) + ')'
          c.fillRect(1110 - f * 355 + j * 5, 35 + f * 128 - j * 2, 7, 3)
        }
    } else {
      layer(1480, 471, 110, 41, 0, Math.round(2 * s(t * 1.6)), [
        [1483, 476],
        [1537, 486],
        [1584, 475],
        [1574, 504],
        [1494, 505],
      ])
      for (let i = 0; i < 3; i++) {
        let x = ((t * 45 + i * 50) % 2550) - 200,
          y = 160 + 22 * s(t + i) + i * 28
        c.fillStyle = '#fffaf1'
        for (let j = -5; j <= 5; j++)
          c.fillRect(x + 4 * j, y + Math.round(Math.abs(j) * s(4 * t + i)) * 3, 5, 4)
      }
    }
    // Clouds, breathing and the dock cat's twitching ears use separate layers.
    c.fillStyle = dark ? '#6581a037' : '#fffff95c'
    for (let i = 0; i < 3; i++) {
      const x = ((t * 5 + 470 * i + 400) % 1920) - 220,
        y = 56 + i * 75
      for (const [a, b, w] of [
        [0, 0, 163],
        [29, -8, 98],
        [64, -16, 63],
        [76, -24, 27],
      ])
        c.fillRect(x + a, y + b, w, 9)
    }
    const d = Math.round(s(2 * t) * 2)
    if (dark) {
      layer(939, 551, 145, 141, 0, d, [
        [943, 639],
        [999, 563],
        [1035, 556],
        [1079, 597],
        [1062, 657],
        [1027, 690],
        [968, 675],
      ])
      layer(1081, 676, 55, 48, 0, Math.round(2 * s(4 * t)))
    } else {
      layer(1297, 555, 92, 85, 0, d, [
        [1300, 585],
        [1330, 561],
        [1376, 574],
        [1386, 609],
        [1363, 638],
        [1319, 631],
      ])
      layer(1196, 653, 40, 35, 0, Math.round(2 * s(4 * t)))
    }
    setTimeout(paint, 80)
  }
  img.onload = paint
}
