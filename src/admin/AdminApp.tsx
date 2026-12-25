import { useCallback, useEffect, useState } from 'react'
import { api, ApiError, errorMessage, setSessionEndedHandler } from './api'
import type { Session } from './api'
import SignIn from './SignIn'
import CategoriesPage from './pages/CategoriesPage'
import DemoEditor from './pages/DemoEditor'
import DemosPage from './pages/DemosPage'
import FilesPage from './pages/FilesPage'
import OverviewPage from './pages/OverviewPage'
import ProjectEditor from './pages/ProjectEditor'
import ProjectsPage from './pages/ProjectsPage'
import SettingsPage from './pages/SettingsPage'
import SitePage from './pages/SitePage'
import { useRoute } from './router'
import { StoreContext } from './store'
import type { Store, Toast } from './store'
import { setChunkSize } from './upload'
import { useSavedContent } from './useSavedContent'

const menu = [
  { path: '', label: 'Overview' },
  { path: 'projects', label: 'Projects' },
  { path: 'demos', label: 'Game demos' },
  { path: 'categories', label: 'Categories' },
  { path: 'site', label: 'Site content' },
  { path: 'files', label: 'Files' },
  { path: 'settings', label: 'Settings' },
]

function Page() {
  const [section = '', id] = useRoute()

  switch (section) {
    case '': return <OverviewPage />
    // The key gives every project its own form, so nothing carries over between them.
    case 'projects': return id ? <ProjectEditor key={id} id={id} /> : <ProjectsPage />
    case 'demos': return id ? <DemoEditor key={id} id={id} /> : <DemosPage />
    case 'categories': return <CategoriesPage />
    case 'site': return <SitePage />
    case 'files': return <FilesPage />
    case 'settings': return <SettingsPage />
    default: return <p className="empty">This page does not exist. <a href="#/">Go to the overview</a></p>
  }
}

function Shell({ onSignOut }: { onSignOut: () => void }) {
  const [section = ''] = useRoute()
  return (
    <div className="admin">
      <aside className="sidebar">
        <a className="sidebar-logo" href="#/"><img src="/logo.png" alt="Ashan Dev dashboard" /></a>
        <nav aria-label="Dashboard">
          {menu.map(({ path, label }) => (
            <a key={path} href={`#/${path}`} aria-current={section === path ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
        <div className="sidebar-foot">
          <a href="/" target="_blank" rel="noreferrer">View site ↗</a>
          <button type="button" onClick={onSignOut}>Sign out</button>
        </div>
      </aside>
      <main className="admin-main"><Page /></main>
    </div>
  )
}

let lastToastId = 0

function AdminApp() {
  const [session, setSession] = useState<Session | null>(null)
  const [failure, setFailure] = useState('')
  const [toasts, setToasts] = useState<Toast[]>([])

  const notify = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = ++lastToastId
    setToasts((current) => [...current.slice(-3), { id, message, tone }])
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), tone === 'error' ? 9000 : 3500)
  }, [])

  const enter = useCallback((next: Session) => {
    setChunkSize(next.chunkSize)
    setSession(next)
  }, [])

  useEffect(() => {
    // Keep the page mounted behind the sign-in form, so unsaved work survives.
    setSessionEndedHandler(() => setSession((current) => current && { ...current, signedIn: false }))
    api.session().then(enter, (error) => setFailure(errorMessage(error)))
  }, [enter])

  const signedIn = session?.signedIn ?? false
  const { saved, saving, save, accept } = useSavedContent(signedIn, notify, setFailure)

  const signOut = async () => {
    if (!window.confirm('Sign out of the dashboard?')) return
    try {
      await api.logout()
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) return notify(errorMessage(error), 'error')
    }
    window.location.reload()
  }

  if (failure) {
    return (
      <div className="gate">
        <div className="gate-card">
          <h1>The dashboard could not open</h1>
          <p role="alert">{failure}</p>
          <button type="button" className="button button-primary" onClick={() => window.location.reload()}>Try again</button>
        </div>
      </div>
    )
  }
  if (!session || (signedIn && !saved)) return <p className="gate hint" role="status">Loading…</p>

  const store: Store | null = saved?.content
    ? { content: saved.content, revision: saved.revision, savedAt: saved.savedAt, saving, save, accept, notify }
    : null

  return (
    <>
      {store && (
        <StoreContext value={store}>
          <div inert={!signedIn}><Shell onSignOut={signOut} /></div>
        </StoreContext>
      )}
      {!signedIn && <SignIn configured={session.configured} returning={store !== null} onSignedIn={enter} />}
      <div className="toasts" role="status">
        {toasts.map((toast) => <p key={toast.id} className={`toast toast-${toast.tone}`}>{toast.message}</p>)}
      </div>
    </>
  )
}

export default AdminApp
