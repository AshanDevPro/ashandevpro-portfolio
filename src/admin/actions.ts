import type { SiteContent, Status } from '../content/types'

/** Changes to a project or demo that need no form. Each returns new content to save. */

type Collection = 'projects' | 'demos'

export const setStatus = (kind: Collection, id: string, status: Status) => (content: SiteContent): SiteContent => ({
  ...content,
  [kind]: content[kind].map((item) => (item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item)),
})

export const removeItem = (kind: Collection, id: string) => (content: SiteContent): SiteContent => ({
  ...content,
  [kind]: content[kind].filter((item) => item.id !== id),
})

/** Replaces the item with this id, or adds it to the start of the list if there is none. */
export function putItem<K extends Collection>(kind: K, item: SiteContent[K][number]) {
  return (content: SiteContent): SiteContent => {
    const items = content[kind] as (typeof item)[]
    const exists = items.some((other) => other.id === item.id)
    return { ...content, [kind]: exists ? items.map((other) => (other.id === item.id ? item : other)) : [item, ...items] }
  }
}

/** "new" is the address of the empty form, so no item may use it. */
export const takenIds = (items: { id: string }[]) => ['new', ...items.map((item) => item.id)]
