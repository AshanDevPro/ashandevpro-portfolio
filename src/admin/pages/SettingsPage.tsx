import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { api, errorMessage } from '../api'
import type { Backup } from '../api'
import { formatDate } from '../format'
import { useStore } from '../store'
import { Panel, TextField } from '../ui'

function SettingsPage() {
  return (
    <>
      <header className="page-head"><h1>Settings</h1></header>
      <Backups />
      <Password />
    </>
  )
}

function Backups() {
  const { revision, accept, notify } = useStore()
  const [backups, setBackups] = useState<Backup[] | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.backups().then((answer) => setBackups(answer.backups), (error) => { setBackups([]); notify(errorMessage(error), 'error') })
  }, [revision, notify])

  const restore = async (backup: Backup) => {
    if (!window.confirm(`Bring back the content from ${formatDate(backup.savedAt)}? It goes live right away. The current content becomes a backup, so you can undo this.`)) return
    setBusy(true)
    try {
      accept(await api.restore(backup.revision, revision))
      notify('Backup restored')
    } catch (error) {
      notify(errorMessage(error), 'error')
    }
    setBusy(false)
  }

  return (
    <Panel title="Backups" intro="Every save keeps the version before it. The last 40 versions are stored.">
      {!backups && <p className="hint" role="status">Loading…</p>}
      {backups?.length === 0 && <p className="hint">No backups yet. The first one appears after your next change.</p>}
      <ul className="recent is-scrolling">
        {backups?.map((backup) => (
          <li key={backup.revision}>
            <span>{formatDate(backup.savedAt)}</span>
            <span className="hint">{backup.projects} projects · {backup.demos} demos</span>
            <button type="button" className="button button-small" disabled={busy} aria-label={`Restore the version from ${formatDate(backup.savedAt)}`} onClick={() => void restore(backup)}>Restore</button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function Password() {
  const { notify } = useStore()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [repeat, setRepeat] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (next !== repeat) return notify('The two new passwords are not the same.', 'error')
    setBusy(true)
    try {
      await api.changePassword(current, next)
      setCurrent('')
      setNext('')
      setRepeat('')
      notify('Password changed. Other devices are signed out.')
    } catch (error) {
      notify(errorMessage(error), 'error')
    }
    setBusy(false)
  }

  return (
    <Panel title="Password">
      <form className="password-form" onSubmit={submit}>
        <TextField label="Current password" type="password" value={current} onChange={setCurrent} required autoComplete="current-password" />
        <TextField label="New password" type="password" value={next} onChange={setNext} required autoComplete="new-password" hint="At least 10 characters." />
        <TextField label="Repeat new password" type="password" value={repeat} onChange={setRepeat} required autoComplete="new-password" />
        <button type="submit" className="button button-primary" disabled={busy}>Change password</button>
      </form>
    </Panel>
  )
}

export default SettingsPage
