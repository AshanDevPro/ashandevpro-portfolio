import { getCoverImage } from '../content/cover'
import type { Demo, Project } from '../content/types'
import CardPreview from './CardPreview'

function DemoSection({ demos, projects }: { demos: Demo[]; projects: Project[] }) {
  if (demos.length === 0) return null

  const getImage = (demo: Demo) => {
    const project = projects.find((item) => item.id === demo.projectId)
    return demo.thumbnail || (project && getCoverImage(project))
  }

  return (
    <section className="latest-projects" id="demos" aria-labelledby="demos-title">
      <h2 className="hero-subheadline" id="demos-title">Playable Demos</h2>
      <div className="project-grid">
        {demos.map((demo, index) => (
          <a className="project-card" href={`/play/${demo.id}`} key={demo.id}>
            <CardPreview image={getImage(demo)} index={index} />
            <div className="project-card-content">
              <span>▶ Play in browser</span>
              <h3>{demo.title}</h3>
              <p>{demo.summary}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

export default DemoSection
