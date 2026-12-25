import type { Project, ProjectMedia } from './types'

/** The picture that stands for a project: its thumbnail, or else its first usable media. */
export function getCover(project: Project): ProjectMedia {
  const alt = `${project.title} preview`
  if (project.thumbnail) return { type: 'image', src: project.thumbnail, alt }
  return (
    project.media.find((item) => (item.type === 'video' ? item.poster : item.src)) ??
    project.media[0] ?? { type: 'image', alt }
  )
}

/** Address of the cover's still image, if there is one. */
export function getCoverImage(project: Project): string | undefined {
  const cover = getCover(project)
  return cover.type === 'video' ? cover.poster : cover.src
}
