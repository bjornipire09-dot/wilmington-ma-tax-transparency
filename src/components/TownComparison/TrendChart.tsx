import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { townData } from '../../data'
import { AXIS, COLORS, Legend, TooltipBox } from '../Charts/theme'
import { DataTable } from '../ui'
import { METRICS, show, type MetricId } from './metrics'

const { years } = townData.meta

export function TrendChart({ metric, selected }: { metric: MetricId; selected: string }) {
  const m = METRICS[metric]
  const rows = years.map((year) => ({ year, ...Object.fromEntries(townData.towns.map((t) => [t.id, t.years[String(year)]?.[metric] ?? null])) }))
  const color = (id: string) => (id === 'wilmington' ? COLORS.ink : id === selected ? COLORS.accent : COLORS.context)
  // Context lines first, so the two towns being compared sit on top.
  const order = [...townData.towns].sort((a, b) => rank(a.id) - rank(b.id))
  function rank(id: string) { return id === 'wilmington' ? 2 : id === selected ? 1 : 0 }
  const selectedName = townData.towns.find((t) => t.id === selected)!.name

  return (
    <div>
      <Legend items={[{ label: 'Wilmington', color: COLORS.ink }, { label: selectedName, color: COLORS.accent }, { label: 'Other neighbors', color: COLORS.context }]} />
      <div className="morph mt-4 h-[320px]" role="img" aria-label={`Line chart of ${m.short.toLowerCase()} from FY${years[0]} to FY${years.at(-1)} for six communities. The table below has every value.`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 8, right: 24, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={COLORS.line} />
            <XAxis dataKey="year" tickFormatter={(y: number) => `FY${String(y).slice(2)}`} {...AXIS} axisLine={{ stroke: COLORS.context }} padding={{ left: 12, right: 12 }} />
            <YAxis domain={[0, 'auto']} tickFormatter={m.axis} width={56} {...AXIS} axisLine={false} />
            <Tooltip cursor={{ stroke: COLORS.context }} content={({ active, payload, label }) =>
              active && payload?.length ? (
                <TooltipBox title={`FY${label}`} rows={[...payload].sort((a, b) => Number(b.value) - Number(a.value)).map((p) => ({ label: String(p.name), value: m.format(Number(p.value)), color: color(String(p.dataKey)) }))} />
              ) : null
            } />
            {order.map((t) => (
              <Line key={t.id} dataKey={t.id} name={t.name} stroke={color(t.id)} strokeWidth={rank(t.id) ? 2.5 : 1.75} dot={rank(t.id) ? { r: 3.5, fill: color(t.id), strokeWidth: 0 } : false} activeDot={{ r: 5 }} isAnimationActive={false} connectNulls={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <DataTable summary="Show the trend as a table" head={['Town', ...years.map((y) => `FY${y}`)]} rows={townData.towns.map((t) => [t.name, ...years.map((y) => show(metric, t.years[String(y)]))])} />
    </div>
  )
}
