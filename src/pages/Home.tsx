import { useMemo } from 'react'
import { classifyByShift } from '../calculations/taxClassification'
import { propertyTaxCents } from '../calculations/propertyTax'
import { BudgetBars, ranked } from '../components/BudgetBreakdown/BudgetBars'
import { LevySplit } from '../components/TaxSimulator/LevySplit'
import { OFFICIAL_SHIFT, ShiftSlider } from '../components/TaxSimulator/ShiftSlider'
import { Receipt } from '../components/TaxReceipt/Receipt'
import { ValueField } from '../components/TaxReceipt/ValueField'
import { ButtonLink, Container, SectionHeading, Segmented, SourceLink, TextLink } from '../components/ui'
import { FY, levyBase, officialClassification as official, PRIOR_FY, townData, wilmington } from '../data'
import { cents, dollars, signedDollars } from '../lib/format'
import { useGlide } from '../lib/motion'
import { useProperty } from '../lib/property'
import { buildReceipt } from '../lib/receipt'
import { href } from '../lib/router'

const { tax, budget } = wilmington

export default function Home() {
  const p = useProperty()
  const value = p.values[p.type]
  const data = useMemo(() => buildReceipt(p.type, value), [p.type, value])

  return (
    <>
      <div className="border-b border-line bg-canvas">
        <Container className="grid gap-10 pt-10 lg:grid-cols-[1fr_30rem] lg:gap-14 lg:pt-0">
          <div className="max-w-[35rem] lg:py-20">
            <h1 className="text-display">See where your Wilmington property tax goes</h1>
            <p className="mt-5 text-lead text-muted">
              Enter your property’s assessed value to get an itemized receipt based on Wilmington, Massachusetts’ {FY} town budget.
            </p>
            <p className="mt-3 text-ui font-medium">This is an independent project, not a Town of Wilmington website.</p>
            <form className="mt-8 max-w-[26rem] space-y-4" onSubmit={(e) => { e.preventDefault(); if (!p.error(p.type)) window.location.hash = href('receipt') }}>
              <Segmented label="Property type" value={p.type} onChange={(t) => p.choosePreset(t === 'residential' ? 'average-home' : 'small-business')} options={[{ value: 'residential', label: 'Home' }, { value: 'commercial', label: 'Business' }]} />
              <ValueField type={p.type} label="Assessed value" />
              <button type="submit" className="flex min-h-13 w-full items-center justify-center rounded-lg bg-ink px-5 text-lg font-semibold text-white transition duration-150 hover:bg-[#2b3a4b] active:scale-[0.99]">Generate my tax receipt</button>
            </form>
            <p className="mt-4 text-sm text-muted">{p.type === 'residential' ? `Starts with the average single-family home, ${dollars(tax.averageSingleFamilyValue.value)}.` : `Starts with a $1 million example property.`}</p>
          </div>
          <div className="relative -mx-5 lg:mx-0"><Receipt key={p.type} data={data} feed /></div>
        </Container>
      </div>

      <Container className="space-y-20 pt-14 sm:space-y-24 sm:pt-20">
        <section aria-label="Key figures" className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <h2 className="text-ui font-medium tracking-normal text-muted">{FY} town budget</h2>
            <p className="mt-2 text-figure font-semibold">{dollars(budget.total.value)}</p>
            <p className="mt-5 max-w-[30rem] leading-relaxed text-muted">The Town Manager’s recommended budget for July 2026 through June 2027, up {dollars(budget.total.value - budget.priorTotal.value)} from {PRIOR_FY}. <SourceLink id="budget">Read the budget book</SourceLink></p>
          </div>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-7">
            <Stat label="Raised from property tax" value={dollars(tax.totalLevy.value)} />
            <Stat label="Average single-family bill" value={dollars(tax.averageSingleFamilyBill.value)} note={`${signedDollars(tax.averageSingleFamilyBill.value - tax.priorAverageSingleFamilyBill.value)} from ${PRIOR_FY}`} />
            <Stat label="Residential rate" value={cents(tax.residentialRateCents.value)} note="per $1,000 of value" />
            <Stat label="Commercial rate" value={cents(tax.cipRateCents.value)} note="per $1,000 of value" />
          </dl>
        </section>

        <SimulatorPreview />

        <section className="grid gap-8 border-t border-line pt-14 lg:grid-cols-[1fr_1.35fr] lg:gap-16" aria-labelledby="home-budget">
          <div>
            <SectionHeading id="home-budget" title="Schools and staff benefits take more than half">
              <p>The town’s own schools are the largest cost by far. Health insurance, pensions and other insurance for all town and school staff come next.</p>
            </SectionHeading>
            <ButtonLink href={href('budget')} className="mt-6">Explore the full budget</ButtonLink>
          </div>
          <BudgetBars items={ranked.slice(0, 7)} linkTo={(id) => href('budget', { category: id })} />
        </section>

        <TownPreview />

        <section className="border-t border-line pt-14" aria-labelledby="home-sources">
          <SectionHeading id="home-sources" title="Where the numbers come from">
            <p>
              Rates, assessed values, levies and average bills are from the <SourceLink id="dlsRates">Massachusetts Division of Local Services</SourceLink>. Spending is from the <SourceLink id="budget">town’s budget book</SourceLink>. The tax formula follows <SourceLink id="mgl40">state law</SourceLink> and reproduces Wilmington’s certified rates exactly.
            </p>
            <p className="mt-3"><TextLink href={href('about', { section: 'methodology' })}>Read the methodology and known gaps</TextLink></p>
          </SectionHeading>
        </section>
      </Container>
    </>
  )
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-stat font-semibold">{value}</dd>
      {note && <dd className="mt-0.5 text-sm text-muted normal-nums">{note}</dd>}
    </div>
  )
}

function SimulatorPreview() {
  const { values } = useProperty()
  const { value: shift, target, set, glideTo } = useGlide(1.5, 0.01)
  const scenario = useMemo(() => classifyByShift(levyBase, shift), [shift])
  const change = (value: number, now: number, then: number) => signedDollars(Math.round((propertyTaxCents(value, then) - propertyTaxCents(value, now)) / 100))
  return (
    <section className="border-t border-line pt-14" aria-labelledby="home-simulator">
      <SectionHeading id="home-simulator" title="What if businesses paid less, and homeowners more?">
        <p>Wilmington shifts as much of the levy to business property as the state allows. Try a different split.</p>
      </SectionHeading>
      <div className="mt-8 grid gap-10 rounded-xl bg-canvas p-5 sm:p-8 lg:grid-cols-2 lg:gap-14">
        <ShiftSlider shift={shift} target={target} onChange={set} onJump={glideTo} scenario={scenario} />
        <div className="space-y-7">
          <dl className="grid grid-cols-2 gap-6">
            <Stat label={`Home at ${dollars(values.residential)}`} value={change(values.residential, official.residentialRateCents, scenario.residentialRateCents)} note={shift === OFFICIAL_SHIFT ? 'current policy' : 'a year'} />
            <Stat label={`Business at ${dollars(values.commercial)}`} value={change(values.commercial, official.cipRateCents, scenario.cipRateCents)} note={shift === OFFICIAL_SHIFT ? 'current policy' : 'a year'} />
          </dl>
          <LevySplit official={official} scenario={scenario} />
        </div>
      </div>
      <ButtonLink href={href('simulator', { shift })} className="mt-6">Open this scenario in the simulator</ButtonLink>
    </section>
  )
}

function TownPreview() {
  const year = String(townData.meta.fiscalYear)
  const rows = [...townData.towns].sort((a, b) => (a.years[year]?.averageSingleFamilyBill ?? Infinity) - (b.years[year]?.averageSingleFamilyBill ?? Infinity))
  return (
    <section className="grid gap-8 border-t border-line pt-14 lg:grid-cols-[1fr_1.35fr] lg:gap-16" aria-labelledby="home-towns">
      <div>
        <SectionHeading id="home-towns" title="A lower rate is not always a lower bill">
          <p>Reading has a lower residential rate than Wilmington but a higher average bill, because homes there are assessed for more. Billerica is the reverse.</p>
        </SectionHeading>
        <ButtonLink href={href('compare')} className="mt-6">Compare all six communities</ButtonLink>
      </div>
      <table className="w-full self-start">
        <thead>
          <tr className="text-sm text-muted">
            <th scope="col" className="pb-2 text-left font-normal">{FY}</th>
            <th scope="col" className="pb-2 text-right font-normal">Residential rate</th>
            <th scope="col" className="pb-2 text-right font-normal">Average bill</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => {
            const y = t.years[year]
            return (
              <tr key={t.id} className={`border-t border-line ${t.id === 'wilmington' ? 'font-semibold' : ''}`}>
                <th scope="row" className={`py-3 text-left ${t.id === 'wilmington' ? '' : 'font-normal'}`}>{t.name}</th>
                <td className="py-3 text-right">{y?.residentialRateCents == null ? 'Not available' : cents(y.residentialRateCents)}</td>
                <td className="py-3 text-right">{y?.averageSingleFamilyBill == null ? 'Not available' : dollars(y.averageSingleFamilyBill)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
