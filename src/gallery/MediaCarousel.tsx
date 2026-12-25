import { useEffect, useRef, useState } from 'react'
import type { TouchEvent } from 'react'
import DeviceMockup from './DeviceMockup'
import MediaView from './MediaView'
import { getCover } from '../content/cover'
import type { Project } from '../content/types'
import './gallery.css'

const SWIPE_DISTANCE = 45

function MediaCarousel({ project }: { project: Project }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const [index, setIndex] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const media = project.media.length > 0 ? project.media : [getCover(project)]
  const count = media.length
  const current = media[index]

  useEffect(() => {
    const syncFullscreen = () => {
      if (!document.fullscreenElement) setExpanded(false)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  const move = (step: number) => setIndex((index + step + count) % count)

  const toggleFullscreen = () => {
    if (expanded) {
      setExpanded(false)
      if (document.fullscreenElement) void document.exitFullscreen()
      return
    }
    // The expanded layout alone covers the window where the Fullscreen API is missing (iPhone).
    setExpanded(true)
    stageRef.current?.requestFullscreen?.().catch(() => {})
  }

  // Listen on the whole dialog, so the keys work wherever the focus is inside it.
  useEffect(() => {
    const dialog = stageRef.current?.closest('dialog')
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && expanded) {
        event.preventDefault() // Leave fullscreen without also closing the dialog.
        toggleFullscreen()
      }
      if (count < 2 || event.target instanceof HTMLVideoElement) return
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }
    dialog?.addEventListener('keydown', handleKeyDown)
    return () => dialog?.removeEventListener('keydown', handleKeyDown)
  })

  const handleTouchStart = (event: TouchEvent) => {
    const isSwipe = event.touches.length === 1 && !(event.target instanceof HTMLVideoElement)
    touchStart.current = isSwipe ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null
  }

  const handleTouchEnd = (event: TouchEvent) => {
    if (!touchStart.current || count < 2) return
    const dx = event.changedTouches[0].clientX - touchStart.current.x
    const dy = event.changedTouches[0].clientY - touchStart.current.y
    touchStart.current = null
    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1)
  }

  return (
    <div
      ref={stageRef}
      className={`carousel${expanded ? ' is-expanded' : ''}`}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${project.title} screenshots and videos`}
    >
      <div className="carousel-view" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <div className="carousel-slide" key={index}>
          <DeviceMockup
            device={current.device ?? project.device}
            screenRatio={current.device ? undefined : project.screenRatio}
          >
            <MediaView media={current} />
          </DeviceMockup>
        </div>
      </div>
      <div className="carousel-bar">
        {count > 1 && (
          <>
            <button type="button" className="icon-button" aria-label="Previous image or video" onClick={() => move(-1)}>←</button>
            <button type="button" className="icon-button" aria-label="Next image or video" onClick={() => move(1)}>→</button>
            <div className="carousel-dots">
              {media.map((item, itemIndex) => (
                <button
                  type="button"
                  key={itemIndex}
                  aria-label={`Show ${itemIndex + 1} of ${count}: ${item.alt}`}
                  aria-current={itemIndex === index}
                  onClick={() => setIndex(itemIndex)}
                />
              ))}
            </div>
          </>
        )}
        <span className="carousel-count" aria-live="polite">
          <span className="visually-hidden">{current.alt}, </span>{index + 1} / {count}
        </span>
        <button type="button" className="icon-button carousel-fullscreen" onClick={toggleFullscreen}>
          {expanded ? 'Exit fullscreen' : 'Fullscreen'}
        </button>
      </div>
    </div>
  )
}

export default MediaCarousel
