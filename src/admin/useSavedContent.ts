import { useCallback, useEffect, useRef, useState } from 'react'
import { defaultContent } from '../content/defaults'
import type { SiteContent } from '../content/types'
import { api, ApiError, errorMessage } from './api'
import type { SavedContent } from './api'
import type { Store } from './store'

/** Loads the content after signing in, and saves changes one at a time. */
export function useSavedContent(signedIn: boolean, notify: Store['notify'], onFailure: (message: string) => void) {
  const [saved, setSaved] = useState<SavedContent | null>(null)
  const [saving, setSaving] = useState(false)
  const latest = useRef<SavedContent | null>(null)
  const busy = useRef(false)

  const accept = useCallback((next: SavedContent) => {
    latest.current = next
    setSaved(next)
  }, [])

  useEffect(() => {
    if (!signedIn || latest.current) return
    const open = async () => {
      let current = await api.content()
      if (!current.content) {
        try {
          // First sign-in: store the content the site has shown so far.
          current = await api.save(defaultContent, current.revision)
        } catch (error) {
          if (!(error instanceof ApiError && error.status === 409)) throw error
          current = await api.content() // Another tab was first.
        }
      }
      accept(current)
    }
    open().catch((error) => onFailure(errorMessage(error)))
  }, [signedIn, accept, onFailure])

  const save = useCallback(async (change: (content: SiteContent) => SiteContent, message: string) => {
    const current = latest.current
    if (!current?.content || busy.current) return false
    busy.current = true
    setSaving(true)
    try {
      accept(await api.save(change(current.content), current.revision))
      notify(message)
      return true
    } catch (error) {
      notify(errorMessage(error), 'error')
      return false
    } finally {
      busy.current = false
      setSaving(false)
    }
  }, [accept, notify])

  return { saved, saving, save, accept }
}
