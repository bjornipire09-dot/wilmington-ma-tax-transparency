import { useEffect, useRef, useState } from 'react'
import { BudgetBars, ranked } from '../components/BudgetBreakdown/BudgetBars'
import { GuessGame } from '../components/BudgetBreakdown/GuessGame'
import { DepartmentDetail } from '../components/BudgetBreakdown/DepartmentDetail'
import { Roll } from '../components/Motion'
import { Container, DataTable, PageHeader, SectionHeading, SourceLink } from '../components/ui'
import { FY, PRIOR_FY, wilmington } from '../data'
import { dollars, percent, signedDollars, signedPercent } from '../lib/format'
import { useSeen } from '../lib/motion'
import { useRoute } from '../lib/router'

const { budget } = wilmington
const total = budget.total.value
const change = total - budget.priorTotal.value

export default function Budget() {
  const { params } = useRoute()
  const linked = params.get('category')
  const [selected, setSelected] = useState(() => (ranked.some((c) => c.id === linked) ? linked! : ranked[0].id))
  const detail = useRef<HTMLDivElement>(null)
  const category = ranked.find((c) => c.id === selected)!
  const touched = useRef(false)
  const revenue = useSeen<HTMLUListElement>()

  // On small screens the detail sits below the list, so bring it into view after a tap.
  useEffect(() => {
    if (touched.current && window.matchMedia('(max-width: 1023px)').matches) detail.current?.scrollIntoView({ block: 'start' })
  }, [selected])

  return (
    <Container>
      <PageHeader title="Where the money goes">
        <p>Wilmington’s {FY} budget covers July 1, 2026 to June 30, 2027. Select any category to see what is inside it.</p>
      </PageHeader>

      <p className="text-figure font-semibold"><Roll>{dollars(total)}</Roll></p>
      <p className="rise [--at:300ms] mt-4 max-w-text leading-relaxed text-muted">
        Town Manager’s recommended budget, up {dollars(change)} ({signedPercent(change / budget.priorTotal.value)}) from {PRIOR_FY}. (<SourceLink id="budget">Budget book</SourceLink>)
      </p>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <section aria-label="Spending by category">
          <BudgetBars selected={selected} onSelect={(id) => { touched.current = true; setSelected(id) }} />
        </section>
        <div ref={detail} data-reveal className="scroll-mt-20 lg:sticky lg:top-24">
          <DepartmentDetail category={category} />
        </div>
      </div>

      <DataTable
        summary="Show all categories as a table"
        head={['Category', FY, 'Share', PRIOR_FY, 'Change', 'Change %']}
        rows={[
          ...ranked.map((c) => {
            const d = c.amounts[FY] - c.amounts[PRIOR_FY]
            return [c.label, dollars(c.amounts[FY]), percent(c.amounts[FY] / total), dollars(c.amounts[PRIOR_FY]), signedDollars(d), signedPercent(d / c.amounts[PRIOR_FY])]
          }),
          ['Published total', dollars(total), '100.0%', dollars(budget.priorTotal.value), signedDollars(change), signedPercent(change / budget.priorTotal.value)],
        ]}
      />

      <GuessGame />

      <section data-reveal className="mt-16 border-t border-line pt-12" aria-labelledby="revenue">
        <SectionHeading id="revenue" title="Where the money comes from">
          <p>Property tax is the main source, but not the only one.</p>
        </SectionHeading>
        <ul ref={revenue.ref} data-grown={revenue.seen} className="bars mt-6 grid gap-x-14 gap-y-6 md:grid-cols-2">
          {budget.revenue.map((r) => (
            <li key={r.label}>
              <p className="flex items-baseline justify-between gap-4"><span className="font-medium">{r.label}</span><span className="font-semibold">{dollars(r.amount)} <span className="ml-1 text-sm font-normal text-muted">{percent(r.amount / total)}</span></span></p>
              <div aria-hidden className="mt-2 h-2 rounded-r-sm bg-canvas"><div className="bar h-full rounded-r-sm bg-ink" style={{ width: percent(r.amount / total) }} /></div>
              <p className="mt-1.5 text-sm text-muted">{r.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section data-reveal className="mt-16 border-t border-line pt-12 leading-relaxed" aria-labelledby="budget-notes">
        <SectionHeading id="budget-notes" title="About these figures" />
        <ul data-reveal="stagger" className="mt-4 max-w-text list-disc space-y-2 pl-5 text-muted">
          <li>These are the Town Manager’s recommended amounts, the latest version with published detail. The Town Crier reported that Town Meeting approved {dollars(budget.townMeetingTotal.value)} on May 2, 2026, which is {dollars(budget.townMeetingTotal.value - total)} ({percent((budget.townMeetingTotal.value - total) / total)}) more. We found no official department schedule for that total. (<SourceLink id="crierTM">Town Crier report</SourceLink>)</li>
          <li>The budget book’s broad “Unclassified” and “Statutory Charges” groups are split into plainer categories here. Every line item is counted once, and each category lists where it sits in the book.</li>
          <li>Categories do not capture a department’s full cost. Staff health insurance and pensions are in Employee Benefits, and school building upkeep is in Public Buildings.</li>
          <li>The separate sewer enterprise budget ({dollars(budget.sewerEnterprise.value)} for {FY}) is funded by its users and is not included.</li>
          <li>Percentage changes are calculated against {PRIOR_FY} amounts. Some percentages printed in the book’s summary table use a different base and will not match.</li>
          <li>{budget.roundingNote}</li>
        </ul>
      </section>
    </Container>
  )
}
