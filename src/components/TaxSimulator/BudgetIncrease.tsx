import { useId, useState } from 'react'
import { addedTaxCents } from '../../calculations/budgetIncrease'
import { levyBase, officialClassification as official } from '../../data'
import { cents, dollars, percent } from '../../lib/format'
import { useProperty } from '../../lib/property'
import { SectionHeading } from '../ui'

const MAX = 10_000_000

export function BudgetIncrease() {
  const id = useId()
  const { values } = useProperty()
  const [extra, setExtra] = useState(1_000_000)
  const add = (type: 'residential' | 'commercial') => addedTaxCents(levyBase, official.residentialFactor, values[type], extra, type)
  const home = add('residential')
  return (
    <section data-reveal className="mt-16 border-t border-line pt-12" aria-labelledby="increase">
      <SectionHeading id="increase" title="What would a bigger budget cost you?">
        <p>A new school roof, more firefighters, a tax override: see what raising more through property tax would add to a bill.</p>
      </SectionHeading>
      <div className="mt-6 grid gap-8 rounded-xl bg-canvas p-5 sm:p-7 lg:grid-cols-2 lg:gap-14">
        <div>
          <label htmlFor={id} className="font-semibold">Extra raised each year</label>
          <p className="mt-1 text-[2.25rem] leading-tight font-semibold tracking-[-0.03em] tabular-nums">{dollars(extra)}</p>
          <input id={id} type="range" className="range mt-2" min={100_000} max={MAX} step={100_000} value={extra} onChange={(e) => setExtra(Number(e.target.value))} aria-valuetext={dollars(extra)} style={{ '--fill': `${((extra - 100_000) / (MAX - 100_000)) * 100}%` } as React.CSSProperties} />
          <p className="mt-1 text-sm text-muted">{percent(extra / levyBase.totalLevy)} more than this year’s levy</p>
        </div>
        <dl className="grid grid-cols-2 gap-6 self-center">
          <div><dt className="text-sm text-muted">Home at {dollars(values.residential)}</dt><dd className="mt-1 text-stat font-semibold">+{cents(home)}</dd><dd className="text-sm text-muted normal-nums">a year, or {cents(Math.round(home / 12))} a month</dd></div>
          <div><dt className="text-sm text-muted">Business at {dollars(values.commercial)}</dt><dd className="mt-1 text-stat font-semibold">+{cents(add('commercial'))}</dd><dd className="text-sm text-muted normal-nums">a year</dd></div>
        </dl>
      </div>
      <p className="mt-4 max-w-text text-sm leading-relaxed text-muted">Keeps today’s assessed values and split between homes and businesses. Large projects are usually borrowed for, so compare the yearly payment, not the full price. Raising the levy past the Proposition 2½ limit needs a town vote.</p>
    </section>
  )
}
