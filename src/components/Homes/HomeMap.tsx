import { Minus, Pause, Play, Plus } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Home } from '../../calculations/homes'
import { dollars, integer } from '../../lib/format'
import type { HomesData } from '../../lib/homes'
import { prefersReducedMotion, useSeen } from '../../lib/motion'
import { Segmented } from '../ui'

/** One hue, dark to bright, so brighter always means a higher value. */
const RAMP = ['#3d5690', '#587ac0', '#83a1e0', '#b5c9f3', '#f2f5ff']
const LIT = '#ffcf6b'
const SAVED = '#36c79c'
const FIRST_YEAR = 1880
const PAD = 18

const NONE: string[] = []

type Mode = 'value' | 'year'
interface View { zoom: number; x: number; y: number }

interface Props {
  data: HomesData
  selected?: Home | null
  saved?: string[]
  onSelect?: (h: Home) => void
  /** A plain picture with no controls. */
  still?: boolean
  className?: string
}

export function HomeMap({ data, selected = null, saved = NONE, onSelect, still = false, className = '' }: Props) {
  const { ref: box, seen } = useSeen<HTMLDivElement>()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState<View>({ zoom: 1, x: data.width / 2, y: data.height / 2 })
  const [mode, setMode] = useState<Mode>('value')
  const lastYear = useMemo(() => Math.max(...data.homes.map((h) => h.built ?? 0)), [data])
  const [year, setYear] = useState(lastYear)
  const [playing, setPlaying] = useState(false)
  const [arrival, setArrival] = useState(() => (prefersReducedMotion() ? 1 : 0))
  const viewRef = useRef(view)
  useEffect(() => { viewRef.current = view })

  const homes = useMemo(() => data.homes.filter((h) => h.taxClass === 'residential'), [data])
  const { breaks, shade, order } = useMemo(() => {
    const sorted = homes.map((h) => h.value).sort((a, b) => a - b)
    const cuts = [0.2, 0.4, 0.6, 0.8].map((q) => sorted[Math.floor(sorted.length * q)])
    const far = Math.hypot(data.width, data.height) / 2
    return {
      breaks: cuts,
      shade: homes.map((h) => cuts.filter((c) => h.value >= c).length),
      order: homes.map((h) => Math.hypot(h.x - data.width / 2, h.y - data.height / 2) / far),
    }
  }, [homes, data])
  const standing = useMemo(() => homes.filter((h) => h.built !== null && h.built <= year).length, [homes, year])

  useEffect(() => {
    if (!box.current) return
    const observer = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [box])

  // Homes light up outward from the middle of town the first time the map is seen.
  useEffect(() => {
    if (!seen || arrival >= 1) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / 1600)
      setArrival(t)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // Runs once. `arrival` is only read to skip the animation when it is already complete.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen])

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setYear((y) => (y >= lastYear ? y : y + 1)), 70)
    return () => clearInterval(timer)
  }, [playing, lastYear])
  useEffect(() => { if (year >= lastYear) setPlaying(false) }, [year, lastYear])

  const scaleAt = useCallback((zoom: number) => Math.min((size.w - PAD * 2) / data.width, (size.h - PAD * 2) / data.height) * zoom, [size, data])
  const clamp = useCallback((v: View): View => {
    const zoom = Math.min(8, Math.max(1, v.zoom))
    if (zoom === 1) return { zoom, x: data.width / 2, y: data.height / 2 }
    return { zoom, x: Math.min(data.width, Math.max(0, v.x)), y: Math.min(data.height, Math.max(0, v.y)) }
  }, [data])

  // Move to a view smoothly.
  const flight = useRef(0)
  const flyTo = useCallback((to: View) => {
    cancelAnimationFrame(flight.current)
    const target = clamp(to)
    if (prefersReducedMotion()) return setView(target)
    const from = viewRef.current
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / 700)
      const e = 1 - (1 - t) ** 3
      setView(t === 1 ? target : { zoom: from.zoom + (target.zoom - from.zoom) * e, x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e })
      if (t < 1) flight.current = requestAnimationFrame(tick)
    }
    flight.current = requestAnimationFrame(tick)
  }, [clamp])
  useEffect(() => () => cancelAnimationFrame(flight.current), [])
  useEffect(() => { if (selected) flyTo({ zoom: Math.max(3.5, viewRef.current.zoom), x: selected.x, y: selected.y }) }, [selected, flyTo])

  useEffect(() => {
    const c = canvas.current
    if (!c || !size.w) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (c.width !== Math.round(size.w * dpr) || c.height !== Math.round(size.h * dpr)) {
      c.width = Math.round(size.w * dpr)
      c.height = Math.round(size.h * dpr)
    }
    const g = c.getContext('2d')
    if (!g) return
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, size.w, size.h)
    const scale = scaleAt(view.zoom)
    const px = (h: Home) => size.w / 2 + (h.x - view.x) * scale
    const py = (h: Home) => size.h / 2 - (h.y - view.y) * scale
    const r = Math.max(1, Math.min(7, 13 * scale))
    // Drawn in groups by shade, dimmest first, so the brightest homes stay visible.
    for (let s = 0; s < RAMP.length; s++) {
      g.fillStyle = RAMP[s]
      g.beginPath()
      homes.forEach((h, i) => {
        if (shade[i] !== s || order[i] > arrival) return
        if (mode === 'year' && (h.built === null || h.built > year || (playing && year - h.built < 4))) return
        const x = px(h), y = py(h)
        if (x < -8 || y < -8 || x > size.w + 8 || y > size.h + 8) return
        g.moveTo(x + r, y)
        g.arc(x, y, r, 0, Math.PI * 2)
      })
      g.fill()
    }
    if (mode === 'year' && playing) {
      g.fillStyle = LIT
      g.beginPath()
      for (const h of homes) {
        if (h.built === null || h.built > year || year - h.built >= 4) continue
        const x = px(h), y = py(h)
        g.moveTo(x + r * 1.7, y)
        g.arc(x, y, r * 1.7, 0, Math.PI * 2)
      }
      g.fill()
    }
    g.lineWidth = 2
    for (const id of saved) {
      const h = data.byId.get(id)
      if (!h) continue
      g.strokeStyle = SAVED
      g.beginPath()
      g.arc(px(h), py(h), r + 4, 0, Math.PI * 2)
      g.stroke()
    }
    if (selected) {
      const x = px(selected), y = py(selected)
      g.fillStyle = LIT
      g.beginPath()
      g.arc(x, y, Math.max(5, r + 1), 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = LIT
      g.beginPath()
      g.arc(x, y, Math.max(12, r + 8), 0, Math.PI * 2)
      g.stroke()
    }
  }, [size, view, homes, shade, order, arrival, mode, year, playing, selected, saved, data, scaleAt])

  const drag = useRef<{ x: number; y: number; view: View; moved: boolean } | null>(null)
  function pick(e: React.PointerEvent) {
    const rect = canvas.current!.getBoundingClientRect()
    const scale = scaleAt(view.zoom)
    const x = view.x + (e.clientX - rect.left - size.w / 2) / scale
    const y = view.y - (e.clientY - rect.top - size.h / 2) / scale
    let best: Home | null = null
    let nearest = (e.pointerType === 'mouse' ? 14 : 24) / scale
    for (const h of homes) {
      if (mode === 'year' && (h.built === null || h.built > year)) continue
      const d = Math.hypot(h.x - x, h.y - y)
      if (d < nearest) { nearest = d; best = h }
    }
    if (best) onSelect?.(best)
  }

  const zoomBy = (f: number) => flyTo({ ...viewRef.current, zoom: viewRef.current.zoom * f })
  const round = 'grid size-10 place-items-center rounded-lg border border-line bg-canvas text-ink transition active:scale-95 hover:border-ink disabled:opacity-40'

  return (
    <div className={className}>
      <div ref={box} className="relative h-full min-h-0 grow">
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Map of ${integer(homes.length)} homes in Wilmington. Each point is one home, brighter for a higher assessed value.${selected ? ` ${selected.label} is highlighted.` : ''}`}
          className={`absolute inset-0 size-full ${still ? '' : view.zoom > 1 ? 'cursor-grab touch-none active:cursor-grabbing' : 'cursor-crosshair touch-pan-y'}`}
          onPointerDown={still ? undefined : (e) => { e.currentTarget.setPointerCapture(e.pointerId); cancelAnimationFrame(flight.current); drag.current = { x: e.clientX, y: e.clientY, view, moved: false } }}
          onPointerMove={still ? undefined : (e) => {
            const d = drag.current
            if (!d) return
            const dx = e.clientX - d.x, dy = e.clientY - d.y
            if (Math.hypot(dx, dy) > 6) d.moved = true
            const scale = scaleAt(d.view.zoom)
            if (d.moved && d.view.zoom > 1) setView(clamp({ ...d.view, x: d.view.x - dx / scale, y: d.view.y + dy / scale }))
          }}
          onPointerUp={still ? undefined : (e) => { if (drag.current && !drag.current.moved) pick(e); drag.current = null }}
          onPointerCancel={() => { drag.current = null }}
        />
        {!still && (
          <div className="absolute right-3 top-3 flex flex-col gap-1.5">
            <button type="button" className={round} aria-label="Zoom in" onClick={() => zoomBy(1.7)} disabled={view.zoom >= 8}><Plus size={18} aria-hidden /></button>
            <button type="button" className={round} aria-label="Zoom out" onClick={() => zoomBy(1 / 1.7)} disabled={view.zoom <= 1}><Minus size={18} aria-hidden /></button>
          </div>
        )}
        {mode === 'year' && !still && (
          <p className="pointer-events-none absolute left-3 top-3 rounded-lg bg-paper/85 px-2 pb-1"><span className="block text-4xl font-semibold tracking-tight tabular-nums">{year}</span><span className="text-sm text-muted">{integer(standing)} of today’s homes built</span></p>
        )}
      </div>
      {!still && (
        <div className="space-y-3 border-t border-line p-4">
          <Segmented label="What the map shows" value={mode} onChange={(m) => { setMode(m); setPlaying(false); setYear(lastYear) }} options={[{ value: 'value', label: 'Assessed value' }, { value: 'year', label: 'Watch the town grow' }]} />
          {mode === 'value' ? (
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              {RAMP.map((c, i) => (
                <li key={c} className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full" style={{ background: c }} />{i === 0 ? `Under ${dollars(Math.round(breaks[0] / 1000))}k` : i === 4 ? `${dollars(Math.round(breaks[3] / 1000))}k and up` : `${dollars(Math.round(breaks[i - 1] / 1000))}k to ${dollars(Math.round(breaks[i] / 1000))}k`}</li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center gap-3">
              <button type="button" className={`${round} shrink-0`} aria-label={playing ? 'Pause' : 'Play'} onClick={() => { if (!playing && year >= lastYear) setYear(FIRST_YEAR); setPlaying(!playing) }}>{playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}</button>
              <input type="range" className="range" aria-label="Year" min={FIRST_YEAR} max={lastYear} value={year} onChange={(e) => { setPlaying(false); setYear(Number(e.target.value)) }} style={{ '--fill': `${((year - FIRST_YEAR) / (lastYear - FIRST_YEAR)) * 100}%` } as React.CSSProperties} />
            </div>
          )}
          <p className="text-sm text-muted">{mode === 'value' ? 'Tap a house to open its receipt. Zoom in to find yours, then drag to move.' : 'Shows homes that are standing now, by the year they were built. Homes since torn down are not in the records.'}</p>
        </div>
      )}
    </div>
  )
}
