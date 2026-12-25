import { createContext, useContext } from 'react'
import type { SiteContent } from '../content/types'
import type { SavedContent } from './api'

export type Toast = { id: number; message: string; tone: 'success' | 'error' }

export type Store = {
  content: SiteContent
  revision: number
  savedAt: string | null
  saving: boolean
  /** Saves changed content and updates the live site. Resolves to false if it failed. */
  save: (change: (content: SiteContent) => SiteContent, message: string) => Promise<boolean>
  /** Takes over content that another request already saved, such as a restored backup. */
  accept: (saved: SavedContent) => void
  notify: (message: string, tone?: Toast['tone']) => void
}

export const StoreContext = createContext<Store | null>(null)

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore needs a StoreContext')
  return store
}
