import { useEffect, useRef, useState } from 'react'
import { Orbit, ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react'
const chapters = ['Home', 'Projects', 'Skills', 'Experience', 'Résumé', 'Contact']
const targets = ['top', 'work', 'skills', 'about', 'resume', 'contact']

export function Header({ active }: { active: number }) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (!(e.target as Element).closest('header')) setOpen(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menu.current?.focus()
      }
    }
    document.addEventListener('click', close)
    document.addEventListener('focusin', close)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('click', close)
      document.removeEventListener('focusin', close)
      document.removeEventListener('keydown', key)
    }
  }, [open])
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <a className="brand" href="#top" onClick={() => setOpen(false)}>
          <Orbit size={37} strokeWidth={1.4} aria-hidden />
          Tejas C.
        </a>
        <button
          ref={menu}
          className="menu"
          aria-expanded={open}
          aria-controls="links"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="links" aria-label="Main">
          {targets.slice(1).map((id, i) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={active === i + 1 ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {i === 0 ? 'Work' : chapters[i + 1]}
              {id === 'contact' && <span aria-hidden> ↗</span>}
            </a>
          ))}
        </nav>
        <div className="progress" aria-hidden="true" />
      </header>
    </>
  )
}
export function Controls({
  active,
  playing,
  toggle,
}: {
  active: number
  playing: boolean
  toggle: () => void
}) {
  const [compact, setCompact] = useState(() => matchMedia('(max-width:600px)').matches)
  function go(index: number) {
    const section = document.querySelectorAll<HTMLElement>('main section')[index]
    if (!section) return
    if (index === 0) window.scrollTo(0, 0)
    else section.scrollIntoView({ block: 'start' })
    section.focus({ preventScroll: true })
  }
  return (
    <div className={'deck' + (compact ? ' compact' : '')} role="group" aria-label="Story controls">
      <button
        id="collapse"
        aria-label={(compact ? 'Expand' : 'Collapse') + ' story controls'}
        aria-expanded={!compact}
        onClick={() => setCompact(!compact)}
      >
        {compact ? <Plus size={19} /> : <Minus size={19} />}
      </button>
      <button
        id="prev"
        aria-label="Previous chapter"
        disabled={!active}
        onClick={() => go(active - 1)}
      >
        <ArrowLeft size={19} />
      </button>
      <div className="readout">
        <span id="world">
          0{active + 1} / {chapters[active]}
        </span>
        <div id="track">
          {targets.map((id, i) => (
            <i key={id} className={i <= active ? 'lit' : ''} />
          ))}
        </div>
      </div>
      <button
        id="next"
        aria-label="Next chapter"
        disabled={active === chapters.length - 1}
        onClick={() => go(active + 1)}
      >
        <ArrowRight size={19} />
      </button>
      <button
        id="motion"
        className={playing ? '' : 'play'}
        aria-label={playing ? 'Pause animation' : 'Play animation'}
        onClick={toggle}
      />
    </div>
  )
}
