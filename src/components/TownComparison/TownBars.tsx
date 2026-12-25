import { FY, townData } from '../../data'
import { useSeen } from '../../lib/motion'
import { DataTable } from '../ui'
import { METRICS, metricOptions, show, YEAR, type MetricId } from './metrics'

const ROW = 46

/** Ranked bars that trade places when the measure changes, so a town can be followed from one ranking to the next. */
export function TownBars({ metric, selected, onSelect }: { metric: MetricId; selected: string; onSelect: (id: string) => void }) {
  const m = METRICS[metric]
  const { ref, seen } = useSeen<HTMLDivElement>()
  const all = townData.towns.map((t) => ({ id: t.id, name: t.name, value: t.years[YEAR]?.[metric] ?? null }))
  const rows = all.filter((r): r is typeof r & { value: number } => r.value !== null)
  const ranked = [...rows].sort((a, b) => a.value - b.value)
  const largest = ranked.at(-1)?.value ?? 1
  const missing = all.filter((r) => r.value === null).map((r) => r.name)

  return (
    <div>
      {/* Clicking a bar is a shortcut. The town buttons above do the same for keyboards and screen readers. */}
      <div ref={ref} className="relative" style={{ height: rows.length * ROW }} role="img" aria-label={`Bar chart of ${m.short.toLowerCase()}, ${FY}. ${ranked.map((r) => `${r.name} ${m.format(r.value)}`).join(', ')}.`}>
        {rows.map((r) => {
          const wilmington = r.id === 'wilmington'
          const active = wilmington || r.id === selected
          return (
            <div
              key={r.id}
              onClick={wilmington ? undefined : () => onSelect(r.id)}
              className={`absolute inset-x-0 top-0 grid grid-cols-[7rem_1fr] items-center gap-3 rounded-lg transition duration-500 ease-out-soft ${wilmington ? '' : 'cursor-pointer hover:bg-canvas'}`}
              style={{ height: ROW, transform: `translateY(${ranked.indexOf(r) * ROW}px)` }}
            >
              <span className={`text-right text-ui ${active ? 'font-semibold' : ''}`}>{r.name}</span>
              <span className="flex items-center gap-2.5 pr-24">
                <span className={`h-6 shrink-0 rounded-r transition-[width,background-color] duration-500 ease-out-soft ${wilmington ? 'bg-ink' : active ? 'bg-accent' : 'bg-context'}`} style={{ width: seen ? `${(r.value / largest) * 100}%` : 0 }} />
                <span className="text-ui font-semibold tabular-nums">{m.format(r.value)}</span>
              </span>
            </div>
          )
        })}
      </div>
      {missing.length > 0 && <p className="mt-2 text-sm text-muted">Not available: {missing.join(', ')}.</p>}
      <DataTable
        summary={`Show all ${FY} figures as a table`}
        head={['Town', ...metricOptions.map((o) => o.label)]}
        rows={townData.towns.map((t) => [t.name, ...metricOptions.map((o) => show(o.value, t.years[YEAR]))])}
      />
    </div>
  )
}
