import { useState } from 'react'
import type { DragEvent } from 'react'

/** Props that let the rows of a list be dragged into a new order. The up and down buttons do the same by keyboard. */
export function useDragOrder(onMove: (from: number, to: number) => void) {
  const [dragged, setDragged] = useState<number | null>(null)
  const [target, setTarget] = useState<number | null>(null)
  const reset = () => { setDragged(null); setTarget(null) }

  return {
    handle: (index: number) => ({
      draggable: true,
      onDragStart: (event: DragEvent) => {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', '')
        const row = event.currentTarget.closest('[data-row]')
        if (row) event.dataTransfer.setDragImage(row, 20, 20)
        setDragged(index)
      },
      onDragEnd: reset,
    }),
    row: (index: number) => ({
      'data-row': true,
      'data-drop': dragged !== null && target === index && dragged !== index ? (dragged < index ? 'after' : 'before') : undefined,
      onDragOver: (event: DragEvent) => {
        if (dragged === null) return
        event.preventDefault()
        setTarget(index)
      },
      onDrop: (event: DragEvent) => {
        if (dragged === null) return
        event.preventDefault()
        if (dragged !== index) onMove(dragged, index)
        reset()
      },
    }),
  }
}
