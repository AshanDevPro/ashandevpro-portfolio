import { useEffect, useRef } from 'react'

const SPACING = 28
const DOT_SIZE = 1.6
const BASE_ALPHA = 0.2
const CURSOR_RADIUS = 150
const CURSOR_PUSH = 22
const RIPPLE_SPEED = 0.65 // px per ms
const RIPPLE_WIDTH = 70
const RIPPLE_LIFE = 1100 // ms
const RIPPLE_PUSH = 16

type Dot = { homeX: number; homeY: number; x: number; y: number; glow: number }
type Ripple = { x: number; y: number; start: number }

function startDots(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let dots: Dot[] = []
  let ripples: Ripple[] = []
  const pointer = { x: 0, y: 0, active: false }
  let width = 0
  let height = 0
  let frame = 0
  let lastTime = 0

  const render = (time: number) => {
    const elapsed = lastTime ? Math.min(time - lastTime, 50) : 16
    lastTime = time
    const ease = 1 - Math.exp(-elapsed / 90)
    let moving = false

    ripples = ripples.filter((ripple) => time - ripple.start < RIPPLE_LIFE)
    context.clearRect(0, 0, width, height)
    context.fillStyle = '#fff'

    for (const dot of dots) {
      let targetX = dot.homeX
      let targetY = dot.homeY
      let targetGlow = 0

      if (pointer.active) {
        const dx = dot.homeX - pointer.x
        const dy = dot.homeY - pointer.y
        const distance = Math.hypot(dx, dy)
        if (distance < CURSOR_RADIUS) {
          const strength = (1 - distance / CURSOR_RADIUS) ** 2
          targetX += (dx / (distance || 1)) * strength * CURSOR_PUSH
          targetY += (dy / (distance || 1)) * strength * CURSOR_PUSH
          targetGlow = 1 - distance / CURSOR_RADIUS
        }
      }

      for (const ripple of ripples) {
        const age = Math.max(0, time - ripple.start)
        const dx = dot.homeX - ripple.x
        const dy = dot.homeY - ripple.y
        const distance = Math.hypot(dx, dy)
        const offset = Math.abs(distance - age * RIPPLE_SPEED)
        if (offset < RIPPLE_WIDTH) {
          const strength = (1 - offset / RIPPLE_WIDTH) * (1 - age / RIPPLE_LIFE)
          targetX += (dx / (distance || 1)) * strength * RIPPLE_PUSH
          targetY += (dy / (distance || 1)) * strength * RIPPLE_PUSH
          targetGlow = Math.max(targetGlow, strength)
        }
      }

      dot.x += (targetX - dot.x) * ease
      dot.y += (targetY - dot.y) * ease
      dot.glow += (targetGlow - dot.glow) * ease
      if (
        Math.abs(targetX - dot.x) > 0.05 ||
        Math.abs(targetY - dot.y) > 0.05 ||
        Math.abs(targetGlow - dot.glow) > 0.005
      ) moving = true

      const size = DOT_SIZE + dot.glow * 1.6
      context.globalAlpha = BASE_ALPHA + dot.glow * 0.65
      context.fillRect(dot.x - size / 2, dot.y - size / 2, size, size)
    }

    // Stop drawing once everything has settled, so an idle page uses no CPU.
    frame = moving || ripples.length > 0 ? requestAnimationFrame(render) : 0
    if (!frame) lastTime = 0
  }

  const wake = () => {
    if (!frame) frame = requestAnimationFrame(render)
  }

  const resize = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    context.setTransform(scale, 0, 0, scale, 0, 0)

    dots = []
    for (let y = SPACING / 2; y < height; y += SPACING) {
      for (let x = SPACING / 2; x < width; x += SPACING) {
        dots.push({ homeX: x, homeY: y, x, y, glow: 0 })
      }
    }
    wake()
  }

  const handleMove = (event: PointerEvent) => {
    if (reducedMotion.matches) return
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.active = true
    wake()
  }

  const handleDown = (event: PointerEvent) => {
    if (reducedMotion.matches) return
    ripples = [...ripples.slice(-3), { x: event.clientX, y: event.clientY, start: performance.now() }]
    wake()
  }

  const clearPointer = () => {
    pointer.active = false
    wake()
  }

  const handleUp = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') clearPointer()
  }

  const handleMotionChange = () => {
    ripples = []
    clearPointer()
  }

  resize()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', handleMove, { passive: true })
  window.addEventListener('pointerdown', handleDown, { passive: true })
  window.addEventListener('pointerup', handleUp)
  window.addEventListener('pointercancel', clearPointer)
  document.documentElement.addEventListener('pointerleave', clearPointer)
  reducedMotion.addEventListener('change', handleMotionChange)

  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', handleMove)
    window.removeEventListener('pointerdown', handleDown)
    window.removeEventListener('pointerup', handleUp)
    window.removeEventListener('pointercancel', clearPointer)
    document.documentElement.removeEventListener('pointerleave', clearPointer)
    reducedMotion.removeEventListener('change', handleMotionChange)
  }
}

/** Decorative dot grid: dots move away from the pointer and ripple on click. */
function InteractiveDots() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (canvas && context) return startDots(canvas, context)
  }, [])

  return <canvas ref={canvasRef} className="interactive-dots" aria-hidden="true" />
}

export default InteractiveDots
