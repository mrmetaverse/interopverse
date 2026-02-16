import { useRef, useCallback, useEffect, useState } from 'react'

interface UseDragOptions {
  enabled: boolean
  onDrag: (dx: number, dz: number) => void
}

export function useDrag({ enabled, onDrag }: UseDragOptions) {
  const dragging = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const start = useCallback(
    (e: { clientX: number; clientY: number }) => {
      if (!enabled) return
      dragging.current = true
      setIsDragging(true)
      last.current = { x: e.clientX, y: e.clientY }
    },
    [enabled]
  )

  useEffect(() => {
    if (!enabled) return
    const onMove = (e: PointerEvent) => {
      if (!dragging.current || !last.current) return
      const dx = (e.clientX - last.current.x) * 0.008
      const dz = (e.clientY - last.current.y) * 0.008
      last.current = { x: e.clientX, y: e.clientY }
      onDrag(dx, dz)
    }
    const onUp = () => {
      dragging.current = false
      last.current = null
      setIsDragging(false)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointerleave', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointerleave', onUp)
    }
  }, [enabled, onDrag])

  return { start, isDragging }
}
