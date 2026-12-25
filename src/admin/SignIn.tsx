import { useState } from 'react'
import { api, errorMessage } from './api'
import type { Session } from './api'
import { TextField } from './ui'

type SignInProps = {
  /** False until the owner has chosen a password. */
  configured: boolean
  /** The session ended while the dashboard was open. */
  returning: boolean
  onSignedIn: (session: Session) => void
}

function SignIn({ configured, returning, onSignedIn }: SignInProps) {
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!configured && password !== repeat) return setError('The two passwords are not the same.')
    setBusy(true)
    setError('')
    try {
      onSignedIn(await (configured ? api.login(password) : api.setup(code, password)))
    } catch (problem) {
      setError(errorMessage(problem))
      setBusy(false)
    }
  }

  return (
    <div className="gate">
      <form className="gate-card" onSubmit={(event) => { event.preventDefault(); void submit() }}>
        <img src="/logo.png" alt="Ashan Dev" />
        <h1>{configured ? (returning ? 'Sign in again' : 'Sign in') : 'Set up your dashboard'}</h1>
        {returning && <p className="hint">Your session ended. Unsaved changes are still here.</p>}
        {!configured && (
          <>
            <p className="hint">
              Your setup code is in the file <b>ashandevpro-data/setup-code.txt</b> in your hosting account.
              In cPanel, open File Manager: the folder is next to <b>public_html</b>, not inside it.
            </p>
            <TextField label="Setup code" value={code} onChange={setCode} required autoComplete="off" autoFocus />
          </>
        )}
        <TextField
          label={configured ? 'Password' : 'New password'}
          type="password"
          value={password}
          onChange={setPassword}
          required
          autoFocus={configured}
          autoComplete={configured ? 'current-password' : 'new-password'}
          hint={configured ? undefined : 'At least 10 characters.'}
        />
        {!configured && (
          <TextField label="Repeat password" type="password" value={repeat} onChange={setRepeat} required autoComplete="new-password" />
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="button button-primary" disabled={busy}>
          {busy ? 'One moment…' : configured ? 'Sign in' : 'Create password'}
        </button>
      </form>
    </div>
  )
}

export default SignIn
