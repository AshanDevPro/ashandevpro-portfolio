import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Demo, Status } from '../../content/types'
import GamePlayer from '../../site/GamePlayer'
import { putItem, removeItem, takenIds } from '../actions'
import { AddressField } from '../AddressField'
import { EditorHead } from '../EditorHead'
import { formatSize, uniqueId } from '../format'
import { navigate, useRoute } from '../router'
import { SaveBar } from '../SaveBar'
import { useStore } from '../store'
import { Panel, RatioField, Rows, SelectField, TextField, Toggle } from '../ui'
import { uploadBuild } from '../upload'
import { ImageField, UploadBox } from '../UploadBox'
import { useDraft } from '../useDraft'

const emptyDemo: Demo = {
  id: '',
  status: 'draft',
  title: '',
  summary: '',
  description: '',
  thumbnail: '',
  url: '',
  aspectRatio: 16 / 9,
  controls: [],
  touch: false,
  projectId: '',
  updatedAt: '',
}

const controlSets = [
  { label: 'WASD + mouse', controls: [{ input: 'W A S D', action: 'Move' }, { input: 'Mouse', action: 'Look around' }, { input: 'Space', action: 'Jump' }] },
  { label: 'Arrow keys', controls: [{ input: '← ↑ ↓ →', action: 'Move' }, { input: 'Space', action: 'Jump' }] },
  { label: 'Touch', controls: [{ input: 'Tap', action: 'Select' }, { input: 'Swipe', action: 'Move' }] },
]

function DemoEditor({ id }: { id: string }) {
  const { content } = useStore()
  const [, , projectId] = useRoute() // "#/demos/new/<project>" starts a demo for that project.

  if (id !== 'new') {
    const demo = content.demos.find((item) => item.id === id)
    if (!demo) return <p className="empty">This demo no longer exists. <a href="#/demos">Back to game demos</a></p>
    return <DemoForm demo={demo} isNew={false} />
  }
  const project = content.projects.find((item) => item.id === projectId)
  const start = project
    ? { title: project.title, summary: project.summary, projectId: project.id, id: uniqueId(project.title, takenIds(content.demos), 'demo') }
    : {}
  return <DemoForm key={projectId} demo={{ ...emptyDemo, ...start }} isNew />
}

/** Accepts an address or a whole <iframe> code, as copied from sites like itch.io. */
function readEmbed(text: string) {
  if (!text.includes('<')) return text.trim()
  const frame = new DOMParser().parseFromString(text, 'text/html').querySelector('iframe')
  const address = frame?.getAttribute('src') ?? ''
  return address.startsWith('//') ? `https:${address}` : address
}

function DemoForm({ demo, isNew }: { demo: Demo; isNew: boolean }) {
  const { content, save, saving, notify } = useStore()
  const { draft, dirty, update, markSaved } = useDraft(demo)
  const [customAddress, setCustomAddress] = useState(false)
  const [source, setSource] = useState<'upload' | 'embed'>(demo.url && !demo.url.startsWith('/uploads/') ? 'embed' : 'upload')
  const [buildInfo, setBuildInfo] = useState('')
  const taken = takenIds(content.demos)
  const isUploaded = draft.url.startsWith('/uploads/')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (isNew && taken.includes(draft.id)) {
      notify(`The page address "${draft.id}" is already used. Choose a different one.`, 'error')
      return
    }
    const next = { ...draft, updatedAt: new Date().toISOString() }
    const message = next.status === 'published' ? `"${next.title}" is live` : `"${next.title}" saved as a draft`
    if (!(await save(putItem('demos', next), message))) return
    markSaved(next)
    if (isNew) navigate(`demos/${next.id}`)
  }

  const remove = async () => {
    if (!window.confirm(`Delete "${demo.title}"? You can bring it back from a backup in Settings.`)) return
    if (await save(removeItem('demos', demo.id), `"${demo.title}" deleted`)) navigate('demos')
  }

  const addBuild = async (file: File, onProgress: (fraction: number) => void) => {
    const build = await uploadBuild(file, onProgress)
    update((current) => ({ url: build.url, aspectRatio: build.aspectRatio ?? current.aspectRatio }))
    setBuildInfo(
      `${build.files} files, ${formatSize(build.size)}` +
      (build.skipped > 0 ? `. ${build.skipped} files were left out because they are hidden or could run on the server.` : ''),
    )
  }

  return (
    <form onSubmit={submit}>
      <EditorHead
        back={{ path: 'demos', label: 'Game demos' }}
        title={isNew ? 'New game demo' : demo.title}
        status={demo.status}
        publicPath={!isNew && demo.status === 'published' ? `/play/${demo.id}` : undefined}
      />
      <div className="editor">
        <div className="editor-main">
          <Panel title="Game">
            <div className="chips" role="group" aria-label="Where the game comes from">
              <button type="button" aria-pressed={source === 'upload'} onClick={() => setSource('upload')}>Upload a WebGL build</button>
              <button type="button" aria-pressed={source === 'embed'} onClick={() => setSource('embed')}>Embed from another site</button>
            </div>
            {source === 'upload' ? (
              <>
                {isUploaded && <p className="hint">✓ Build added{buildInfo && `: ${buildInfo}`}. Upload another ZIP to replace it.</p>}
                <UploadBox
                  label={isUploaded ? 'Choose a new version (ZIP), or drop it here' : 'Choose your WebGL build (ZIP), or drop it here'}
                  hint="Zip the folder your engine created, with index.html inside. Works with Unity, Godot, Three.js and other web games. Up to 1 GB."
                  accept=".zip,application/zip"
                  onFile={addBuild}
                />
              </>
            ) : (
              <TextField
                label="Game address or embed code"
                value={isUploaded ? '' : draft.url}
                onChange={(text) => { setBuildInfo(''); update({ url: readEmbed(text) }) }}
                placeholder="https:// or <iframe src=…>"
                hint="Paste the embed code from itch.io, Unity Play or another site. The other site must allow embedding."
              />
            )}
            {draft.url && <GamePlayer key={draft.url} demo={{ ...draft, title: draft.title || 'demo' }} />}
          </Panel>

          <Panel title="About the demo">
            <TextField
              label="Title"
              value={draft.title}
              required
              maxLength={120}
              onChange={(title) =>
                update(isNew && !customAddress ? { title, id: title ? uniqueId(title, taken, 'demo') : '' } : { title })}
            />
            <AddressField prefix="/play/" value={draft.id} isNew={isNew} onChange={(address) => { setCustomAddress(true); update({ id: address }) }} />
            <TextField label="Short summary" value={draft.summary} onChange={(summary) => update({ summary })} rows={2} maxLength={400} hint="One sentence, shown on the card and above the game." />
            <TextField label="Description" value={draft.description} onChange={(description) => update({ description })} rows={5} maxLength={10000} />
          </Panel>

          <Panel title="Controls">
            {draft.controls.length === 0 && (
              <div className="chips" role="group" aria-label="Start with common controls">
                {controlSets.map((set) => (
                  <button type="button" key={set.label} onClick={() => update({ controls: set.controls })}>{set.label}</button>
                ))}
              </div>
            )}
            <Rows
              items={draft.controls}
              itemName="control"
              onChange={(change) => update(({ controls }) => ({ controls: change(controls) }))}
              create={() => ({ input: '', action: '' })}
            >
              {(control, change) => (
                <div className="field-grid">
                  <TextField label="Key or button" value={control.input} onChange={(input) => change({ input })} required maxLength={60} />
                  <TextField label="What it does" value={control.action} onChange={(action) => change({ action })} maxLength={120} />
                </div>
              )}
            </Rows>
          </Panel>
        </div>

        <div className="editor-side">
          <Panel title="Publishing">
            <SelectField
              label="Status"
              value={draft.status}
              onChange={(status) => update({ status: status as Status })}
              options={[{ id: 'draft', label: 'Draft: only you can see it' }, { id: 'published', label: 'Published: live on the site' }]}
            />
            <SelectField
              label="Part of project"
              value={draft.projectId}
              onChange={(projectId) => update({ projectId })}
              options={[{ id: '', label: 'None' }, ...content.projects.map(({ id, title }) => ({ id, label: title }))]}
              hint="Adds a Play Demo button to that project."
            />
          </Panel>
          <Panel title="Thumbnail">
            <ImageField label="Card image" value={draft.thumbnail || undefined} onChange={(thumbnail) => update({ thumbnail: thumbnail ?? '' })} hint="A screenshot of the game works well." />
          </Panel>
          <Panel title="Player">
            <RatioField label="Shape" value={draft.aspectRatio} onChange={(aspectRatio) => update({ aspectRatio: aspectRatio ?? 16 / 9 })} hint="Set automatically from Unity builds." />
            <Toggle label="Works on phones and tablets" hint="If off, visitors on touch screens see a short note." checked={draft.touch} onChange={(touch) => update({ touch })} />
          </Panel>
        </div>
      </div>
      <SaveBar dirty={dirty} label={draft.status === 'published' ? (demo.status === 'published' ? 'Update live demo' : 'Publish') : 'Save draft'}>
        {!isNew && <button type="button" className="button button-danger" disabled={saving} onClick={() => void remove()}>Delete</button>}
      </SaveBar>
    </form>
  )
}

export default DemoEditor
