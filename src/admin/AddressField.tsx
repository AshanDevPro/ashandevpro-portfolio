import { slugify } from './format'
import { TextField } from './ui'

type AddressFieldProps = {
  prefix: string
  value: string
  isNew: boolean
  onChange: (value: string) => void
}

/** The page's address. It stays fixed after the first save, so shared links keep working. */
export function AddressField({ prefix, value, isNew, onChange }: AddressFieldProps) {
  if (!isNew) return <p className="hint">Page address: <b>{prefix}{value}</b></p>
  return (
    <TextField
      label="Page address"
      value={value}
      onChange={(text) => onChange(text.endsWith('-') ? `${slugify(text)}-` : slugify(text))}
      hint={`${prefix}${value || '…'} — this cannot be changed after saving.`}
      required
      maxLength={60}
    />
  )
}
