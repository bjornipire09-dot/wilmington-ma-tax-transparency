import { propertyTaxCents } from '../../calculations/propertyTax'
import { FY } from '../../data'
import { dollars, UNAVAILABLE } from '../../lib/format'
import { useProperty } from '../../lib/property'
import type { Town, TownYear } from '../../types/finance'
import { compareSentence, home, METRICS, metricOptions, show, YEAR } from './metrics'

export function HeadToHead({ town }: { town: Town }) {
  const { values } = useProperty()
  const a = home.years[YEAR]
  const b = town.years[YEAR]
  const sameHome = (y: TownYear | undefined) => (y?.residentialRateCents == null ? UNAVAILABLE : dollars(Math.round(propertyTaxCents(values.residential, y.residentialRateCents) / 100)))
  const rows = [
    ...metricOptions.map((o) => [METRICS[o.value].short, show(o.value, a), show(o.value, b)]),
    ['CIP shift', a?.cipShift?.toFixed(2) ?? UNAVAILABLE, b?.cipShift?.toFixed(2) ?? UNAVAILABLE],
    [`Tax on a home assessed at ${dollars(values.residential)}`, sameHome(a), sameHome(b)],
  ]
  return (
    <div>
      <p className="max-w-text text-lead" aria-live="polite">{compareSentence(town)}</p>
      <div className="relative mt-5 overflow-x-auto">
        <table className="w-full text-sm sm:text-base">
          <thead>
            <tr className="text-sm">
              <th scope="col" className="pb-2 text-left font-normal text-muted">{FY}</th>
              <th scope="col" className="pb-2 pl-3 text-right align-bottom font-semibold sm:pl-4"><Swatch className="bg-ink">Wilmington</Swatch></th>
              <th scope="col" className="pb-2 pl-3 text-right align-bottom font-semibold sm:pl-4"><Swatch className="bg-accent">{town.name}</Swatch></th>
            </tr>
          </thead>
          <tbody data-reveal="stagger">
            {rows.map(([label, x, y]) => (
              <tr key={label} className="border-t border-line">
                <th scope="row" className="py-3 text-left font-normal sm:text-ui">{label}</th>
                <td className="py-3 pl-3 text-right align-bottom font-semibold sm:pl-4">{x}</td>
                <td className="py-3 pl-3 text-right align-bottom font-semibold sm:pl-4">{y}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {town.note && <p className="mt-3 text-sm text-muted">{town.note}</p>}
    </div>
  )
}

/** The marker stays on the same line as the town's name, however narrow the column. */
const Swatch = ({ className, children }: { className: string; children: string }) => (
  <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
    <span aria-hidden className={`size-2.5 shrink-0 rounded-sm ${className}`} />
    {children}
  </span>
)
