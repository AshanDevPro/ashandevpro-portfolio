import { formatDate } from '../format'
import { useStore } from '../store'
import { StatusBadge } from '../ui'

const RECENT_COUNT = 6

function OverviewPage() {
  const { content, savedAt } = useStore()
  const { projects, demos } = content
  const count = (items: { status: string }[], status: string) => items.filter((item) => item.status === status).length

  const recent = [
    ...projects.map((item) => ({ ...item, kind: 'Project', path: `projects/${item.id}` })),
    ...demos.map((item) => ({ ...item, kind: 'Game demo', path: `demos/${item.id}` })),
  ]
    .filter((item) => item.updatedAt)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, RECENT_COUNT)

  return (
    <>
      <header className="page-head">
        <h1>Overview</h1>
        <div className="page-head-side">
          <a className="button button-primary" href="#/projects/new">+ New project</a>
          <a className="button" href="#/demos/new">+ New game demo</a>
        </div>
      </header>
      <div className="tiles">
        <a className="tile" href="#/projects">
          <span>Projects</span>
          <strong>{projects.length}</strong>
          <small>{count(projects, 'published')} published · {count(projects, 'draft')} drafts</small>
        </a>
        <a className="tile" href="#/demos">
          <span>Game demos</span>
          <strong>{demos.length}</strong>
          <small>{count(demos, 'published')} published · {count(demos, 'draft')} drafts</small>
        </a>
        <a className="tile" href="#/categories">
          <span>Categories</span>
          <strong>{content.categories.length}</strong>
          <small>{content.categories.map(({ label }) => label).join(', ')}</small>
        </a>
      </div>
      <section className="panel">
        <h2>Recently changed</h2>
        {recent.length === 0 && <p className="hint">Projects and demos you change will appear here.</p>}
        <ul className="recent">
          {recent.map((item) => (
            <li key={item.path}>
              <a href={`#/${item.path}`}>{item.title}</a>
              <span className="hint">{item.kind} · {formatDate(item.updatedAt)}</span>
              <StatusBadge status={item.status} />
            </li>
          ))}
        </ul>
      </section>
      <p className="hint">Last saved: {formatDate(savedAt)}</p>
    </>
  )
}

export default OverviewPage
