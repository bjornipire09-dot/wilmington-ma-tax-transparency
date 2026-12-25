import type { ReactNode } from 'react'
import { propertyTaxCents } from '../../calculations/propertyTax'
import { classifyByShift } from '../../calculations/taxClassification'
import { levyBase } from '../../data'
import { cents, dollars, signedCents, signedPercent } from '../../lib/format'
import type { PropertyClass } from '../../types/finance'

const singleRate = classifyByShift(levyBase, 1)

const STYLE = {
  residential: { title: 'Residential property', bar: 'bg-residential', soft: 'bg-residential-soft', dot: 'bg-residential' },
  commercial: { title: 'Commercial property', bar: 'bg-commercial', soft: 'bg-commercial-soft', dot: 'bg-commercial' },
}

interface Props {
  type: PropertyClass
  assessedValue: number
  officialRateCents: number
  scenarioRateCents: number
  children?: ReactNode
}

export function ImpactPanel({ type, assessedValue, officialRateCents, scenarioRateCents, children }: Props) {
  const style = STYLE[type]
  const official = propertyTaxCents(assessedValue, officialRateCents)
  const scenario = propertyTaxCents(assessedValue, scenarioRateCents)
  const difference = scenario - official
  // Scale to the highest bill anywhere on the slider, so the bars stay comparable as it moves.
  const highestRate = type === 'residential' ? singleRate.residentialRateCents : officialRateCents
  const scale = propertyTaxCents(assessedValue, highestRate)
  const width = (n: number) => (scale === 0 ? 0 : (n / scale) * 100)

  return (
    <section aria-label={style.title} className="rounded-xl border border-line p-5 sm:p-6">
      <h3 className="flex items-center gap-2.5 text-lg"><span aria-hidden className={`size-3 rounded-sm ${style.dot}`} />{style.title}</h3>
      {children && <div className="mt-4">{children}</div>}
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5">
        <Item label="Tax rate per $1,000" value={cents(scenarioRateCents)} />
        <Item label="Annual tax bill" value={cents(scenario)} />
        <Item label="Change from current bill" value={signedCents(difference)} />
        <Item label="Percentage change" value={signedPercent(official === 0 ? 0 : difference / official)} />
      </dl>
      <div className="mt-6 space-y-3 text-sm">
        <Bar label="Current" value={cents(official)} width={width(official)} className="bg-context" track={style.soft} />
        <Bar label="Your scenario" value={cents(scenario)} width={width(scenario)} className={style.bar} track={style.soft} />
      </div>
      <p className="mt-4 text-sm text-muted">On {dollars(assessedValue)} of assessed value.</p>
    </section>
  )
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 text-xl font-semibold tracking-tight sm:text-2xl">{value}</dd>
    </div>
  )
}

function Bar({ label, value, width, className, track }: { label: string; value: string; width: number; className: string; track: string }) {
  return (
    <div>
      <div className="flex justify-between"><span className="text-muted">{label}</span><span className="font-semibold">{value}</span></div>
      <div className={`mt-1 h-2.5 rounded-r-sm ${track}`}>
        <div className={`h-full rounded-r-sm transition-[width] duration-150 ${className}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  )
}
