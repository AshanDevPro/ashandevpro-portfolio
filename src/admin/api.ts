import type { SiteContent } from '../content/types'

const ENDPOINT = '/api/index.php'

export type Session = {
  configured: boolean
  signedIn: boolean
  csrf: string
  /** Largest piece of a file one request may carry, in bytes. */
  chunkSize: number
}

export type SavedContent = {
  revision: number
  savedAt: string | null
  /** Null until the first save. */
  content: SiteContent | null
}

export type Backup = {
  revision: number
  savedAt: string
  projects: number
  demos: number
}

export type UploadedFile = {
  url: string
  kind: 'image' | 'video' | 'webgl'
  size: number
  modified: string
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

let csrf = ''
let onSessionEnded = () => {}

export function setSessionEndedHandler(handler: () => void) {
  onSessionEnded = handler
}

async function request<T>(action: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${ENDPOINT}?action=${action}`, { credentials: 'same-origin', ...init })
  } catch {
    throw new ApiError(0, 'The server cannot be reached. Check your internet connection.')
  }
  const answer = await response.json().catch(() => {
    throw new ApiError(
      response.status,
      import.meta.env.DEV
        ? 'The local admin server is not running. Start it with "npm run dev:api".'
        : `The server gave an unexpected answer (${response.status}). Please try again.`,
    )
  })
  if (!response.ok) {
    if (response.status === 401) onSessionEnded()
    throw new ApiError(response.status, answer.error ?? 'Something went wrong.')
  }
  return answer as T
}

const get = <T,>(action: string) => request<T>(action)

const post = <T,>(action: string, body: object = {}) =>
  request<T>(action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
    body: JSON.stringify(body),
  })

async function withSession(answer: Promise<Session>) {
  const session = await answer
  csrf = session.csrf
  return session
}

export const api = {
  session: () => withSession(get('session')),
  setup: (code: string, password: string) => withSession(post('setup', { code, password })),
  login: (password: string) => withSession(post('login', { password })),
  logout: () => withSession(post('logout')),
  changePassword: (current: string, next: string) => withSession(post('password', { current, next })),
  content: () => get<SavedContent>('content'),
  save: (content: SiteContent, revision: number) => post<SavedContent>('save', { content, revision }),
  backups: () => get<{ backups: Backup[] }>('backups'),
  restore: (backup: number, revision: number) => post<SavedContent>('restore', { backup, revision }),
  uploads: () => get<{ uploads: UploadedFile[] }>('uploads'),
  deleteUpload: (url: string) => post('delete-upload', { url }),
  uploadChunk: (form: FormData, signal?: AbortSignal) =>
    request<{ received: number }>('upload-chunk', {
      method: 'POST',
      headers: { 'X-CSRF-Token': csrf },
      body: form,
      signal,
    }),
  finishUpload: <T,>(body: { uploadId: string; kind: string; name: string; size: number }) =>
    post<T>('upload-finish', body),
}

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong.'
