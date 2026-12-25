import { useState } from 'react'
import type { ProjectMedia } from '../content/types'

type MediaViewProps = {
  media: ProjectMedia
  /** Shows a still image instead of a player, for use on cards. */
  still?: boolean
}

/** One screenshot or video. Falls back to a labelled placeholder if the file is missing. */
function MediaView({ media, still = false }: MediaViewProps) {
  const [failed, setFailed] = useState(false)
  const isPlayer = media.type === 'video' && !still
  const src = media.type === 'video' && still ? media.poster : media.src

  if (!src || failed) {
    return (
      <div className="media-placeholder" role="img" aria-label={`Placeholder: ${media.alt}`}>
        <b>{media.type === 'video' ? '▶' : '▧'}</b>
        <strong>{media.alt}</strong>
        <span>Placeholder</span>
      </div>
    )
  }

  if (isPlayer) {
    return (
      <video
        src={src}
        poster={media.poster}
        aria-label={media.alt}
        controls
        playsInline
        preload="none"
        onError={() => setFailed(true)}
      />
    )
  }

  return <img src={src} alt={media.alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />
}

export default MediaView
