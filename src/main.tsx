import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { Home, Experience, Resume, Contact } from './Chapters'
import { Header, Controls } from './Navigation'
import { Work } from './Work'
import { Skills } from './Skills'
import { createWorlds } from './worlds'
import './style.css'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function App() {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(!reduced.matches)
  const [zoomed, setZoomed] = useState(false)
  const [skill, select] = useState(0)
  const [webgl, setWebGL] = useState(false)
  const ready = useCallback(() => setWebGL(true), [])
  const fallback = useCallback(() => setWebGL(false), [])
  const worlds = useRef<ReturnType<typeof createWorlds> | null>(null)
  const animate = playing && !zoomed
  useEffect(() => {
    const mediaChange = () => setPlaying(!reduced.matches)
    reduced.addEventListener('change', mediaChange)
    const engine = createWorlds(setActive)
    worlds.current = engine
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    return () => {
      engine.dispose()
      reduced.removeEventListener('change', mediaChange)
    }
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('still', !playing)
    worlds.current?.setMotion(animate)
  }, [animate, playing])
  useEffect(() => worlds.current?.select(skill, webgl), [skill, webgl])
  return (
    <MotionConfig reducedMotion="user">
      <Header active={active} />
      <main id="main">
        <canvas id="passage" aria-hidden="true" hidden />
        <Home />
        <Work onZoom={setZoomed} animate={playing} />
        <Skills skill={skill} select={select} playing={animate} ready={ready} fallback={fallback} />
        <Experience />
        <Resume />
        <Contact />
      </main>
      <footer>
        Tejas Chaudhari <a href="#top">Back to top ↑</a>
      </footer>
      <Controls active={active} playing={playing} toggle={() => setPlaying(!playing)} />
    </MotionConfig>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
