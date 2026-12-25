import { ItemList } from '../ItemList'
import { useStore } from '../store'

function DemosPage() {
  const { content } = useStore()
  const titles = new Map(content.projects.map(({ id, title }) => [id, title]))

  return (
    <>
      <header className="page-head">
        <h1>Game demos</h1>
        <a className="button button-primary" href="#/demos/new">+ New game demo</a>
      </header>
      <ItemList
        kind="demos"
        noun="demo"
        items={content.demos}
        image={(demo) => demo.thumbnail || undefined}
        details={(demo) =>
          [
            demo.url ? (demo.url.startsWith('/uploads/') ? 'Uploaded build' : 'Embedded') : 'No game added yet',
            demo.projectId && `Part of ${titles.get(demo.projectId)}`,
          ].filter(Boolean).join(' · ')}
        publicPath={(demo) => `/play/${demo.id}`}
        empty={<>No game demos yet. <a href="#/demos/new">Add your first WebGL demo</a></>}
      />
    </>
  )
}

export default DemosPage
