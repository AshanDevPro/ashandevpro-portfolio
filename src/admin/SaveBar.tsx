import type { ReactNode } from 'react'
import { useStore } from './store'
import { useUploading } from './upload'

type SaveBarProps = {
  dirty: boolean
  label?: string
  children?: ReactNode
}

/** Stays in view at the bottom of an editor. Its main button submits the form around it. */
export function SaveBar({ dirty, label = 'Save', children }: SaveBarProps) {
  const { saving } = useStore()
  const uploading = useUploading()
  return (
    <div className="save-bar">
      <span className="hint" role="status">
        {uploading ? 'Wait for the upload to finish…' : saving ? 'Saving…' : dirty ? 'Unsaved changes' : 'All changes saved'}
      </span>
      {children}
      <button type="submit" className="button button-primary" disabled={saving || uploading || !dirty}>{label}</button>
    </div>
  )
}
