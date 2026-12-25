import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { classifyByShift, type Classification } from '../../calculations/taxClassification'
import { levyBase } from '../../data'
import { cents } from '../../lib/format'
import { AXIS, COLORS, Legend, TooltipBox } from '../Charts/theme'
import { DataTable } from '../ui'
import { MAX_SHIFT, MIN_SHIFT, OFFICIAL_SHIFT } from './ShiftSlider'

const curve = Array.from({ length: Math.round((MAX_SHIFT - MIN_SHIFT) * 100) + 1 }, (_, i) => {
  const shift = Math.round((MIN_SHIFT + i / 100) * 100) / 100
  const c = classifyByShift(levyBase, shift)
  return { shift, residential: c.residentialRateCents, commercial: c.cipRateCents, factor: c.residentialFactor }
})

export function RateChart({ scenario, shift }: { scenario: Classification; shift: number }) {
  return (
    <div>
      <Legend items={[{ label: 'Residential rate', color: COLORS.residential }, { label: 'Commercial, industrial and personal property rate', color: COLORS.commercial }]} />
      <div className="mt-4 h-[320px]" role="img" aria-label={`Line chart. As the shift rises from ${MIN_SHIFT.toFixed(2)} to ${MAX_SHIFT.toFixed(2)}, the residential rate falls from ${cents(curve[0].residential)} to ${cents(curve.at(-1)!.residential)} and the commercial rate rises from ${cents(curve[0].commercial)} to ${cents(curve.at(-1)!.commercial)}.`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={curve} margin={{ top: 24, right: 20, bottom: 24, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={COLORS.line} />
            <XAxis dataKey="shift" type="number" domain={[MIN_SHIFT, MAX_SHIFT]} ticks={[1, 1.25, 1.5, 1.75]} tickFormatter={(v: number) => v.toFixed(2)} {...AXIS} axisLine={{ stroke: COLORS.context }} label={{ value: 'CIP shift', position: 'insideBottom', offset: -14, fill: COLORS.muted, fontSize: 13 }} />
            <YAxis domain={[0, 3000]} ticks={[0, 1000, 2000, 3000]} tickFormatter={(v: number) => `$${v / 100}`} width={44} {...AXIS} axisLine={false} />
            <Tooltip
              cursor={{ stroke: COLORS.context }}
              content={({ active, payload }) => {
                const p = payload?.[0]?.payload as (typeof curve)[number] | undefined
                return active && p ? (
                  <TooltipBox title={`Shift ${p.shift.toFixed(2)}`} rows={[
                    { label: 'Commercial rate', value: cents(p.commercial), color: COLORS.commercial },
                    { label: 'Residential rate', value: cents(p.residential), color: COLORS.residential },
                    { label: 'Residential factor', value: p.factor.toFixed(4) },
                  ]} />
                ) : null
              }}
            />
            <ReferenceLine x={OFFICIAL_SHIFT} stroke={COLORS.ink} strokeDasharray="3 3" label={{ value: 'Current', position: 'insideTopRight', dy: -20, fill: COLORS.ink, fontSize: 13 }} />
            {shift !== OFFICIAL_SHIFT && (
              <ReferenceLine x={shift} stroke={COLORS.ink} label={{ value: 'Your scenario', position: shift > 1.35 ? 'insideTopRight' : 'insideTopLeft', dy: -20, dx: shift > 1.6 ? -52 : 0, fill: COLORS.ink, fontSize: 13 }} />
            )}
            <Line dataKey="commercial" stroke={COLORS.commercial} strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
            <Line dataKey="residential" stroke={COLORS.residential} strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
            <ReferenceDot x={shift} y={scenario.cipRateCents} r={5.5} fill={COLORS.commercial} stroke="#fff" strokeWidth={2} />
            <ReferenceDot x={shift} y={scenario.residentialRateCents} r={5.5} fill={COLORS.residential} stroke="#fff" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        summary="Show these rates as a table"
        head={['CIP shift', 'Residential factor', 'Residential rate', 'Commercial rate']}
        rows={curve.filter((_, i) => i % 5 === 0).map((p) => [p.shift.toFixed(2), p.factor.toFixed(6), cents(p.residential), cents(p.commercial)])}
      />
    </div>
  )
}
