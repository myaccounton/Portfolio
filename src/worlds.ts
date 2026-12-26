import { createPassage } from './passage'

export function createWorlds(onChapter: (index: number) => void) {
  const abort = new AbortController()
  const { signal } = abort
  const observers: (ResizeObserver | IntersectionObserver)[] = []
  const canvas = document.querySelector<HTMLCanvasElement>('#form')!,
    ctx = canvas.getContext('2d')!
  const tau = Math.PI * 2
  let seed = 1
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function disk(
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    color: string | CanvasGradient,
  ) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fill()
  }
  function star(c: CanvasRenderingContext2D, x: number, y: number, size: number) {
    c.save()
    c.translate(x, y)
    c.scale(size, size)
    c.fillStyle = '#fff'
    c.beginPath()
    c.moveTo(0, -1)
    for (let i = 0; i < 4; i++) {
      c.quadraticCurveTo(0, 0, 0.78, 0)
      c.rotate(tau / 4)
    }
    c.fill()
    c.restore()
  }

  let time = 0,
    last = 0,
    frame = 0,
    visible = true
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let playing = !reduce.matches
  let cursorX = 0,
    cursorY = 0,
    tiltX = 0,
    tiltY = 0
  canvas.addEventListener(
    'pointermove',
    (e) => {
      cursorX = e.offsetX / canvas.clientWidth - 0.5
      cursorY = e.offsetY / canvas.clientHeight - 0.5
    },
    { signal },
  )
  canvas.addEventListener(
    'pointerleave',
    () => {
      cursorX = cursorY = 0
    },
    { signal },
  )
  // Cache the lensed disk. Coordinates are measured in shadow radii.
  const sky = document.createElement('canvas')
  const light = sky.getContext('2d')!
  const clamp = (x: number) => Math.max(0, Math.min(1, x))
  const smooth = (x: number) => {
    const v = clamp(x)
    return v * v * (3 - 2 * v)
  }
  function scene() {
    const width = Math.min(1320, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.65)))
    if (!width || (width === sky.width && sky.dataset.ready)) return
    const height = Math.round(width / 1.15)
    canvas.width = sky.width = width
    canvas.height = sky.height = height
    const image = light.createImageData(width, height)
    const pixels = image.data
    const radius = width * 0.172
    const { sin, cos, sqrt, abs, exp } = Math
    let noise = 4321
    function filament(v: number) {
      return 1 + 0.19 * sin(118 * v + sin(24 * v) * 2) + 0.12 * sin(253 * v) + 0.07 * cos(601 * v)
    }
    for (let j = 0, p = 0; j < height; j++) {
      const y = (j - height / 2) / radius
      for (let i = 0; i < width; i++, p += 4) {
        const x = (i - width / 2) / radius,
          r = sqrt(x * x + y * y)
        const side = clamp(0.5 + x * 0.36)
        const edge = smooth((2.88 - abs(x)) / 0.86) * smooth((2.44 - abs(y)) / 0.64)
        const ring = r - 1
        const outside = smooth((ring + 0.008) * 130)
        // The far side of the disk wraps above and below the shadow.
        const warp = sqrt(x * x + y * y * (y < 0 ? 0.79 : 0.93))
        const d = warp - 1.08
        const arc = exp(-abs(d) * 12) * filament(warp + 0.012 * x) * (y < 0 ? 1.22 : 0.58)
        const photon = 1.9 * exp(-abs(ring) * 110) + 0.35 * exp(-abs(ring) * 18)
        const halo = exp(-abs(ring) * 3.2) * 0.35
        // A foreshortened near edge crosses in front of the dark center.
        const heightAbove = y - 0.16 * exp(-x * x * 0.68)
        const v = heightAbove / (0.105 + 0.028 * abs(x))
        const dust = filament(v * 0.08 + 0.034 * x + 0.003 * sin(7 * x))
        const band = (2.4 * exp(-abs(v) * 4) + 0.59 * exp(-abs(v) * 0.98)) * dust
        const diskLight = band * (1.28 - 0.34 * abs(x)) * (1.12 - 0.52 * side)
        noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0
        const grain = 0.84 + 0.32 * (noise / 4294967296)
        const energy = Math.max(0, ((photon + arc + halo) * outside + diskLight) * grain)
        const alpha = edge * Math.max(1 - outside, clamp(energy * 5))
        if (!alpha) continue
        const e = (energy / Math.max(0.001, alpha)) * edge
        pixels[p] = 255 * (1 - exp(-e * (0.58 + 0.48 * side)))
        pixels[p + 1] = 255 * (1 - exp(-e * (0.91 - 0.47 * side)))
        pixels[p + 2] = 255 * (1 - exp(-e * 2.7))
        pixels[p + 3] = 255 * alpha
      }
    }
    light.putImageData(image, 0, 0)
    sky.dataset.ready = 'true'
    draw()
  }
  let passage = 0
  function draw() {
    if (playing) {
      tiltX += (cursorX - tiltX) * 0.08
      tiltY += (cursorY - tiltY) * 0.08
    }
    const w = canvas.width,
      h = canvas.height
    ctx.resetTransform()
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.rotate(-0.24 + tiltX * 0.16 + 0.018 * Math.sin(time * 0.36))
    ctx.scale(1, 1 + tiltY * 0.065)
    ctx.drawImage(sky, -w / 2, -h / 2)
    ctx.scale(w * 0.172, w * 0.172)
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 440; i++) {
      const orbit = 1.12 + ((i * 37) % 173) / 121
      const a = i * 2.4 + (time * 0.62) / Math.pow(orbit, 1.5)
      const x = orbit * Math.cos(a)
      const y = orbit * 0.095 * Math.sin(a) + 0.09 * Math.exp(-x * x)
      if (Math.sin(a) < 0 && Math.abs(x) < 1) continue
      ctx.globalAlpha = 0.18 + 0.25 * (1 + Math.sin(a + i))
      disk(ctx, x, y, 0.002 + (i % 7) * 0.0009, '#bcdcff')
    }
    for (let i = 0; i < 100; i++) {
      const angle = i * 2.4 + time * 0.027
      const r = 1.29 + ((i * 17) % 99) * 0.009
      const x = Math.cos(angle) * r,
        y = Math.sin(angle) * r
      ctx.globalAlpha = 0.44 + 0.27 * Math.sin(i + time)
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x * (1.005 + passage * 0.21), y * (1.005 + passage * 0.21))
      ctx.strokeStyle = '#bddbff'
      ctx.lineWidth = 0.006
      ctx.stroke()
    }
    ctx.restore()
  }
  // Travel toward the shadow as the introduction leaves the viewport.
  function travel(box: DOMRect) {
    const p = playing && !reduce.matches ? clamp((80 - box.top) / box.height) : 0
    passage = smooth((p - 0.05) / 0.79)
    canvas.style.pointerEvents = passage ? 'none' : ''
    chapters[0].style.setProperty('--shade', String(smooth(p / 0.34)))
    if (p >= 0.85) {
      canvas.style.transform = ''
      canvas.style.opacity = '0'
      return
    }
    if (!passage) {
      canvas.style.transform = ''
      canvas.style.opacity = ''
      return
    }
    const frame = canvas.parentElement!.getBoundingClientRect()
    const dx = innerWidth / 2 - frame.left - frame.width / 2
    const dy = innerHeight * 0.46 - frame.top - frame.height / 2
    const zoom = 1 + passage * passage * 6.8
    canvas.style.transform =
      'translate(' + dx * passage + 'px,' + dy * passage + 'px) scale(' + zoom + ')'
    canvas.style.opacity = String(1 - smooth((p - 0.3) / 0.55))
  }
  let skill = 0,
    hasModel = false
  const chapters = [...document.querySelectorAll('section')]

  let current = -1
  const views = chapters.map((section, n) => {
    if (!n) return
    const surface = section.querySelector<HTMLCanvasElement>('canvas.land')!
    const c = surface.getContext('2d')!
    const ink = getComputedStyle(section).getPropertyValue('--accent').trim()
    let w = 0,
      h = 0,
      x = 0,
      y = 0,
      r = 0,
      near = false
    const paint = () => {
      if (!near || !w) return
      seed = n * 123
      const t = time
      c.clearRect(0, 0, w, h)
      const haze = c.createRadialGradient(x, y, 0, x, y, r * 2.1)
      haze.addColorStop(0, ink + '55')
      haze.addColorStop(1, ink + '00')
      c.fillStyle = haze
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 260; i++) {
        const sx = rand() * w,
          sy = rand() * h
        disk(c, sx, sy, rand() * 1.15, ink + '88')
        if (i % 35 === 0) star(c, sx, sy, 3 + Math.sin(i + t) * 1.5)
      }
      c.save()
      c.translate(x, y)
      c.scale(r / 220, r / 220)
      function line(points: number[][], color: string, width = 1) {
        c.strokeStyle = color
        c.lineWidth = width
        c.beginPath()
        for (const [a, b] of points) c.lineTo(a, b)
        c.stroke()
      }
      if (n === 1) {
        // Towers with lit windows and passing trains of light.
        for (let k = 0; k < 3; k++) {
          for (let j = -800; j < 800; j += 32) {
            const top = 170 + k * 44 - rand() * 220
            c.fillStyle = ['#14405d', '#102642', '#08162b'][k]
            c.fillRect(j, top, 31, 470)
            line(
              [
                [j, top + 52],
                [j, top],
                [j + 29, top],
              ],
              ink + 'aa',
            )
            if (rand() < 0.3)
              line(
                [
                  [j + 14, top],
                  [j + 14, top - 23],
                ],
                ink,
              )
            for (let i = 0; i < 9; i++) {
              c.fillStyle = rand() > 0.65 ? ink + '99' : '#33628577'
              c.fillRect(j + 4, top + i * 9 + 7, rand() * 21 + 2, 2)
            }
          }
        }
        for (let j = 0; j < 4; j++) {
          const a = ((t * 105 + j * 336) % 1550) - 840
          line(
            [
              [a, j * 34],
              [a + 92, j * 34],
            ],
            ink,
            2,
          )
          disk(c, a + 92, j * 34, 3, 'white')
        }
      } else if (n === 2) {
        if (hasModel) {
          c.restore()
          return
        }
        // A rotating dual pyramid projected through a perspective camera.
        const sides = [6, 4, 8, 5][skill]
        const nodes = [
          [0, -184, 0],
          [0, 184, 0],
        ]
        for (let i = 0; i < sides; i++) {
          const a = (i * tau) / sides + t * 0.32
          nodes.push([175 * Math.cos(a), 0, 175 * Math.sin(a)])
        }
        const points = nodes.map(([x, y, z]) => {
          const depth = z * 0.94 + y * 0.34,
            k = 700 / (700 - depth)
          return [k * x, k * (y * 0.94 - z * 0.34), depth]
        })
        const faces = []
        for (let i = 0; i < sides; i++)
          for (const pole of [0, 1]) {
            const tri = [points[pole], points[i + 2], points[((i + 1) % sides) + 2]]
            faces.push({ tri, z: tri.reduce((v, p) => v + p[2], 0) / 3 })
          }
        c.rotate(-0.24)
        for (const { tri, z } of faces.sort((a, b) => a.z - b.z)) {
          line([...tri, tri[0]], ink + 'aa', 1.25)
          c.fillStyle = 'rgba(82,232,202,' + (0.13 + z * 0.0008) + ')'
          c.fill()
        }
        for (const [x, y] of points) disk(c, x, y, 4, '#ecffff')
        star(c, 0, 0, 22 + 4 * Math.sin(t))
      } else if (n === 3) {
        const sun = c.createLinearGradient(0, -160, 0, 100)
        sun.addColorStop(0, '#fff5bd')
        sun.addColorStop(1, '#ff522a')
        disk(c, 0, -24, 138, sun)
        for (let k = 0; k < 6; k++) {
          const ridge = []
          for (let a = -1800; a <= 1800; a += 6) {
            const b =
              45 +
              k * 39 +
              Math.sin(a * 0.016 + 3 * k) * 57 +
              Math.cos(a * 0.059 + k) * 11 +
              rand() * 10
            ridge.push([a, b])
          }
          line(ridge, ink + '77')
          c.lineTo(1800, 550)
          c.lineTo(-1800, 550)
          c.fillStyle = ['#a54a38', '#763444', '#52233b', '#32182f', '#160e20', '#090917'][k]
          c.fill()
        }
        for (let j = 0; j < 65; j++)
          disk(c, rand() * 600 - 300, 240 - ((rand() * 520 + t * 13) % 520), rand() * 2, ink)
      } else if (n === 4) {
        // Draw each orbit behind the moon, then its near arc in front.
        c.rotate(-0.33)
        function rings(front: boolean) {
          for (let j = 0; j < 3; j++) {
            const a = 172 + j * 32,
              b = 44 + j * 16,
              angle = (t * (0.32 - j * 0.065) + j * 2.1 + 0.5) % tau
            c.strokeStyle = ink + (j === 1 ? 'b0' : '66')
            c.beginPath()
            c.ellipse(0, 0, a, b, 0, front ? 0 : Math.PI, front ? Math.PI : tau)
            c.stroke()
            if (angle < Math.PI === front) {
              c.save()
              c.translate(a * Math.cos(angle), b * Math.sin(angle))
              c.shadowColor = ink
              c.shadowBlur = 15
              disk(c, 0, 0, 5 + j, ink)
              disk(c, -2, -2, 3, 'white')
              c.restore()
            }
          }
        }
        rings(false)
        const moon = c.createRadialGradient(40, 18, 10, 0, 0, 121)
        for (const [offset, color] of [
          [0, '#070c21'],
          [0.57, '#10234b'],
          [0.82, '#416db1'],
          [0.96, '#a3dfff'],
          [1, '#f4ffff'],
        ] as const)
          moon.addColorStop(offset, color)
        c.save()
        c.shadowColor = '#69aeff'
        c.shadowBlur = 32
        disk(c, 0, 0, 120, moon)
        c.restore()
        c.save()
        c.beginPath()
        c.arc(0, 0, 119, 0, tau)
        c.clip()
        c.rotate(t * 0.025)
        for (let j = 0; j < 140; j++) {
          const a = rand() * tau,
            d = 119 * Math.sqrt(rand()),
            size = 1 + rand() ** 4 * 12
          const u = d * Math.cos(a),
            v = d * Math.sin(a)
          disk(c, u, v + 1, size, '#d9eeff24')
          disk(c, u, v, size, '#02092445')
        }
        c.restore()
        rings(true)
        for (let j = 0; j < 4; j++)
          star(
            c,
            Math.cos(j * 1.65 + 0.6) * 186,
            Math.sin(j * 1.65 + 0.6) * 165,
            9 + 4 * Math.sin(t * 1.5 + j),
          )
      } else {
        for (let j = 0; j < 5; j++) {
          c.strokeStyle = ink + '80'
          c.beginPath()
          c.arc(0, -40, 20 + ((j * 40 + t * 20) % 200), 0, tau)
          c.stroke()
        }
        star(c, 0, -40, 32)
        for (let j = 0; j < 85; j++) {
          const a = (rand() - 0.5) * (170 + j * 5)
          line(
            [
              [a, 65 + j * 2],
              [a + rand() * 52, 65 + j * 2],
            ],
            ink + '88',
          )
        }
        for (let j = 0; j < 20; j++) {
          const wave = []
          for (let a = -800; a < 800; a += 8)
            wave.push([a, 70 + j * 9 + Math.sin(a * 0.022 + t + j * 0.34) * 6])
          line(wave, ink + '66')
        }
      }
      c.restore()
    }
    const resize = new ResizeObserver(() => {
      w = surface.clientWidth
      h = surface.clientHeight
      const scale = Math.min(1.4, devicePixelRatio, 1800 / Math.max(w, h))
      surface.width = w * scale
      surface.height = h * scale
      c.scale(scale, scale)
      const small = matchMedia('(max-width:900px)').matches
      x = small ? w / 2 : w * (n === 3 ? 0.24 : n === 4 ? 0.71 : 0.75)
      y =
        n === 1
          ? small
            ? 125
            : 195
          : small
            ? h - Math.min(165, w * 0.36)
            : n === 3
              ? h * 0.68
              : h * 0.5
      r = small ? Math.min(w * 0.31, 128) : Math.min(w * 0.188, 258)
      paint()
    })
    resize.observe(surface)
    const watch = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting
      paint()
    })
    watch.observe(section)
    observers.push(resize, watch)
    return paint
  })
  const progress = document.querySelector<HTMLElement>('.progress')!
  const renderPassage = createPassage(document.querySelector<HTMLCanvasElement>('#passage')!)
  function update() {
    let boundary = ''
    let boundaryY = 0
    progress.style.transform =
      'scaleX(' + scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) + ')'
    // Move only scenery through depth. Text stays fixed to the document.
    for (const chapter of chapters) {
      const box = chapter.getBoundingClientRect()
      if (chapter === chapters[0]) {
        travel(box)
        continue
      }
      if (
        playing &&
        !reduce.matches &&
        chapter.id !== 'work' &&
        box.top > innerHeight * 0.2 &&
        box.top < innerHeight * 0.98 &&
        Math.abs(box.top - innerHeight * 0.59) < Math.abs(boundaryY - innerHeight * 0.59)
      ) {
        boundary = chapter.id
        boundaryY = box.top
      }
      if (box.bottom < 0 || box.top > innerHeight) continue
      const offset =
        playing && !reduce.matches ? Math.min(1, Math.max(-1, (box.top - 80) / innerHeight)) : 0
      const art = chapter.querySelector('canvas')!
      art.style.opacity = String((chapter.id === 'work' ? 0.58 : 1) * (1 - Math.abs(offset) * 0.47))
      art.style.transform =
        'translateX(-50%) ' +
        'perspective(1100px) translateZ(' +
        -offset * 138 +
        'px) rotateX(' +
        offset * 8 +
        'deg)'
    }
    renderPassage(boundary, boundaryY)
    let active = 0
    chapters.forEach((s, i) => {
      if (s.getBoundingClientRect().top <= innerHeight * 0.38) active = i
    })
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1)
      active = chapters.length - 1
    if (active === current) return
    current = active
    onChapter(active)
  }
  function tick(now: number) {
    if (now - last >= (innerWidth < 700 ? 50 : 40)) {
      time += Math.min(80, now - last) / 1000
      last = now
      if (visible && passage < 1) draw()
      views.forEach((paint) => paint?.())
    }
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    update()
    if (playing && !document.hidden) frame = requestAnimationFrame(tick)
  }
  window.addEventListener('scroll', update, { passive: true, signal })
  window.addEventListener('resize', update, { signal })
  document.addEventListener('visibilitychange', sync, { signal })
  const resize = new ResizeObserver(scene)
  const watch = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
  })
  resize.observe(canvas)
  watch.observe(canvas)
  observers.push(resize, watch)
  scene()
  sync()
  return {
    setMotion(value: boolean) {
      playing = value
      sync()
    },
    select(index: number, webgl: boolean) {
      skill = index
      hasModel = webgl
      views[2]?.()
    },
    dispose() {
      abort.abort()
      cancelAnimationFrame(frame)
      observers.forEach((observer) => observer.disconnect())
    },
  }
}
