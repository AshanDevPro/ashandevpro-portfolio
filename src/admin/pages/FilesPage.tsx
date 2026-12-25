import { useCallback, useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import type { UploadedFile } from '../api'
import { formatDate, formatSize } from '../format'
import { useStore } from '../store'

const kindLabels = { image: 'Image', video: 'Video', webgl: 'WebGL build' }

function FilesPage() {
  const { content, notify } = useStore()
  const [files, setFiles] = useState<UploadedFile[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [unusedOnly, setUnusedOnly] = useState(false)

  const load = useCallback(
    () => api.uploads().then(({ uploads }) => setFiles(uploads), (error) => { setFiles([]); notify(errorMessage(error), 'error') }),
    [notify],
  )
  useEffect(() => { void load() }, [load])

  if (!files) return <p className="hint" role="status">Loading files…</p>

  const saved = JSON.stringify(content)
  const isUsed = (file: UploadedFile) => saved.includes(file.url)
  const unused = files.filter((file) => !isUsed(file))
  const visible = unusedOnly ? unused : files
  const size = (list: UploadedFile[]) => formatSize(list.reduce((sum, file) => sum + file.size, 0))

  const remove = async (list: UploadedFile[]) => {
    const what = list.length === 1 ? 'this file' : `${list.length} unused files`
    if (!window.confirm(`Delete ${what} for good? Backups do not include files, so an older version of your content may miss them.`)) return
    setBusy(true)
    try {
      for (const file of list) await api.deleteUpload(file.url)
      notify(list.length === 1 ? 'File deleted' : `${list.length} files deleted`)
    } catch (error) {
      notify(errorMessage(error), 'error')
    }
    await load()
    setBusy(false)
  }

  return (
    <>
      <header className="page-head">
        <h1>Files</h1>
        {unused.length > 0 && (
          <button type="button" className="button button-danger" disabled={busy} onClick={() => void remove(unused)}>
            Delete {unused.length} unused ({size(unused)})
          </button>
        )}
      </header>
      <p className="hint">
        {files.length === 0
          ? 'Files you upload to projects and demos appear here.'
          : `${files.length} files, ${size(files)}. Deleting a project or replacing a build keeps its files until you remove them here.`}
      </p>
      {files.length > 0 && (
        <div className="chips" role="group" aria-label="Filter files">
          <button type="button" aria-pressed={!unusedOnly} onClick={() => setUnusedOnly(false)}>All <span>{files.length}</span></button>
          <button type="button" aria-pressed={unusedOnly} onClick={() => setUnusedOnly(true)}>Unused <span>{unused.length}</span></button>
        </div>
      )}
      <ul className="file-grid">
        {visible.map((file) => (
          <li key={file.url}>
            <a className="file-image" href={file.url} target="_blank" rel="noreferrer" aria-label={`Open ${file.url}`}>
              {file.kind === 'image' ? <img src={file.url} alt="" loading="lazy" /> : <span>{file.kind === 'video' ? '▶' : '◆'}</span>}
            </a>
            <strong>{file.url.replace('/index.html', '').split('/').pop()}</strong>
            <span className="hint">{kindLabels[file.kind]} · {formatSize(file.size)}</span>
            <span className="hint">{formatDate(file.modified)}</span>
            <div className="file-actions">
              <span className="tag">{isUsed(file) ? 'In use' : 'Unused'}</span>
              {!isUsed(file) && (
                <button type="button" className="button button-small button-danger" disabled={busy} aria-label={`Delete ${file.url}`} onClick={() => void remove([file])}>Delete</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default FilesPage
