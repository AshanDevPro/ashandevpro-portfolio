import { useLayoutEffect, useRef, useState } from 'react'
import GalleryCard from './GalleryCard'
import ProjectModal from './ProjectModal'
import type { Category, Demo, Project } from '../content/types'

const ALL = 'all'

type GalleryProps = {
  projects: Project[]
  categories: Category[]
  demos: Demo[]
}

function Gallery({ projects, categories, demos }: GalleryProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const previousRects = useRef<Map<string, DOMRect> | null>(null)
  const [filter, setFilter] = useState(ALL)
  const [activeId, setActiveId] = useState<string | null>(null)

  const getProjects = (id: string) =>
    id === ALL ? projects : projects.filter((project) => project.categories.includes(id))
  const getDemo = (project: Project) => demos.find((demo) => demo.projectId === project.id)

  const filters = [
    { id: ALL, label: 'All Projects' },
    ...categories.filter(({ id }) => getProjects(id).length > 0),
  ]
  const visibleProjects = getProjects(filter)
  const activeIndex = visibleProjects.findIndex((project) => project.id === activeId)

  const getCards = () => Array.from(gridRef.current?.querySelectorAll<HTMLElement>('.gallery-card') ?? [])

  const changeFilter = (next: string) => {
    if (next === filter) return
    previousRects.current = new Map(getCards().map((card) => [card.dataset.id!, card.getBoundingClientRect()]))
    setFilter(next)
  }

  // Slide the cards that stay from their old position to the new one.
  // Cards that appear use the same reveal as on scroll (see GalleryCard).
  useLayoutEffect(() => {
    const rects = previousRects.current
    previousRects.current = null
    if (!rects || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    for (const card of getCards()) {
      const before = rects.get(card.dataset.id!)
      if (!before) continue
      const after = card.getBoundingClientRect()
      const x = before.left - after.left
      const y = before.top - after.top
      if (!x && !y) continue
      card.animate(
        [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }],
        { duration: 420, easing: 'cubic-bezier(.2, .7, .2, 1)' },
      )
    }
  }, [filter])

  const stepProject = (step: number) => {
    const count = visibleProjects.length
    setActiveId(visibleProjects[(activeIndex + step + count) % count].id)
  }

  return (
    <section className="gallery-section" id="gallery" aria-labelledby="gallery-title">
      <h2 className="hero-subheadline" id="gallery-title">My Gallery</h2>
      <p className="gallery-intro">Games, software and mobile apps, shown on the devices they run on.</p>
      <div className="gallery-filters" role="group" aria-label="Filter projects by category">
        {filters.map(({ id, label }) => (
          <button type="button" key={id} aria-pressed={filter === id} onClick={() => changeFilter(id)}>
            {label} <span aria-hidden="true">{getProjects(id).length}</span>
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">
        {visibleProjects.length} {visibleProjects.length === 1 ? 'project' : 'projects'} shown
      </p>
      <div className="gallery-grid" ref={gridRef}>
        {visibleProjects.map((project) => (
          <GalleryCard key={project.id} project={project} demo={getDemo(project)} onOpen={setActiveId} />
        ))}
      </div>
      {visibleProjects.length === 0 && <p className="gallery-intro">Projects are coming soon.</p>}
      {activeIndex >= 0 && (
        <ProjectModal
          project={visibleProjects[activeIndex]}
          demo={getDemo(visibleProjects[activeIndex])}
          hasSiblings={visibleProjects.length > 1}
          onStep={stepProject}
          onClose={() => setActiveId(null)}
        />
      )}
    </section>
  )
}

export default Gallery
