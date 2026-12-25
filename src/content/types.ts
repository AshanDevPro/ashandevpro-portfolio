/*
 * Everything the admin dashboard can change. The server rebuilds saved content
 * from these same fields: keep public/api/lib/validate.php in step.
 */

export type Status = 'published' | 'draft'

export type DeviceType = 'phone-portrait' | 'phone-landscape' | 'monitor' | 'laptop' | 'browser'

export type Category = {
  id: string
  label: string
}

export type ProjectMedia = {
  type: 'image' | 'video'
  /** Describes the media for screen readers, and labels the placeholder. */
  alt: string
  /** Leave out to show a placeholder. */
  src?: string
  /** Videos only: still image shown before the visitor presses play. */
  poster?: string
  /** Overrides the project's device for this one item. */
  device?: DeviceType
}

export type ProjectLink = {
  label: string
  href: string
  /** Shows this link as a button on the gallery card too (Live Demo / Download). */
  primary: boolean
}

export type Project = {
  /** Unique, URL-friendly name. The project's page is /projects/<id>. */
  id: string
  status: Status
  title: string
  /** Small label above the title, e.g. "Mobile Game". */
  type: string
  year: string
  role: string
  /** Ids of the categories this project appears under. */
  categories: string[]
  device: DeviceType
  /** Screen width / height, e.g. 9 / 16. Defaults to the usual ratio of the device. */
  screenRatio?: number
  /** Card image. Defaults to the first screenshot or video poster. */
  thumbnail?: string
  summary: string
  description: string
  features: string[]
  technologies: string[]
  platforms: string[]
  /** Carousel items, in display order. */
  media: ProjectMedia[]
  links: ProjectLink[]
  featured: boolean
  /** Also shows the project under "Latest Projects". */
  latest: boolean
  /** Adds a visible "Placeholder" badge. */
  placeholder: boolean
  updatedAt: string
}

export type DemoControl = {
  input: string
  action: string
}

export type Demo = {
  /** Unique, URL-friendly name. The demo's page is /play/<id>. */
  id: string
  status: Status
  title: string
  summary: string
  description: string
  thumbnail: string
  /** Start page of an uploaded build, or the address of a game hosted elsewhere. */
  url: string
  /** Player width / height. */
  aspectRatio: number
  controls: DemoControl[]
  /** The game can be played on phones and tablets. */
  touch: boolean
  /** The project this demo belongs to, or an empty string. */
  projectId: string
  updatedAt: string
}

export type Brand = {
  name: string
  description: string
  location: string
  logo: string
}

export type ContactItem = {
  icon: string
  label: string
  value: string
  href: string
}

export type SiteSettings = {
  notice: { enabled: boolean; title: string; text: string }
  hero: { title: string; text: string }
  focusAreas: { icon: string; label: string }[]
  stats: { value: string; label: string }[]
  availability: { enabled: boolean; title: string; text: string }
  brands: Brand[]
  contact: { title: string; text: string; email: string; items: ContactItem[] }
  footer: string
}

export type SiteContent = {
  categories: Category[]
  /** In display order. */
  projects: Project[]
  demos: Demo[]
  site: SiteSettings
}
