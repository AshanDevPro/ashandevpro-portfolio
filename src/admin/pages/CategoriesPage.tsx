import type { FormEvent } from 'react'
import type { SiteContent } from '../../content/types'
import { uniqueId } from '../format'
import { SaveBar } from '../SaveBar'
import { useStore } from '../store'
import { Panel, Rows, TextField } from '../ui'
import { useDraft } from '../useDraft'

function CategoriesPage() {
  const { content, save } = useStore()
  const { draft, dirty, update, markSaved } = useDraft<Pick<SiteContent, 'categories'>>({ categories: content.categories })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const taken = draft.categories.map(({ id }) => id)
    const categories = draft.categories.map((category) => {
      if (category.id) return category
      const id = uniqueId(category.label, taken, 'category')
      taken.push(id)
      return { ...category, id }
    })
    const removed = content.categories.filter(({ id }) => !taken.includes(id))
    const affected = content.projects.filter((project) => removed.some(({ id }) => project.categories.includes(id)))
    if (affected.length > 0 && !window.confirm(
      `${removed.map(({ label }) => `"${label}"`).join(', ')} is used by ${affected.length} project(s). They stay on the site but lose this category. Continue?`,
    )) return
    if (await save((current) => ({ ...current, categories }), 'Categories saved')) markSaved({ categories })
  }

  return (
    <form onSubmit={submit}>
      <header className="page-head"><h1>Categories</h1></header>
      <Panel title="Gallery categories" intro="These are the filter buttons in your gallery, in this order. A category without published projects stays hidden on the site.">
        <Rows
          items={draft.categories}
          itemName="category"
          onChange={(change) => update(({ categories }) => ({ categories: change(categories) }))}
          create={() => ({ id: '', label: '' })}
        >
          {(category, change) => (
            <TextField
              label="Name"
              value={category.label}
              onChange={(label) => change({ label })}
              required
              maxLength={60}
              hint={category.id && `${content.projects.filter((project) => project.categories.includes(category.id)).length} projects`}
            />
          )}
        </Rows>
      </Panel>
      <SaveBar dirty={dirty} label="Save categories" />
    </form>
  )
}

export default CategoriesPage
