import { useEffect, useSyncExternalStore } from 'react'
import { isUploading } from './upload'

const LEAVE_MESSAGE = 'You have unsaved changes or a running upload. Leave without saving?'

let unsaved = false
let currentHash = window.location.hash
const listeners = new Set<() => void>()

window.addEventListener('hashchange', () => {
  if (window.location.hash === currentHash) return
  if ((unsaved || isUploading()) && !window.confirm(LEAVE_MESSAGE)) {
    window.history.replaceState(null, '', currentHash || '#/')
    return
  }
  unsaved = false
  currentHash = window.location.hash
  window.scrollTo(0, 0)
  listeners.forEach((listener) => listener())
})

window.addEventListener('beforeunload', (event) => {
  if (unsaved || isUploading()) event.preventDefault()
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** The address after "#/", split at the slashes: "#/projects/my-game" gives ["projects", "my-game"]. */
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => currentHash)
  return hash.replace(/^#\/?/, '').split('/').filter(Boolean)
}

/** Goes to another page of the dashboard. Call it after saving: it does not ask about unsaved changes. */
export function navigate(path: string) {
  unsaved = false
  window.location.hash = `#/${path}`
}

/** Asks before the visitor leaves a page with unsaved changes. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    unsaved = dirty
    return () => { unsaved = false }
  }, [dirty])
}
