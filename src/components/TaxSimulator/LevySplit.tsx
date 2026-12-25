import { useSeen } from '../../lib/motion'
import type { Classification } from '../../calculations/taxClassification'
import { dollars, percent } from '../../lib/format'

/** Who pays the levy, before and after. The total never changes. */
export function LevySplit({ official, scenario }: { official: Classification; scenario: Classification }) {
  const { ref, seen } = useSeen<HTMLDivElement>()
  return (
    <div ref={ref} data-grown={seen} className="bars space-y-5">
      <Row label="Current" c={official} />
      <Row label="Your scenario" c={scenario} />
    </div>
  )
}

function Row({ label, c }: { label: string; c: Classification }) {
  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <div className="bar mt-1.5 flex h-7 gap-0.5" aria-hidden>
        <div className="rounded-l-sm bg-residential" style={{ width: percent(c.residentialLevyShare, 3) }} />
        <div className="grow rounded-r-sm bg-commercial" />
      </div>
      <div className="mt-1.5 flex justify-between gap-4 text-sm">
        <p><span className="font-semibold">{percent(c.residentialLevyShare)}</span> <span className="text-muted">residential, {dollars(c.residentialLevy)}</span></p>
        <p className="text-right"><span className="font-semibold">{percent(c.cipLevyShare)}</span> <span className="text-muted">business, {dollars(c.cipLevy)}</span></p>
      </div>
    </div>
  )
}
