import { defaultContent } from './defaults'
import type { SiteContent } from './types'

/** Published content, written by the dashboard each time something is saved. */
const CONTENT_URL = '/uploads/content.json'
const TIMEOUT_MS = 6000

export async function loadContent(): Promise<SiteContent> {
  try {
    const response = await fetch(CONTENT_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) })
    // Until the first save there is no file, and some servers answer with a page instead.
    if (!response.ok || !response.headers.get('content-type')?.includes('json')) return defaultContent
    return (await response.json()) as SiteContent
  } catch {
    return defaultContent
  }
}
