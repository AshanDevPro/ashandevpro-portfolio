import { useState } from 'react'
import type { FormEvent } from 'react'
import type { DeviceType, Project, ProjectMedia, Status } from '../../content/types'
import GalleryCard from '../../gallery/GalleryCard'
import { putItem, removeItem, takenIds } from '../actions'
import { AddressField } from '../AddressField'
import { devices } from '../devices'
import { EditorHead } from '../EditorHead'
import { uniqueId } from '../format'
import { navigate } from '../router'
import { SaveBar } from '../SaveBar'
import { useStore } from '../store'
import { Field, LinesField, Panel, RatioField, Rows, SelectField, TextField, Toggle } from '../ui'
import { uploadImage, uploadVideo } from '../upload'
import { ImageField, UploadBox } from '../UploadBox'
import { useDraft } from '../useDraft'

const emptyProject: Project = {
  id: '',
  status: 'draft',
  title: '',
  type: '',
  year: String(new Date().getFullYear()),
  role: '',
  categories: [],
  device: 'browser',
  summary: '',
  description: '',
  features: [],
  technologies: [],
  platforms: [],
  media: [],
  links: [],
  featured: false,
  latest: false,
  placeholder: false,
  updatedAt: '',
}

const linkIdeas = ['Live Demo', 'Download', 'Source code', 'Google Play', 'App Store', 'Steam', 'itch.io', 'Website']

const fileTitle = (name: string) => name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')

function ProjectEditor({ id }: { id: string }) {
  const { content } = useStore()
  const project = id === 'new' ? emptyProject : content.projects.find((item) => item.id === id)
  if (!project) return <p className="empty">This project no longer exists. <a href="#/projects">Back to projects</a></p>
  return <ProjectForm project={project} isNew={id === 'new'} />
}

function ProjectForm({ project, isNew }: { project: Project; isNew: boolean }) {
  const { content, save, saving, notify } = useStore()
  const { draft, dirty, update, markSaved } = useDraft(project)
  const [customAddress, setCustomAddress] = useState(false)
  const demo = content.demos.find((item) => item.projectId === project.id && !isNew)
  const taken = takenIds(content.projects)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (isNew && taken.includes(draft.id)) {
      notify(`The page address "${draft.id}" is already used. Choose a different one.`, 'error')
      return
    }
    const next = { ...draft, updatedAt: new Date().toISOString() }
    const message = next.status === 'published' ? `"${next.title}" is live` : `"${next.title}" saved as a draft`
    if (!(await save(putItem('projects', next), message))) return
    markSaved(next)
    if (isNew) navigate(`projects/${next.id}`)
  }

  const remove = async () => {
    if (!window.confirm(`Delete "${project.title}"? You can bring it back from a backup in Settings.`)) return
    if (await save(removeItem('projects', project.id), `"${project.title}" deleted`)) navigate('projects')
  }

  const addMedia = async (file: File, onProgress: (fraction: number) => void) => {
    const isVideo = file.type.startsWith('video/')
    const stored: { url: string; poster?: string } = await (isVideo ? uploadVideo : uploadImage)(file, onProgress)
    const item: ProjectMedia = { type: isVideo ? 'video' : 'image', src: stored.url, alt: fileTitle(file.name) }
    if (stored.poster) item.poster = stored.poster
    update((current) => ({ media: [...current.media, item] }))
  }

  const toggleCategory = (category: string) =>
    update(({ categories }) => ({
      categories: categories.includes(category) ? categories.filter((other) => other !== category) : [...categories, category],
    }))

  const preview: Project = {
    ...draft,
    title: draft.title || 'Project title',
    technologies: draft.technologies.filter((name) => name.trim()),
    platforms: draft.platforms.filter((name) => name.trim()),
  }

  return (
    <form onSubmit={submit}>
      <EditorHead
        back={{ path: 'projects', label: 'Projects' }}
        title={isNew ? 'New project' : project.title}
        status={project.status}
        publicPath={!isNew && project.status === 'published' ? `/projects/${project.id}` : undefined}
      />
      <div className="editor">
        <div className="editor-main">
          <Panel title="Basics">
            <TextField
              label="Title"
              value={draft.title}
              required
              maxLength={120}
              autoFocus={isNew}
              onChange={(title) =>
                update(isNew && !customAddress ? { title, id: title ? uniqueId(title, taken, 'project') : '' } : { title })}
            />
            <AddressField prefix="/projects/" value={draft.id} isNew={isNew} onChange={(address) => { setCustomAddress(true); update({ id: address }) }} />
            <Field label="Categories" hint={<>Where the project appears in the gallery. <a href="#/categories">Manage categories</a></>}>
              {(fieldId) => (
                <div className="chips" id={fieldId} role="group" aria-label="Categories">
                  {content.categories.map(({ id, label }) => (
                    <button type="button" key={id} aria-pressed={draft.categories.includes(id)} onClick={() => toggleCategory(id)}>{label}</button>
                  ))}
                </div>
              )}
            </Field>
            <div className="field-grid">
              <TextField label="Type" value={draft.type} onChange={(type) => update({ type })} placeholder="PC Game, Web Application…" maxLength={60} />
              <TextField label="Year" value={draft.year} onChange={(year) => update({ year })} maxLength={20} />
            </div>
            <TextField label="Short summary" value={draft.summary} onChange={(summary) => update({ summary })} rows={2} maxLength={400} hint="One sentence, shown on cards." />
            <TextField label="Description" value={draft.description} onChange={(description) => update({ description })} rows={6} maxLength={10000} />
          </Panel>

          <Panel title="Images and videos" intro="Shown in this order. Images are made smaller automatically, and videos get a cover image.">
            <UploadBox
              label="Choose images and videos, or drop them here"
              hint="JPG, PNG, WebP, GIF, MP4 or WebM. Up to 1 GB each."
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm"
              multiple
              onFile={addMedia}
            />
            <Rows items={draft.media} itemName="media item" onChange={(change) => update(({ media }) => ({ media: change(media) }))}>
              {(item, change) => (
                <div className="media-row">
                  <MediaThumb media={item} />
                  <div className="media-fields">
                    <TextField label="Description" value={item.alt} onChange={(alt) => change({ alt })} maxLength={300} hint="What the picture shows. Read aloud by screen readers." />
                    <SelectField
                      label="Shown on"
                      value={item.device ?? ''}
                      onChange={(device) => change({ device: (device || undefined) as DeviceType | undefined })}
                      options={[{ id: '', label: 'Same as the project' }, ...devices]}
                    />
                    {item.type === 'video' && (
                      <ImageField label="Cover image" value={item.poster} onChange={(poster) => change({ poster })} hint="Shown before the video plays." />
                    )}
                    {!item.src && (
                      <UploadBox
                        label="No file yet. Choose one"
                        accept={item.type === 'video' ? 'video/mp4,video/webm' : 'image/png,image/jpeg,image/webp,image/gif,image/avif'}
                        onFile={async (file, onProgress) => {
                          if (item.type === 'image') return change({ src: (await uploadImage(file, onProgress)).url })
                          const stored = await uploadVideo(file, onProgress)
                          change({ src: stored.url, poster: stored.poster })
                        }}
                      />
                    )}
                  </div>
                </div>
              )}
            </Rows>
          </Panel>

          <Panel title="Details">
            <div className="field-grid">
              <LinesField label="Technologies" value={draft.technologies} onChange={(technologies) => update({ technologies })} hint="One per line, e.g. Unity." />
              <LinesField label="Platforms" value={draft.platforms} onChange={(platforms) => update({ platforms })} hint="One per line, e.g. Android." />
            </div>
            <LinesField label="Key features" value={draft.features} onChange={(features) => update({ features })} />
            <TextField label="My role" value={draft.role} onChange={(role) => update({ role })} placeholder="Game Design · Programming" maxLength={200} />
          </Panel>

          <Panel title="Links" intro="Links to a live demo, download, store page or source code.">
            <datalist id="link-ideas">{linkIdeas.map((idea) => <option key={idea} value={idea} />)}</datalist>
            <Rows
              items={draft.links}
              itemName="link"
              onChange={(change) => update(({ links }) => ({ links: change(links) }))}
              create={() => ({ label: '', href: '', primary: false })}
            >
              {(link, change) => (
                <>
                  <div className="field-grid">
                    <Field label="Button text *">
                      {(fieldId) => <input id={fieldId} list="link-ideas" required maxLength={60} value={link.label} onChange={(event) => change({ label: event.target.value })} />}
                    </Field>
                    <TextField label="Address" value={link.href} onChange={(href) => change({ href })} placeholder="https://" required />
                  </div>
                  <Toggle label="Also show on the gallery card" checked={link.primary} onChange={(primary) => change({ primary })} />
                </>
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
            <Toggle label="Show under Latest Projects" checked={draft.latest} onChange={(latest) => update({ latest })} />
            <Toggle label="Featured" hint="Adds a badge and a brighter border." checked={draft.featured} onChange={(featured) => update({ featured })} />
            <Toggle label="Placeholder badge" hint="Marks an entry that is not a real project yet." checked={draft.placeholder} onChange={(placeholder) => update({ placeholder })} />
          </Panel>
          <Panel title="Playable demo">
            {demo ? (
              <p className="hint">Linked to <a href={`#/demos/${demo.id}`}>{demo.title}</a> ({demo.status === 'published' ? 'published' : 'draft'}).</p>
            ) : isNew ? (
              <p className="hint">Save the project first. Then you can add a WebGL demo to it.</p>
            ) : (
              <a className="button" href={`#/demos/new/${project.id}`}>+ Add a WebGL demo</a>
            )}
          </Panel>
          <Panel title="Appearance">
            <SelectField label="Device around the pictures" value={draft.device} onChange={(device) => update({ device: device as DeviceType })} options={devices} />
            <RatioField label="Screen shape" value={draft.screenRatio} onChange={(screenRatio) => update({ screenRatio })} automatic="Usual shape of the device" />
            <ImageField label="Card image" value={draft.thumbnail} onChange={(thumbnail) => update({ thumbnail })} hint="Optional. Uses the first picture otherwise." />
          </Panel>
          <Panel title="Card preview">
            <div className="card-preview" inert>
              <GalleryCard project={preview} demo={demo} onOpen={() => {}} />
            </div>
          </Panel>
        </div>
      </div>
      <SaveBar dirty={dirty} label={draft.status === 'published' ? (project.status === 'published' ? 'Update live project' : 'Publish') : 'Save draft'}>
        {!isNew && <button type="button" className="button button-danger" disabled={saving} onClick={() => void remove()}>Delete</button>}
      </SaveBar>
    </form>
  )
}

function MediaThumb({ media }: { media: ProjectMedia }) {
  const image = media.type === 'video' ? media.poster : media.src
  return (
    <div className="media-thumb">
      {image ? <img src={image} alt="" loading="lazy" /> : <span>{media.type === 'video' ? '▶' : '▧'}</span>}
      <small>{media.type === 'video' ? 'Video' : 'Image'}</small>
    </div>
  )
}

export default ProjectEditor
