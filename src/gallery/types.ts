export type CategoryId = 'games' | 'computer' | 'mobile'

export type DeviceType = 'phone-portrait' | 'phone-landscape' | 'monitor' | 'laptop' | 'browser'

export type ProjectMedia = {
  type: 'image' | 'video'
  /** Describes the media for screen readers, and labels the placeholder. */
  alt: string
  /** Path inside /public, e.g. "/gallery/neon-runner/01.webp". Leave out to show a placeholder. */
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
  primary?: boolean
}

export type GalleryProject = {
  /** Unique, URL-friendly name. */
  id: string
  title: string
  /** Small label above the title, e.g. "Mobile Game". */
  type: string
  /** Filters this project appears under. */
  categories: CategoryId[]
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
  links?: ProjectLink[]
  featured?: boolean
  /** Adds a visible "Placeholder" badge. Remove it once the entry is real. */
  placeholder?: boolean
}
