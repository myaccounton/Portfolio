import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Maximize2, X } from 'lucide-react'
import { projects, type Project } from './data'

function ProjectCard({
  project,
  onZoom,
  animate,
}: {
  project: Project
  onZoom: (open: boolean) => void
  animate: boolean
}) {
  const [selected, select] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const { name, id, images, category, tech, description, problem, solution, links } = project
  const image = images[selected]
  return (
    <motion.article
      id={id}
      whileHover={animate ? { y: -4 } : undefined}
      transition={{ duration: 0.2 }}
    >
      <button
        className="zoom relative"
        aria-label={'Enlarge ' + name + ' screenshot'}
        onClick={() => {
          dialog.current?.showModal()
          onZoom(true)
        }}
      >
        <motion.img
          key={image.src}
          loading="lazy"
          src={image.src}
          alt={image.alt}
          initial={animate ? { opacity: 0.6 } : false}
          animate={{ opacity: 1 }}
        />
        <Maximize2
          aria-hidden
          size={17}
          className="absolute right-2 top-2 rounded-lg bg-slate-950/80 p-2 text-white box-content"
        />
      </button>
      <div className="gallery" role="group" aria-label={name + ' screenshots'}>
        {images.map((img, i) => (
          <button key={img.src} aria-pressed={i === selected} onClick={() => select(i)}>
            {img.title}
          </button>
        ))}
      </div>
      <h3>{name}</h3>
      {category && <div className="category">{category}</div>}
      <div className="tech">{tech}</div>
      <p>{description}</p>
      <details>
        <summary>Read case study</summary>
        <h4>Problem Statement:</h4>
        <p>{problem}</p>
        <h4>Solution / Implementation:</h4>
        <p>{solution}</p>
      </details>
      <div className="sources">
        {links.map((link) => (
          <a key={link.href} href={link.href}>
            {link.title}
          </a>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label={name + ' screenshot'}
        onClose={() => onZoom(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <button aria-label="Close screenshot" onClick={() => dialog.current?.close()}>
          <X size={20} />
        </button>
        <img loading="lazy" src={image.src} alt={image.alt} />
      </dialog>
    </motion.article>
  )
}
export function Work({ onZoom, animate }: { onZoom: (open: boolean) => void; animate: boolean }) {
  return (
    <section tabIndex={-1} id="work" aria-label="Projects">
      <canvas className="land" aria-hidden="true" />
      <div className="label">02 / Neon District</div>
      <h2>Selected work</h2>
      <div className="project-grid grid grid-cols-1 gap-8 min-[901px]:grid-cols-2 items-start">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} onZoom={onZoom} animate={animate} />
        ))}
      </div>
    </section>
  )
}
