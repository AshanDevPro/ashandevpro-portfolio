import { useId } from 'react'
import type { ReactNode } from 'react'
import type { Status } from '../content/types'
import { moveItem } from './format'
import { useDragOrder } from './useDragOrder'

const ratios = [
  { value: 16 / 9, label: '16:9 widescreen' },
  { value: 16 / 10, label: '16:10' },
  { value: 4 / 3, label: '4:3' },
  { value: 1, label: '1:1 square' },
  { value: 3 / 4, label: '3:4 upright' },
  { value: 9 / 16, label: '9:16 phone, upright' },
]

type FieldProps = {
  label: string
  hint?: ReactNode
  children: (id: string) => ReactNode
}

export function Field({ label, hint, children }: FieldProps) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children(id)}
      {hint && <p className="hint">{hint}</p>}
    </div>
  )
}

type TextFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  hint?: ReactNode
  placeholder?: string
  required?: boolean
  maxLength?: number
  type?: 'text' | 'email' | 'password'
  autoComplete?: string
  autoFocus?: boolean
  /** Shows a taller box for longer text. */
  rows?: number
}

export function TextField({ label, value, onChange, hint, rows, type = 'text', ...rest }: TextFieldProps) {
  return (
    <Field label={rest.required ? `${label} *` : label} hint={hint}>
      {(id) =>
        rows ? (
          <textarea
            id={id}
            rows={rows}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={rest.placeholder}
            required={rest.required}
            maxLength={rest.maxLength}
          />
        ) : (
          <input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} {...rest} />
        )}
    </Field>
  )
}

type LinesFieldProps = {
  label: string
  value: string[]
  onChange: (value: string[]) => void
  hint?: string
  rows?: number
}

/** A list of short texts, typed one per line. The server drops empty lines. */
export function LinesField({ label, value, onChange, hint = 'One per line.', rows = 4 }: LinesFieldProps) {
  return (
    <TextField label={label} hint={hint} rows={rows} value={value.join('\n')} onChange={(text) => onChange(text === '' ? [] : text.split('\n'))} />
  )
}

type SelectFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  options: { id: string; label: string }[]
  hint?: string
}

export function SelectField({ label, value, onChange, options, hint }: SelectFieldProps) {
  return (
    <Field label={label} hint={hint}>
      {(id) => (
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
        </select>
      )}
    </Field>
  )
}

type RatioFieldProps = {
  label: string
  value: number | undefined
  onChange: (value: number | undefined) => void
  /** Label for "no value". Leave out if a value is needed. */
  automatic?: string
  hint?: string
}

export function RatioField({ label, value, onChange, automatic, hint }: RatioFieldProps) {
  const known = ratios.find((ratio) => value !== undefined && Math.abs(ratio.value - value) < 0.002)
  const options = [
    ...(automatic ? [{ id: '', label: automatic }] : []),
    ...ratios.map((ratio) => ({ id: String(ratio.value), label: ratio.label })),
    ...(value !== undefined && !known ? [{ id: String(value), label: `Custom (${value.toFixed(2)}:1)` }] : []),
  ]
  return (
    <SelectField
      label={label}
      hint={hint}
      options={options}
      value={value === undefined ? '' : String(known?.value ?? value)}
      onChange={(next) => onChange(next === '' ? undefined : Number(next))}
    />
  )
}

type ToggleProps = {
  label: string
  hint?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function Toggle({ label, hint, checked, onChange }: ToggleProps) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  )
}

export function Panel({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {intro && <p className="hint">{intro}</p>}
      {children}
    </section>
  )
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status status-${status}`}>{status === 'published' ? 'Published' : 'Draft'}</span>
}

type MoveButtonsProps = {
  name: string
  index: number
  count: number
  onMove: (from: number, to: number) => void
}

export function MoveButtons({ name, index, count, onMove }: MoveButtonsProps) {
  return (
    <span className="move-buttons">
      <button type="button" className="button button-small" aria-label={`Move ${name} up`} disabled={index === 0} onClick={() => onMove(index, index - 1)}>↑</button>
      <button type="button" className="button button-small" aria-label={`Move ${name} down`} disabled={index === count - 1} onClick={() => onMove(index, index + 1)}>↓</button>
    </span>
  )
}

type RowsProps<T> = {
  items: T[]
  /** Receives a function, so a slow upload in one row never undoes edits made meanwhile. */
  onChange: (change: (items: T[]) => T[]) => void
  /** Makes an empty row. Leave out if rows are added in another way. */
  create?: () => T
  addLabel?: string
  itemName: string
  children: (item: T, update: (change: Partial<T>) => void, index: number) => ReactNode
}

/** An editable list: every row can be changed, moved and removed. */
export function Rows<T extends object>({ items, onChange, create, addLabel, itemName, children }: RowsProps<T>) {
  const move = (from: number, to: number) => onChange((current) => moveItem(current, from, to))
  const drag = useDragOrder(move)

  return (
    <div className="rows">
      {items.map((item, index) => (
        <div className="row" key={index} {...drag.row(index)}>
          <span className="drag-handle" aria-hidden="true" title="Drag to move" {...drag.handle(index)}>⠿</span>
          <div className="row-fields">
            {children(item, (change) => onChange((current) => current.map((other, at) => (at === index ? { ...other, ...change } : other))), index)}
          </div>
          <div className="row-actions">
            <MoveButtons name={`${itemName} ${index + 1}`} index={index} count={items.length} onMove={move} />
            <button
              type="button"
              className="button button-small button-danger"
              aria-label={`Remove ${itemName} ${index + 1}`}
              onClick={() => onChange((current) => current.filter((_, at) => at !== index))}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
      {create && (
        <button type="button" className="button" onClick={() => onChange((current) => [...current, create()])}>
          + {addLabel ?? `Add ${itemName}`}
        </button>
      )}
    </div>
  )
}
