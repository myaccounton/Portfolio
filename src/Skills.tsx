import { lazy, Suspense, useState, useRef, useEffect, Component, type ReactNode } from 'react'
import { motion, useInView } from 'framer-motion'
import { skills } from './data'
const OrbitalLab = lazy(() => import('./OrbitalLab'))

class SceneBoundary extends Component<{ children: ReactNode; fallback: () => void }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.fallback()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export function Skills({
  skill,
  select,
  playing,
  ready,
  fallback,
}: {
  skill: number
  select: (n: number) => void
  playing: boolean
  ready: () => void
  fallback: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref)
  const [enabled, enable] = useState(false)
  useEffect(() => {
    if (!visible || enabled) return
    const gl = document.createElement('canvas').getContext('webgl2')
    if (gl) {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      enable(true)
    }
  }, [visible, enabled])
  const item = skills[skill]
  return (
    <section tabIndex={-1} id="skills" aria-label="Skills">
      <canvas
        className="land"
        aria-hidden="true"
        style={{ filter: 'hue-rotate(' + [0, 32, -42, 90][skill] + 'deg)' }}
      />
      <div className="label">03 / Orbital Lab</div>
      <h2>Technical skills</h2>
      <div className="stack">
        <div className="skill-list" role="group" aria-label="Explore skills by category">
          {skills.map((s, i) => (
            <button key={s.name} aria-pressed={skill === i} onClick={() => select(i)}>
              <strong>{s.name}</strong>
              <span>{s.tools}</span>
            </button>
          ))}
        </div>
        <div id="example" aria-live="polite">
          <motion.div
            key={item.name}
            initial={playing ? { opacity: 0, y: 5 } : false}
            animate={{ opacity: 1, y: 0 }}
          >
            {item.example} <a href={'#' + item.id}>{item.project} ↗</a>
          </motion.div>
        </div>
      </div>
      <div ref={ref} className="orbital" aria-hidden="true">
        {enabled && (
          <SceneBoundary fallback={fallback}>
            <Suspense fallback={null}>
              <OrbitalLab skill={skill} playing={playing && visible} ready={ready} />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
    </section>
  )
}
