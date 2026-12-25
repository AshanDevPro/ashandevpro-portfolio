import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import MediaCarousel from './MediaCarousel'
import type { Demo, Project } from '../content/types'

type ProjectModalProps = {
  project: Project
  demo?: Demo
  /** Hides the previous/next buttons when there is nothing to move to. */
  hasSiblings: boolean
  onStep: (step: number) => void
  onClose: () => void
}

function TagList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <section>
      <h3>{title}</h3>
      <ul className="gallery-tags">{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </section>
  )
}

/** Uses the native dialog, which handles focus trapping, Escape and focus return. */
function ProjectModal({ project, demo, hasSiblings, onStep, onClose }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  useEffect(() => {
    bodyRef.current?.scrollTo(0, 0)
  }, [project.id])

  return createPortal(
    <dialog
      ref={dialogRef}
      className="gallery-modal"
      aria-labelledby="gallery-modal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className="gallery-modal-layout">
        <header className="gallery-modal-header">
          <div aria-live="polite">
            <span className="gallery-label">{project.type}{project.placeholder && ' · Placeholder'}</span>
            <h2 id="gallery-modal-title">{project.title}</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close project preview"
            onClick={() => dialogRef.current?.close()}
          >
            ✕
          </button>
        </header>
        <div className="gallery-modal-body" ref={bodyRef}>
          <MediaCarousel key={project.id} project={project} />
          <div className="gallery-modal-details">
            <section>
              <h3>Overview</h3>
              <p>{project.description}</p>
            </section>
            {project.features.length > 0 && (
              <section>
                <h3>Features</h3>
                <ul className="gallery-features">
                  {project.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              </section>
            )}
            <TagList title="Technology" items={project.technologies} />
            <TagList title="Platforms" items={project.platforms} />
            <div className="gallery-modal-links">
              {demo && <a className="hero-button" href={`/play/${demo.id}`}>Play Demo</a>}
              <a className="hero-button hero-button-secondary" href={`/projects/${project.id}`}>Project page</a>
              {project.links.map((link) => (
                <a
                  key={link.label + link.href}
                  className={`hero-button${link.primary ? '' : ' hero-button-secondary'}`}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {link.label} ↗
                </a>
              ))}
            </div>
          </div>
        </div>
        {hasSiblings && (
          <footer className="gallery-modal-footer">
            <button type="button" className="icon-button" onClick={() => onStep(-1)}>← Previous project</button>
            <button type="button" className="icon-button" onClick={() => onStep(1)}>Next project →</button>
          </footer>
        )}
      </div>
    </dialog>,
    document.body,
  )
}

export default ProjectModal
