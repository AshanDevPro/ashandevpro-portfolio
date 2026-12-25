import { useEffect } from 'react'
import InteractiveDots from '../InteractiveDots'
import type { Demo, Project } from '../content/types'
import GamePlayer from './GamePlayer'

function PlayPage({ demo, project }: { demo: Demo; project?: Project }) {
  useEffect(() => {
    document.title = `Play ${demo.title} — Ashan Dev`
  }, [demo.title])

  const hasDetails = demo.description || project
  return (
    <main className="project-page play-page black-screen">
      <InteractiveDots />
      <div className="project-page-inner">
        <a className="project-back-link" href="/">← Back to home</a>
        <h1>{demo.title}</h1>
        <p className="play-summary">{demo.summary}</p>
        {!demo.touch && <p className="play-touch-note">This demo is made for a computer with a keyboard and mouse.</p>}
        <GamePlayer demo={demo} />
        <div className="play-details">
          {demo.controls.length > 0 && (
            <section>
              <h2>Controls</h2>
              <dl className="play-controls">
                {demo.controls.map((control) => (
                  <div key={control.input + control.action}>
                    <dt><kbd>{control.input}</kbd></dt>
                    <dd>{control.action}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {hasDetails && (
            <section>
              <h2>About this game</h2>
              {demo.description && <p>{demo.description}</p>}
              {project && (
                <a className="hero-button hero-button-secondary" href={`/projects/${project.id}`}>About the project</a>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  )
}

export default PlayPage
