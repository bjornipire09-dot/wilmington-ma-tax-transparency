import { useEffect, useMemo, useState } from 'react'
import { classifyByShift } from '../calculations/taxClassification'
import { propertyTaxCents } from '../calculations/propertyTax'
import { BudgetBars, ranked } from '../components/BudgetBreakdown/BudgetBars'
import { AddressSearch } from '../components/Homes/AddressSearch'
import { HomeMap } from '../components/Homes/HomeMap'
import { PrivacyNote } from '../components/Homes/PrivacyNote'
import { LevySplit } from '../components/TaxSimulator/LevySplit'
import { OFFICIAL_SHIFT, ShiftSlider } from '../components/TaxSimulator/ShiftSlider'
import { Roll, Words } from '../components/Motion'
import { Receipt } from '../components/TaxReceipt/Receipt'
import { ValueField } from '../components/TaxReceipt/ValueField'
import { PROGRAMS } from '../components/Relief/programs'
import { ButtonLink, Container, SectionHeading, Segmented, SourceLink, TextLink } from '../components/ui'
import { FY, levyBase, officialClassification as official, PRIOR_FY, townData, wilmington } from '../data'
import { cents, dollars, signedDollars } from '../lib/format'
import { useHomes } from '../lib/homes'
import { useGlide, useIntro, useSeen } from '../lib/motion'
import { useProperty } from '../lib/property'
import { buildReceipt } from '../lib/receipt'
import { href } from '../lib/router'

const { tax, budget } = wilmington

export default function Home() {
  const p = useProperty()
  const intro = useIntro()
  const [startType] = useState(p.type)
  const opening = intro && p.type === startType
  const value = p.values[p.type]
  const data = useMemo(() => buildReceipt(p.type, value), [p.type, value])

  const figures = useSeen<HTMLElement>()

  return (
    <>
      <div className="border-b border-line bg-canvas">
        <Container className="grid gap-10 pt-10 lg:grid-cols-[1fr_30rem] lg:gap-14 lg:pt-0">
          <div className="max-w-[35rem] lg:py-20">
            <h1 className="text-display"><Words>See where your Wilmington property tax goes</Words></h1>
            <p className="rise [--at:420ms] mt-5 text-lead text-muted">
              Enter your property’s assessed value to get an itemized receipt based on Wilmington, Massachusetts’ {FY} town budget.
            </p>
            <p className="rise [--at:520ms] mt-3 text-ui font-medium">This is an independent project, not a Town of Wilmington website.</p>
            <form className="form-enter [--base:560ms] mt-8 max-w-[26rem] space-y-4" onSubmit={(e) => { e.preventDefault(); if (!p.error(p.type)) window.location.hash = href('receipt') }}>
              <div><Segmented label="Property type" value={p.type} onChange={(t) => p.choosePreset(t === 'residential' ? 'average-home' : 'small-business')} options={[{ value: 'residential', label: 'Home' }, { value: 'commercial', label: 'Business' }]} /></div>
              <ValueField key={p.type} type={p.type} label="Assessed value" introDelay={opening ? 1100 : undefined} />
              <button type="submit" className={`${opening ? 'beckon' : ''} flex min-h-13 w-full items-center justify-center rounded-lg bg-ink px-5 text-lg font-semibold text-white transition duration-150 hover:bg-[#2b3a4b] active:scale-[0.99]`}>Generate my tax receipt</button>
            </form>
            <p className="rise [--at:960ms] mt-4 text-sm text-muted">{p.type === 'residential' ? `Starts with the average single-family home, ${dollars(tax.averageSingleFamilyValue.value)}.` : `Starts with a $1 million example property.`} Not sure of yours? <TextLink href={href('homes')}>Find it by address</TextLink></p>
          </div>
          <div className="relative -mx-5 lg:mx-0"><Receipt key={p.type} data={data} feed wait={opening} /></div>
        </Container>
      </div>

      <FindHome />

      <Container className="space-y-20 pt-14 sm:space-y-24 sm:pt-20">
        <section ref={figures.ref} aria-label="Key figures" className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <h2 className="text-ui font-medium tracking-normal text-muted">{FY} town budget</h2>
            <p className="mt-2 text-figure font-semibold">{figures.seen ? <Roll>{dollars(budget.total.value)}</Roll> : <span className="invisible">{dollars(budget.total.value)}</span>}</p>
            <p className="mt-5 max-w-[30rem] leading-relaxed text-muted">The Town Manager’s recommended budget for July 2026 through June 2027, up {dollars(budget.total.value - budget.priorTotal.value)} from {PRIOR_FY}. <SourceLink id="budget">Read the budget book</SourceLink></p>
          </div>
          <dl data-reveal="stagger" className="grid grid-cols-2 gap-x-8 gap-y-7">
            <Stat label="Raised from property tax" value={dollars(tax.totalLevy.value)} />
            <Stat label="Average single-family bill" value={dollars(tax.averageSingleFamilyBill.value)} note={`${signedDollars(tax.averageSingleFamilyBill.value - tax.priorAverageSingleFamilyBill.value)} from ${PRIOR_FY}`} />
            <Stat label="Residential rate" value={cents(tax.residentialRateCents.value)} note="per $1,000 of value" />
            <Stat label="Commercial rate" value={cents(tax.cipRateCents.value)} note="per $1,000 of value" />
          </dl>
        </section>

        <SimulatorPreview />

        <section data-reveal className="grid gap-8 border-t border-line pt-14 lg:grid-cols-[1fr_1.35fr] lg:gap-16" aria-labelledby="home-budget">
          <div>
            <SectionHeading id="home-budget" title="Schools and staff benefits take more than half">
              <p>The town’s own schools are the largest cost by far. Health insurance, pensions and other insurance for all town and school staff come next.</p>
            </SectionHeading>
            <ButtonLink href={href('budget')} className="mt-6">Explore the full budget</ButtonLink>
          </div>
          <BudgetBars items={ranked.slice(0, 7)} linkTo={(id) => href('budget', { category: id })} />
        </section>

        <TownPreview />

        <section data-reveal className="grid gap-8 border-t border-line pt-14 lg:grid-cols-[1fr_1.35fr] lg:gap-16" aria-labelledby="home-relief">
          <div>
            <SectionHeading id="home-relief" title="You may be paying more than you have to">
              <p>Seniors, veterans, surviving spouses and people who are blind can qualify for programs that lower or postpone the bill.</p>
            </SectionHeading>
            <ButtonLink href={href('relief')} className="mt-6">See which ones fit you</ButtonLink>
          </div>
          <ul data-reveal="stagger" className="divide-y divide-line self-start border-y border-line">
            {PROGRAMS.slice(0, 4).map((r) => <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-x-6 py-3"><span>{r.name}</span><span className="font-semibold">{r.amount}</span></li>)}
          </ul>
        </section>

        <section data-reveal className="border-t border-line pt-14" aria-labelledby="home-sources">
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

/** The records are only downloaded once this band is reached. */
function FindHome() {
  const { ref, seen } = useSeen<HTMLElement>()
  const { data } = useHomes(seen)
  const { chooseHome } = useProperty()
  return (
    <section ref={ref} className="on-dark" aria-labelledby="home-find">
      <Container className="grid items-center gap-x-14 gap-y-6 py-14 lg:grid-cols-[1fr_1.1fr] lg:py-0">
        <div className="space-y-5 lg:py-24">
          <SectionHeading id="home-find" title="Find any home in Wilmington">
            <p>Each point is a home, brighter where values are higher. Pick yours to see its assessed value and estimated tax, how it compares with similar homes, and its market price on Zillow.</p>
          </SectionHeading>
          <div className="relative z-20"><AddressSearch label="Street address" onSelect={(h) => {
            // The receipt is filled in too, so it is ready when they get to it.
            chooseHome(h)
            window.location.hash = href('homes', { home: h.id, section: 'home-details' })
          }} /></div>
          <PrivacyNote />
          <ButtonLink href={href('homes')}>Explore the full map</ButtonLink>
        </div>
        <div className="h-[24rem] lg:h-[40rem]">{data && <HomeMap data={data} still className="flex h-full flex-col" />}</div>
      </Container>
    </section>
  )
}

function SimulatorPreview() {
  const { values } = useProperty()
  const { value: shift, target, set, glideTo } = useGlide(OFFICIAL_SHIFT, 0.01)
  const { ref, seen } = useSeen<HTMLDivElement>()
  const [shown, setShown] = useState(false)

  // Show how the slider works once, by moving it from today's policy to a different one.
  useEffect(() => {
    if (!seen || shown) return
    const timer = setTimeout(() => { setShown(true); glideTo(1.5) }, 500)
    return () => clearTimeout(timer)
  }, [seen, shown, glideTo])
  const touch = () => setShown(true)
  const scenario = useMemo(() => classifyByShift(levyBase, shift), [shift])
  const change = (value: number, now: number, then: number) => signedDollars(Math.round((propertyTaxCents(value, then) - propertyTaxCents(value, now)) / 100))
  return (
    <section className="border-t border-line pt-14" aria-labelledby="home-simulator">
      <SectionHeading id="home-simulator" title="What if businesses paid less, and homeowners more?">
        <p>Wilmington shifts as much of the levy to business property as the state allows. Try a different split.</p>
      </SectionHeading>
      <div ref={ref} data-reveal className="mt-8 grid gap-10 rounded-xl bg-canvas p-5 sm:p-8 lg:grid-cols-2 lg:gap-14">
        <ShiftSlider shift={shift} target={target} onChange={(v) => { touch(); set(v) }} onJump={(v) => { touch(); glideTo(v) }} scenario={scenario} />
        <div className="space-y-7">
          <dl className="grid grid-cols-2 gap-6">
            <Stat label={`Home at ${dollars(values.residential)}`} value={change(values.residential, official.residentialRateCents, scenario.residentialRateCents)} note={shift === OFFICIAL_SHIFT ? 'current policy' : 'a year'} />
            <Stat label={`Business at ${dollars(values.commercial)}`} value={change(values.commercial, official.cipRateCents, scenario.cipRateCents)} note={shift === OFFICIAL_SHIFT ? 'current policy' : 'a year'} />
          </dl>
          <LevySplit official={official} scenario={scenario} />
        </div>
      </div>
      <ButtonLink href={href('simulator', { shift: target })} className="mt-6">Open this scenario in the simulator</ButtonLink>
    </section>
  )
}

function TownPreview() {
  const year = String(townData.meta.fiscalYear)
  const rows = [...townData.towns].sort((a, b) => (a.years[year]?.averageSingleFamilyBill ?? Infinity) - (b.years[year]?.averageSingleFamilyBill ?? Infinity))
  return (
    <section data-reveal className="grid gap-8 border-t border-line pt-14 lg:grid-cols-[1fr_1.35fr] lg:gap-16" aria-labelledby="home-towns">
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
        <tbody data-reveal="stagger">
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
