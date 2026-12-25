import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A number that can be set directly (dragging) or glided to a target (choosing a preset).
 * Each frame lands on a real step, so everything calculated from it stays correct on the way.
 */
export function useGlide(initial: number, step: number) {
  const [value, setValue] = useState(initial)
  const [target, setTarget] = useState(initial)
  const frame = useRef(0)

  const set = useCallback((next: number) => {
    cancelAnimationFrame(frame.current)
    setTarget(next)
    setValue(next)
  }, [])

  const glideTo = useCallback((next: number) => {
    cancelAnimationFrame(frame.current)
    if (prefersReducedMotion()) return set(next)
    setTarget(next)
    const from = value
    const duration = 320 + 480 * Math.min(1, Math.abs(next - from) / 0.75)
    let start: number | undefined
    const tick = (now: number) => {
      start ??= now
      const t = Math.min(1, (now - start) / duration)
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
      setValue(t === 1 ? next : Number((Math.round((from + (next - from) * eased) / step) * step).toFixed(6)))
      if (t < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [value, step, set])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  return { value, target, set, glideTo }
}

/** Becomes true the first time the element is on screen. */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    if (seen || !ref.current) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.15 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [seen])
  return { ref, seen }
}

/** Tracks the active item in a group, so one marker can slide between items. */
export function useMarker<T extends HTMLElement>(selector: string, active: string) {
  const ref = useRef<T>(null)
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  useLayoutEffect(() => {
    const group = ref.current
    if (!group) return
    const measure = () => {
      const el = group.querySelector<HTMLElement>(selector)
      setBox(el && { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(group)
    return () => observer.disconnect()
  }, [selector, active])
  return { ref, box }
}
