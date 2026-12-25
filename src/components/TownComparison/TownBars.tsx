import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { FY, townData } from '../../data'
import { COLORS, TooltipBox } from '../Charts/theme'
import { DataTable } from '../ui'
import { METRICS, metricOptions, show, YEAR, type MetricId } from './metrics'

export function TownBars({ metric, selected, onSelect }: { metric: MetricId; selected: string; onSelect: (id: string) => void }) {
  const m = METRICS[metric]
  const all = townData.towns.map((t) => ({ id: t.id, name: t.name, value: t.years[YEAR]?.[metric] ?? null }))
  const rows = all.filter((r): r is typeof r & { value: number } => r.value !== null).sort((a, b) => a.value - b.value)
  const missing = all.filter((r) => r.value === null).map((r) => r.name)

  return (
    <div>
      <div className="h-[300px]" role="img" aria-label={`Bar chart of ${m.short.toLowerCase()}, ${FY}. ${rows.map((r) => `${r.name} ${m.format(r.value)}`).join(', ')}.`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 84, bottom: 0, left: 0 }} barSize={22} accessibilityLayer={false}>
            <XAxis type="number" hide domain={[0, 'dataMax']} />
            <YAxis type="category" dataKey="name" width={112} axisLine={false} tickLine={false} tick={{ fill: COLORS.ink, fontSize: 14 }} />
            <Tooltip cursor={{ fill: '#f3f5f7' }} content={({ active, payload }) => {
              const r = payload?.[0]?.payload as (typeof rows)[number] | undefined
              return active && r ? <TooltipBox title={r.name} rows={[{ label: `${m.short}, ${FY}`, value: m.format(r.value) }]} /> : null
            }} />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} isAnimationActive={false} onClick={(_, i) => { if (rows[i].id !== 'wilmington') onSelect(rows[i].id) }}>
              {rows.map((r) => (
                <Cell key={r.id} cursor={r.id === 'wilmington' ? 'default' : 'pointer'} fill={r.id === 'wilmington' ? COLORS.ink : r.id === selected ? COLORS.accent : COLORS.context} />
              ))}
              <LabelList dataKey="value" position="right" offset={8} formatter={(v) => m.format(Number(v))} fill={COLORS.ink} fontSize={14} fontWeight={600} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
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
