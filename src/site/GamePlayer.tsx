import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Demo } from '../content/types'
import './player.css'

/** Loads the game only after a click, because WebGL builds are large downloads. */
function GamePlayer({ demo }: { demo: Demo }) {
  const playerRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [playing, setPlaying] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const syncFullscreen = () => {
      if (!document.fullscreenElement) setExpanded(false)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  const toggleFullscreen = () => {
    if (expanded) {
      setExpanded(false)
      if (document.fullscreenElement) void document.exitFullscreen()
      return
    }
    // The expanded layout alone covers the window where the Fullscreen API is missing (iPhone).
    setExpanded(true)
    playerRef.current?.requestFullscreen?.().catch(() => {})
    frameRef.current?.focus()
  }

  return (
    <div
      ref={playerRef}
      className={`player${expanded ? ' is-expanded' : ''}`}
      style={{ '--ratio': demo.aspectRatio } as CSSProperties}
    >
      <div className="player-screen">
        {playing ? (
          <iframe
            ref={frameRef}
            src={demo.url}
            title={`${demo.title} game`}
            allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope; cross-origin-isolated"
            // The game needs the focus to receive key presses.
            onLoad={(event) => event.currentTarget.focus()}
          />
        ) : (
          <button type="button" className="player-start" onClick={() => setPlaying(true)}>
            {demo.thumbnail && <img src={demo.thumbnail} alt="" />}
            <span>▶ Play {demo.title}</span>
          </button>
        )}
      </div>
      {playing && (
        <div className="player-bar">
          <button type="button" className="icon-button" onClick={() => setPlaying(false)}>Stop game</button>
          <button type="button" className="icon-button" onClick={toggleFullscreen}>
            {expanded ? 'Exit fullscreen' : 'Fullscreen'}
          </button>
        </div>
      )}
    </div>
  )
}

export default GamePlayer
