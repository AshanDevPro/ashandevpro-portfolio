import { useState } from 'react'
import { useUnsavedWarning } from './router'

/** A working copy of saved content. Nothing changes on the site until it is saved. */
export function useDraft<T extends object>(saved: T) {
  const [base, setBase] = useState(saved)
  const [draft, setDraft] = useState(saved)
  const dirty = draft !== base && JSON.stringify(draft) !== JSON.stringify(base)
  useUnsavedWarning(dirty)

  return {
    draft,
    dirty,
    update: (change: Partial<T> | ((draft: T) => Partial<T>)) =>
      setDraft((current) => ({ ...current, ...(typeof change === 'function' ? change(current) : change) })),
    /** Call after a successful save. */
    markSaved: (value: T) => { setBase(value); setDraft(value) },
  }
}
