import type { FormEvent } from 'react'
import { SaveBar } from '../SaveBar'
import { useStore } from '../store'
import { Panel, Rows, TextField, Toggle } from '../ui'
import { ImageField } from '../UploadBox'
import { useDraft } from '../useDraft'

function SitePage() {
  const { content, save } = useStore()
  const { draft, dirty, update, markSaved } = useDraft(content.site)
  const { notice, hero, availability, contact } = draft

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (await save((current) => ({ ...current, site: draft }), 'Site content is live')) markSaved(draft)
  }

  return (
    <form onSubmit={submit}>
      <header className="page-head">
        <h1>Site content</h1>
        <a className="button" href="/" target="_blank" rel="noreferrer">View site ↗</a>
      </header>
      <Panel title="Notice at the top">
        <Toggle label="Show the notice" checked={notice.enabled} onChange={(enabled) => update({ notice: { ...notice, enabled } })} />
        <div className="field-grid">
          <TextField label="Notice" value={notice.title} onChange={(title) => update({ notice: { ...notice, title } })} maxLength={80} />
          <TextField label="Second part" value={notice.text} onChange={(text) => update({ notice: { ...notice, text } })} maxLength={80} />
        </div>
      </Panel>
      <Panel title="Introduction">
        <TextField label="Headline" value={hero.title} onChange={(title) => update({ hero: { ...hero, title } })} rows={2} required maxLength={200} />
        <TextField label="Text" value={hero.text} onChange={(text) => update({ hero: { ...hero, text } })} rows={3} maxLength={1000} />
      </Panel>
      <Panel title="Focus areas">
        <Rows items={draft.focusAreas} itemName="focus area" create={() => ({ icon: '•', label: '' })} onChange={(change) => update(({ focusAreas }) => ({ focusAreas: change(focusAreas) }))}>
          {(area, change) => (
            <div className="field-grid is-narrow-first">
              <TextField label="Symbol" value={area.icon} onChange={(icon) => change({ icon })} maxLength={8} />
              <TextField label="Text" value={area.label} onChange={(label) => change({ label })} required maxLength={80} />
            </div>
          )}
        </Rows>
      </Panel>
      <Panel title="Statistics">
        <Rows items={draft.stats} itemName="statistic" create={() => ({ value: '', label: '' })} onChange={(change) => update(({ stats }) => ({ stats: change(stats) }))}>
          {(stat, change) => (
            <div className="field-grid is-narrow-first">
              <TextField label="Number" value={stat.value} onChange={(value) => change({ value })} required maxLength={20} />
              <TextField label="Text" value={stat.label} onChange={(label) => change({ label })} maxLength={60} />
            </div>
          )}
        </Rows>
        <Toggle label="Show availability" checked={availability.enabled} onChange={(enabled) => update({ availability: { ...availability, enabled } })} />
        <div className="field-grid">
          <TextField label="Availability" value={availability.title} onChange={(title) => update({ availability: { ...availability, title } })} maxLength={40} />
          <TextField label="Text below" value={availability.text} onChange={(text) => update({ availability: { ...availability, text } })} maxLength={60} />
        </div>
      </Panel>
      <Panel title="My other brands">
        <Rows items={draft.brands} itemName="brand" create={() => ({ name: '', description: '', location: '', logo: '' })} onChange={(change) => update(({ brands }) => ({ brands: change(brands) }))}>
          {(brand, change) => (
            <>
              <div className="field-grid">
                <TextField label="Name" value={brand.name} onChange={(name) => change({ name })} required maxLength={80} />
                <TextField label="Location and role" value={brand.location} onChange={(location) => change({ location })} maxLength={100} />
              </div>
              <TextField label="Description" value={brand.description} onChange={(description) => change({ description })} rows={2} maxLength={600} />
              <ImageField label="Logo" value={brand.logo || undefined} onChange={(logo) => change({ logo: logo ?? '' })} />
            </>
          )}
        </Rows>
      </Panel>
      <Panel title="Contact">
        <TextField label="Title" value={contact.title} onChange={(title) => update({ contact: { ...contact, title } })} maxLength={100} />
        <TextField label="Text" value={contact.text} onChange={(text) => update({ contact: { ...contact, text } })} rows={2} maxLength={600} />
        <TextField label="Email for Hire Me buttons" type="email" value={contact.email} onChange={(email) => update({ contact: { ...contact, email } })} hint="Used on project pages." />
        <Rows
          items={contact.items}
          itemName="contact"
          create={() => ({ icon: '', label: '', value: '', href: '' })}
          onChange={(change) => update((current) => ({ contact: { ...current.contact, items: change(current.contact.items) } }))}
        >
          {(item, change) => (
            <>
              <div className="field-grid is-narrow-first">
                <TextField label="Symbol" value={item.icon} onChange={(icon) => change({ icon })} maxLength={8} />
                <TextField label="Label" value={item.label} onChange={(label) => change({ label })} required maxLength={60} />
              </div>
              <div className="field-grid">
                <TextField label="Text" value={item.value} onChange={(value) => change({ value })} required maxLength={200} />
                <TextField label="Link" value={item.href} onChange={(href) => change({ href })} placeholder="https://, mailto: or tel:" hint="Leave empty for plain text." />
              </div>
            </>
          )}
        </Rows>
      </Panel>
      <Panel title="Footer">
        <TextField label="Text" value={draft.footer} onChange={(footer) => update({ footer })} maxLength={200} />
      </Panel>
      <SaveBar dirty={dirty} label="Update site" />
    </form>
  )
}

export default SitePage
