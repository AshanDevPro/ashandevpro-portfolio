import { useEffect } from 'react'
import InteractiveDots from '../InteractiveDots'
import type { Demo, Project } from '../content/types'
import MediaCarousel from '../gallery/MediaCarousel'

type ProjectPageProps = {
  project: Project
  demo?: Demo
  email: string
}

function ProjectPage({ project, demo, email }: ProjectPageProps) {
  useEffect(() => {
    document.title = `${project.title} — Ashan Dev`
  }, [project.title])

  const hasMedia = project.media.some((item) => item.src)
  const meta = [
    project.technologies.length > 0 && `Technology: ${project.technologies.join(', ')}`,
    project.platforms.length > 0 && `Platform: ${project.platforms.join(', ')}`,
  ].filter(Boolean).join(' · ')

  return (
    <main className="project-page black-screen">
      <InteractiveDots />
      <div className="project-page-inner">
        <a className="project-back-link" href="/">← Back to home</a>
        <div className="project-showcase">
          <div className="project-showcase-left">
            {hasMedia ? (
              <div className="project-page-media"><MediaCarousel project={project} /></div>
            ) : (
              <div className="project-page-preview project-preview-purple" aria-hidden="true">
                {project.thumbnail && <img src={project.thumbnail} alt="" />}
              </div>
            )}
            <div className="project-page-content">
              <span>{[project.type, project.year].filter(Boolean).join(' · ')}</span>
              <h1>{project.title}</h1>
              <p>{project.summary}</p>
              {meta && <small>{meta}</small>}
              <div className="project-page-actions">
                {demo && <a className="hero-button" href={`/play/${demo.id}`}>▶ Play Demo</a>}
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
                {email && <a className="hero-button" href={`mailto:${email}`}>Hire Me</a>}
              </div>
            </div>
          </div>
          <aside className="project-highlight">
            <span className="project-highlight-label">Project Highlights</span>
            {project.description && (
              <div>
                <h2>Overview</h2>
                <p>{project.description}</p>
              </div>
            )}
            {project.features.length > 0 && (
              <div>
                <h2>Key Features</h2>
                <ul>
                  {project.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              </div>
            )}
            {project.role && (
              <div>
                <h2>My Role</h2>
                <p>{project.role}</p>
              </div>
            )}
            {email && <a className="project-highlight-button" href={`mailto:${email}`}>Discuss a similar project →</a>}
          </aside>
        </div>
      </div>
    </main>
  )
}

export default ProjectPage
