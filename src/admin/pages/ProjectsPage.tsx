import { getCoverImage } from '../../content/cover'
import type { Project } from '../../content/types'
import { putItem, takenIds } from '../actions'
import { uniqueId } from '../format'
import { ItemList } from '../ItemList'
import { navigate } from '../router'
import { useStore } from '../store'

function ProjectsPage() {
  const { content, save } = useStore()
  const labels = new Map(content.categories.map(({ id, label }) => [id, label]))

  const duplicate = async (project: Project) => {
    const title = `${project.title} copy`
    const copy: Project = {
      ...project,
      id: uniqueId(title, takenIds(content.projects), 'project'),
      title,
      status: 'draft',
      updatedAt: new Date().toISOString(),
    }
    if (await save(putItem('projects', copy), `"${title}" created as a draft`)) navigate(`projects/${copy.id}`)
  }

  return (
    <>
      <header className="page-head">
        <h1>Projects</h1>
        <a className="button button-primary" href="#/projects/new">+ New project</a>
      </header>
      <ItemList
        kind="projects"
        noun="project"
        items={content.projects}
        image={getCoverImage}
        details={(project) =>
          [project.type, project.categories.map((id) => labels.get(id)).join(', ') || 'No category'].filter(Boolean).join(' · ')}
        badges={(project) => (
          <>
            {project.featured && <span className="tag">Featured</span>}
            {project.latest && <span className="tag">Latest</span>}
            {project.placeholder && <span className="tag">Placeholder</span>}
          </>
        )}
        publicPath={(project) => `/projects/${project.id}`}
        groups={content.categories.map(({ id, label }) => ({ id, label, includes: (project: Project) => project.categories.includes(id) }))}
        onDuplicate={(project) => void duplicate(project)}
        empty={<>No projects yet. <a href="#/projects/new">Add your first project</a></>}
      />
    </>
  )
}

export default ProjectsPage
