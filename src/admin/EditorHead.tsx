import type { Status } from '../content/types'
import { StatusBadge } from './ui'

type EditorHeadProps = {
  back: { path: string; label: string }
  title: string
  status: Status
  /** Address of the public page, while there is one. */
  publicPath?: string
}

export function EditorHead({ back, title, status, publicPath }: EditorHeadProps) {
  return (
    <header className="page-head">
      <div>
        <a className="back-link" href={`#/${back.path}`}>← {back.label}</a>
        <h1>{title}</h1>
      </div>
      <div className="page-head-side">
        <StatusBadge status={status} />
        {publicPath && <a className="button" href={publicPath} target="_blank" rel="noreferrer">View on site ↗</a>}
      </div>
    </header>
  )
}
