import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Status } from '../content/types'
import { removeItem, setStatus } from './actions'
import { moveItem } from './format'
import { useStore } from './store'
import { MoveButtons, StatusBadge } from './ui'
import { useDragOrder } from './useDragOrder'

type ListItem = { id: string; title: string; status: Status; summary: string }

type ItemListProps<T extends ListItem> = {
  kind: 'projects' | 'demos'
  /** The word for one entry, e.g. "project". */
  noun: string
  items: T[]
  image: (item: T) => string | undefined
  details: (item: T) => string
  badges?: (item: T) => ReactNode
  /** Address of the entry's public page. */
  publicPath: (item: T) => string
  /** Extra filter buttons, shown after the status filters. */
  groups?: { id: string; label: string; includes: (item: T) => boolean }[]
  onDuplicate?: (item: T) => void
  empty: ReactNode
}

/** The list behind both Projects and Game demos: search, filter, reorder, publish and delete. */
export function ItemList<T extends ListItem>(props: ItemListProps<T>) {
  const { kind, noun, items, groups = [] } = props
  const { save, saving } = useStore()
  const [search, setSearch] = useState('')
  const [status, setStatusFilter] = useState<Status | 'all'>('all')
  const [group, setGroup] = useState('all')

  const move = (from: number, to: number) =>
    void save((content) => ({ ...content, [kind]: moveItem<{ id: string }>(content[kind], from, to) }), 'Order saved')
  const drag = useDragOrder(move)

  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const activeGroup = groups.find(({ id }) => id === group)
  const visible = items.filter((item) => {
    const text = `${item.title} ${item.summary} ${props.details(item)}`.toLowerCase()
    return (
      (status === 'all' || item.status === status) &&
      (!activeGroup || activeGroup.includes(item)) &&
      words.every((word) => text.includes(word))
    )
  })
  // Positions only make sense while the whole list is in view.
  const canMove = visible.length === items.length && !saving

  if (items.length === 0) return <div className="empty">{props.empty}</div>

  const remove = (item: T) => {
    if (!window.confirm(`Delete "${item.title}"? You can bring it back from a backup in Settings.`)) return
    void save(removeItem(kind, item.id), `"${item.title}" deleted`)
  }

  return (
    <>
      <div className="filters">
        <input type="search" aria-label={`Search ${noun}s`} placeholder={`Search ${noun}s`} value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Filter by status" value={status} onChange={(event) => setStatusFilter(event.target.value as Status | 'all')}>
          <option value="all">Any status</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
        {groups.length > 0 && (
          <div className="chips" role="group" aria-label="Filter by category">
            {[{ id: 'all', label: 'All', includes: () => true }, ...groups].map((option) => (
              <button type="button" key={option.id} aria-pressed={group === option.id} onClick={() => setGroup(option.id)}>
                {option.label} <span>{items.filter(option.includes).length}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {visible.length === 0 && <p className="empty">No {noun} matches these filters.</p>}
      <ul className="item-list">
        {visible.map((item, index) => {
          const image = props.image(item)
          const published = item.status === 'published'
          return (
            <li className="item" key={item.id} {...(canMove ? drag.row(index) : {})}>
              {canMove && <span className="drag-handle" aria-hidden="true" title="Drag to change the order" {...drag.handle(index)}>⠿</span>}
              <a className="item-image" href={`#/${kind}/${item.id}`} tabIndex={-1} aria-hidden="true">
                {image && <img src={image} alt="" loading="lazy" />}
              </a>
              <div className="item-text">
                <a className="item-title" href={`#/${kind}/${item.id}`}>{item.title}</a>
                <span className="hint">{props.details(item)}</span>
                <span className="item-badges"><StatusBadge status={item.status} />{props.badges?.(item)}</span>
              </div>
              <div className="item-actions">
                {canMove && <MoveButtons name={item.title} index={index} count={items.length} onMove={move} />}
                {published && <a className="button button-small" href={props.publicPath(item)} target="_blank" rel="noreferrer" aria-label={`View ${item.title} on the site`}>View ↗</a>}
                <a className="button button-small" href={`#/${kind}/${item.id}`} aria-label={`Edit ${item.title}`}>Edit</a>
                {props.onDuplicate && (
                  <button type="button" className="button button-small" disabled={saving} aria-label={`Duplicate ${item.title}`} onClick={() => props.onDuplicate!(item)}>Duplicate</button>
                )}
                <button
                  type="button"
                  className="button button-small"
                  disabled={saving}
                  aria-label={`${published ? 'Unpublish' : 'Publish'} ${item.title}`}
                  onClick={() => void save(setStatus(kind, item.id, published ? 'draft' : 'published'), `"${item.title}" ${published ? 'is now hidden from the site' : 'is live'}`)}
                >
                  {published ? 'Unpublish' : 'Publish'}
                </button>
                <button type="button" className="button button-small button-danger" disabled={saving} aria-label={`Delete ${item.title}`} onClick={() => remove(item)}>Delete</button>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
