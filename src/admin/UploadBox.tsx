import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { errorMessage } from './api'
import { useStore } from './store'
import { uploadImage } from './upload'

type UploadBoxProps = {
  label: ReactNode
  hint?: ReactNode
  /** File types the picker offers, e.g. "image/*". */
  accept: string
  multiple?: boolean
  /** Handles one file at a time. Report progress from 0 to 1. */
  onFile: (file: File, onProgress: (fraction: number) => void) => Promise<void>
}

/** A box to drop files on, which also opens the file picker. */
export function UploadBox({ label, hint, accept, multiple = false, onFile }: UploadBoxProps) {
  const id = useId()
  const { notify } = useStore()
  const [over, setOver] = useState(false)
  const [progress, setProgress] = useState<{ name: string; fraction: number } | null>(null)

  const uploadAll = async (list: FileList) => {
    const files = Array.from(list).slice(0, multiple ? undefined : 1)
    for (const file of files) {
      setProgress({ name: file.name, fraction: 0 })
      try {
        await onFile(file, (fraction) => setProgress({ name: file.name, fraction }))
      } catch (error) {
        notify(errorMessage(error), 'error')
      }
    }
    setProgress(null)
  }

  if (progress) {
    const percent = Math.round(progress.fraction * 100)
    return (
      <div className="upload-box is-busy" role="status">
        <strong>{percent < 100 ? `Uploading ${progress.name}` : `Processing ${progress.name}`}</strong>
        <progress max={100} value={percent} aria-label="Upload progress" />
        <span className="hint">{percent < 100 ? `${percent}%` : 'Almost done…'}</span>
      </div>
    )
  }

  return (
    <label
      htmlFor={id}
      className={`upload-box${over ? ' is-over' : ''}`}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes('Files')) return
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        if (event.dataTransfer.files.length > 0) void uploadAll(event.dataTransfer.files)
      }}
    >
      <input
        id={id}
        type="file"
        className="visually-hidden"
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          const { files } = event.target
          if (files && files.length > 0) void uploadAll(files)
        }}
      />
      <strong>{label}</strong>
      {hint && <span className="hint">{hint}</span>}
    </label>
  )
}

type ImageFieldProps = {
  label: string
  value: string | undefined
  onChange: (url: string | undefined) => void
  hint?: string
}

export function ImageField({ label, value, onChange, hint }: ImageFieldProps) {
  return (
    <div className="field" role="group" aria-label={label}>
      <span className="field-label">{label}</span>
      {value ? (
        <div className="image-field">
          <img src={value} alt="" />
          <button type="button" className="button button-small" onClick={() => onChange(undefined)}>Remove image</button>
        </div>
      ) : (
        <UploadBox
          label="Choose an image or drop it here"
          hint={hint}
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          onFile={async (file, onProgress) => onChange((await uploadImage(file, onProgress)).url)}
        />
      )}
    </div>
  )
}
