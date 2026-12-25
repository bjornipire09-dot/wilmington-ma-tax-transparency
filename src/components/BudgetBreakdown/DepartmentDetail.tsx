import { FY, PRIOR_FY, wilmington } from '../../data'
import { dollars, percent, signedDollars, signedPercent } from '../../lib/format'
import { Roll } from '../Motion'
import type { BudgetCategory, BudgetYear } from '../../types/finance'

const total = wilmington.budget.total.value
const YEARS = Object.keys(wilmington.budget.yearBasis) as BudgetYear[]

export function DepartmentDetail({ category: c }: { category: BudgetCategory }) {
  const now = c.amounts[FY]
  const before = c.amounts[PRIOR_FY]
  const parts = c.components.map((x) => ({ label: x.label, now: x.amounts[FY], before: x.amounts[PRIOR_FY] })).sort((a, b) => b.now - a.now)
  return (
    <section aria-live="polite" aria-label={`${c.label} details`} className="rounded-xl border border-line p-5 sm:p-7">
      <div key={c.id} className="swap">
      <h2 className="text-heading">{c.label}</h2>
      <p className="mt-3 text-[2.5rem] leading-none font-semibold tracking-[-0.03em]"><Roll>{dollars(now)}</Roll></p>
      <p className="mt-3 text-muted">
        {percent(now / total)} of the {FY} budget. {signedDollars(now - before)} ({signedPercent((now - before) / before)}) from {PRIOR_FY}.
      </p>
      <p className="mt-5 leading-relaxed">{c.description}</p>

      <h3 className="mt-7 text-base">What the money covers</h3>
      <div className="mt-2 relative overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-muted">
              <th scope="col" className="sr-only">Item</th>
              <th scope="col" className="pb-1.5 text-right font-normal">{FY}</th>
              <th scope="col" className="pb-1.5 pl-3 text-right font-normal">Change</th>
            </tr>
          </thead>
          <tbody data-reveal="stagger">
            {parts.map((p) => (
              <tr key={p.label} className="border-t border-line align-baseline">
                <th scope="row" className="py-2 pr-3 text-left font-normal">{p.label}</th>
                <td className="py-2 text-right font-semibold">{dollars(p.now)}</td>
                <td className="py-2 pl-3 text-right whitespace-nowrap text-muted">{p.before === 0 ? 'New' : signedPercent((p.now - p.before) / p.before)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mt-7 text-base">Four-year history</h3>
      <table className="mt-2 w-full text-sm">
        <tbody data-reveal="stagger">
          {YEARS.map((y) => (
            <tr key={y} className="border-t border-line align-baseline">
              <th scope="row" className="py-2 text-left font-semibold">{y}</th>
              <td className="px-3 py-2 text-muted">{wilmington.budget.yearBasis[y]}</td>
              <td className="py-2 text-right font-semibold">{dollars(c.amounts[y])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 text-sm leading-relaxed text-muted">In the official budget book: {c.officialCategories}.</p>
      </div>
    </section>
  )
}
