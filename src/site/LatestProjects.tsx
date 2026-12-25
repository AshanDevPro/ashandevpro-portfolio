import { getCoverImage } from '../content/cover'
import type { Project } from '../content/types'
import CardPreview from './CardPreview'

function LatestProjects({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null

  return (
    <div className="latest-projects" id="projects">
      <h2 className="hero-subheadline">Latest Projects</h2>
      <div className="project-grid">
        {projects.map((project, index) => (
          <a className="project-card" href={`/projects/${project.id}`} key={project.id}>
            <CardPreview image={getCoverImage(project)} index={index} />
            <div className="project-card-content">
              <span>{project.type}</span>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

export default LatestProjects
