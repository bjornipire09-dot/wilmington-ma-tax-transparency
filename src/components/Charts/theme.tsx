import type { ReactNode } from 'react'

export const COLORS = {
  ink: '#16202c',
  muted: '#556171',
  line: '#dde2e8',
  residential: '#00805f',
  commercial: '#bf5700',
  accent: '#3557ab',
  context: '#aab4c0',
}
export const AXIS = { tick: { fill: COLORS.muted, fontSize: 13 }, tickLine: false } as const

export function TooltipBox({ title, rows }: { title: ReactNode; rows: { label: string; value: string; color?: string }[] }) {
  return (
    <div className="rounded-lg border border-line bg-paper px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold">{title}</p>
      <ul className="mt-1 space-y-0.5">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center gap-2">
            {r.color && <span aria-hidden className="h-0.5 w-3 rounded" style={{ background: r.color }} />}
            <span className="text-muted">{r.label}</span>
            <span className="ml-auto pl-3 font-semibold">{r.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Legend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-2">
          <span aria-hidden className="w-4 border-t-2" style={{ borderColor: i.color, borderStyle: i.dashed ? 'dashed' : 'solid' }} />
          {i.label}
        </li>
      ))}
    </ul>
  )
}
