// Shared, scroll-driven layer behind the chapters. No independent animation loop.
const tau = 2 * Math.PI
const { sin, cos } = Math
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => v * v * (3 - 2 * v)

export function createPassage(surface: HTMLCanvasElement) {
  const c = surface.getContext('2d')!
  let last = ''
  function glow(x: number, y: number, r: number, tint: string) {
    const gradient = c.createRadialGradient(x, y, 0, x, y, r)
    gradient.addColorStop(0, tint)
    gradient.addColorStop(1, tint.slice(0, 7) + '00')
    c.fillStyle = gradient
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  function dot(x: number, y: number, r: number, fill: string | CanvasGradient) {
    c.fillStyle = fill
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fill()
  }
  return function render(id: string, top: number) {
    if (!id) {
      surface.hidden = true
      last = ''
      return
    }
    const w = innerWidth,
      h = innerHeight
    const key = [w, h, id, Math.round(top)].join('/')
    if (last === key) return
    last = key
    const dpr = Math.min(devicePixelRatio, 1.5, 1800 / Math.max(w, h))
    if (surface.width !== Math.round(w * dpr) || surface.height !== Math.round(h * dpr)) {
      surface.width = Math.round(w * dpr)
      surface.height = Math.round(h * dpr)
    }
    surface.hidden = false
    const p = ease(clamp((0.98 - top / h) / 0.78))
    const radius = Math.min(w * 0.16, h * 0.15)
    surface.style.opacity = String(Math.sin(Math.PI * p) ** 0.8)
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.clearRect(0, 0, w, h)
    c.save()
    c.translate(0, top)
    if (id === 'skills') {
      // Neon lanes fold into a rotating constellation over the lab.
      const cx = w * (w < 900 ? 0.54 : 0.75)
      glow(cx, 0, radius * 2.5, '#29cfc54d')
      for (let i = 0; i < 30; i++) {
        const angle = (i * tau) / 30 + p * 2
        const y = (i - 15) * radius * 0.13
        const x = cx + radius * (1.5 + 0.5 * sin(i)) * cos(angle)
        const endY = radius * sin(angle) * 0.72
        const start = -w * 0.12
        c.beginPath()
        c.moveTo(start, y)
        c.bezierCurveTo(w * 0.4, y * 1.5, cx - w * 0.21, endY, x, endY)
        c.strokeStyle = '#58dfef38'
        c.stroke()
        const q = clamp((p - (i % 6) * 0.052) * 1.4),
          v = 1 - q
        const px =
          v ** 3 * start + 3 * v * v * q * w * 0.4 + 3 * v * q * q * (cx - w * 0.21) + q ** 3 * x
        const py = v ** 3 * y + 3 * v * v * q * y * 1.5 + (3 * v * q * q + q ** 3) * endY
        glow(px, py, 10, '#54ffef99')
        dot(px, py, 1.8, '#adfff6')
      }
    } else if (id === 'about') {
      // Sunrise with near ridges moving faster than distant peaks.
      const x = w * (0.68 - 0.22 * p),
        y = radius * (0.65 - 1.65 * p)
      glow(x, y, radius * 3, '#ff8b5366')
      const sun = c.createLinearGradient(x, y - radius, x, y + radius)
      sun.addColorStop(0, '#fff8be')
      sun.addColorStop(1, '#f4404b')
      dot(x, y, radius * 0.68, sun)
      for (let k = 0; k < 4; k++) {
        c.beginPath()
        for (let sx = 0; sx <= w + 5; sx += 4) {
          const a = sx / radius + p * (k + 1) * 0.75
          c.lineTo(
            sx,
            radius *
              (0.05 + k * 0.19 + 0.18 * sin(a * 2 + k) + 0.055 * cos(a * 9) + 0.026 * sin(a * 24)),
          )
        }
        c.lineTo(w, h)
        c.lineTo(0, h)
        c.closePath()
        c.fillStyle = ['#783651', '#472848', '#211c37', '#090d1c'][k]
        c.fill()
      }
    } else if (id === 'resume') {
      // A dark moon occludes the sun. The corona changes from amber to blue.
      const x = w * 0.55,
        r = radius * 0.72
      c.globalAlpha = 1 - p
      glow(x, 0, r * 3.4, '#ff975577')
      c.globalAlpha = p
      glow(x, 0, r * 3.4, '#79abff77')
      c.globalAlpha = 1
      dot(x, 0, r, '#ffe6b7')
      const moonX = x + (p - 0.5) * r * 4.4
      const moon = c.createRadialGradient(moonX - r * 0.38, -r * 0.35, 0, moonX, 0, r)
      moon.addColorStop(0, '#060717')
      moon.addColorStop(0.96, '#121632')
      moon.addColorStop(1, '#91bfff')
      dot(moonX, 0, r * 0.98, moon)
      glow(x + r * cos(p * Math.PI), -r * sin(p * Math.PI), r * 0.38, '#fff5cece')
    } else {
      // A radio pulse leaves the lunar orbit and breaks into reflected waves.
      const x = w * (0.72 - 0.23 * p)
      c.translate(x, 0)
      for (let j = 0; j < 8; j++) {
        const r = radius * (0.14 + j * 0.21 + p * 1.6)
        c.strokeStyle = 'rgba(246,152,235,' + (0.62 - j * 0.065) + ')'
        c.beginPath()
        c.ellipse(0, 0, r, r * (1 - 0.84 * p), -0.36 * (1 - p), 0, tau)
        c.stroke()
      }
      glow(0, 0, radius * 1.4, '#e870ef77')
      dot(0, 0, 4, '#fff')
      for (let k = 0; k < 16; k++) {
        c.beginPath()
        for (let u = -x; u < w - x; u += 5) {
          c.lineTo(u, k * 5 + radius * 0.19 * sin(u * 0.023 - p * 12 + k * 0.22) * cos(u * 0.007))
        }
        c.strokeStyle = 'rgba(249,168,255,' + p * (0.48 - k * 0.028) + ')'
        c.stroke()
      }
    }
    c.restore()
  }
}
