import { useEffect, useRef, useState } from 'react'
import DeviceMockup from './DeviceMockup'
import MediaView from './MediaView'
import { getCover } from '../content/cover'
import type { Demo, Project } from '../content/types'
import './gallery.css'

type GalleryCardProps = {
  project: Project
  demo?: Demo
  onOpen: (id: string) => void
}

const count = (number: number, noun: string) => (number > 0 ? `${number} ${noun}${number === 1 ? '' : 's'}` : '')

function GalleryCard({ project, demo, onOpen }: GalleryCardProps) {
  const cardRef = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)
  const cover = getCover(project)
  const videoCount = project.media.filter((item) => item.type === 'video').length
  const imageCount = project.media.length - videoCount

  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setVisible(true)
      observer.disconnect()
    }, { threshold: 0.1 })
    observer.observe(card)
    return () => observer.disconnect()
  }, [])

  return (
    <article
      ref={cardRef}
      data-id={project.id}
      className={`gallery-card${project.featured ? ' is-featured' : ''}${visible ? ' is-visible' : ''}`}
    >
      <div className="gallery-card-preview">
        <DeviceMockup device={cover.device ?? project.device} screenRatio={cover.device ? undefined : project.screenRatio}>
          <MediaView media={cover} still />
        </DeviceMockup>
      </div>
      <div className="gallery-card-content">
        <div className="gallery-card-top">
          <span className="gallery-label">{project.type}</span>
          {project.featured && <span className="gallery-badge gallery-badge-solid">Featured</span>}
          {project.placeholder && <span className="gallery-badge">Placeholder</span>}
        </div>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        {project.technologies.length > 0 && (
          <ul className="gallery-tags" aria-label="Technologies">
            {project.technologies.map((name) => <li key={name}>{name}</li>)}
          </ul>
        )}
        <div className="gallery-card-meta">
          {project.platforms.length > 0 && <span>{project.platforms.join(' · ')}</span>}
          <span>
            {[count(imageCount, 'image'), count(videoCount, 'video')].filter(Boolean).join(' · ')}
          </span>
        </div>
        <div className="gallery-card-actions">
          <button
            type="button"
            className="hero-button gallery-open"
            aria-label={`View Project: ${project.title}`}
            aria-haspopup="dialog"
            onClick={() => onOpen(project.id)}
          >
            View Project
          </button>
          {demo && (
            <a
              className="hero-button hero-button-secondary"
              href={`/play/${demo.id}`}
              aria-label={`Play Demo: ${demo.title}`}
            >
              Play Demo
            </a>
          )}
          {project.links.filter((link) => link.primary).map((link) => (
            <a
              key={link.label + link.href}
              className="hero-button hero-button-secondary"
              href={link.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${link.label}: ${project.title}`}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </article>
  )
}

export default GalleryCard
