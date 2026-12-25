import { RotateCcw } from 'lucide-react'
import { useMemo } from 'react'
import { classifyByShift } from '../calculations/taxClassification'
import { FormulaWalkthrough } from '../components/EducationalSections/UnderstandingYourTaxBill'
import { BudgetIncrease } from '../components/TaxSimulator/BudgetIncrease'
import { ImpactPanel } from '../components/TaxSimulator/ImpactPanel'
import { LevySplit } from '../components/TaxSimulator/LevySplit'
import { RateChart } from '../components/TaxSimulator/RateChart'
import { MAX_SHIFT, MIN_SHIFT, OFFICIAL_SHIFT, ShiftSlider } from '../components/TaxSimulator/ShiftSlider'
import { ValueField } from '../components/TaxReceipt/ValueField'
import { Button, Container, PageHeader, SectionHeading, SourceLink } from '../components/ui'
import { FY, levyBase, officialClassification as official, wilmington } from '../data'
import { cents, dollars, percent } from '../lib/format'
import { useGlide } from '../lib/motion'
import { useProperty } from '../lib/property'
import { useRoute } from '../lib/router'

function shiftFromLink(params: URLSearchParams): number {
  const n = Number(params.get('shift'))
  return n >= MIN_SHIFT && n <= MAX_SHIFT ? Math.round(n * 100) / 100 : OFFICIAL_SHIFT
}

export default function Simulator() {
  const { params } = useRoute()
  const { values } = useProperty()
  const { value: shift, target, set, glideTo } = useGlide(shiftFromLink(params), 0.01)
  const scenario = useMemo(() => classifyByShift(levyBase, shift), [shift])
  const isOfficial = target === OFFICIAL_SHIFT

  return (
    <Container>
      <PageHeader title="Tax classification simulator">
        <p>Each year the Select Board decides how to split the property tax levy between homes and businesses. Move the slider to see what a different vote would mean for each. The town collects the same {dollars(levyBase.totalLevy)} every time.</p>
      </PageHeader>

      <section data-reveal aria-label="Choose a scenario" className="rounded-xl bg-canvas p-5 sm:p-7">
        <ShiftSlider shift={shift} target={target} onChange={set} onJump={glideTo} scenario={scenario} />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-ui" role="status">
            {isOfficial
              ? <><strong className="font-semibold">This is the current {FY} policy.</strong> It is already the largest shift the state allows Wilmington, so the slider only moves left.</>
              : <><strong className="font-semibold">Hypothetical.</strong> The approved {FY} shift is {OFFICIAL_SHIFT.toFixed(2)}, with a residential factor of {official.residentialFactor.toFixed(6)}.</>}
          </p>
          <Button onClick={() => glideTo(OFFICIAL_SHIFT)} disabled={isOfficial}><RotateCcw size={17} aria-hidden /> Reset to official</Button>
        </div>
      </section>

      <div data-reveal="stagger" className="mt-6 grid gap-6 md:grid-cols-2">
        <ImpactPanel type="residential" assessedValue={values.residential} officialRateCents={official.residentialRateCents} scenarioRateCents={scenario.residentialRateCents}>
          <ValueField type="residential" label="Home’s assessed value" />
        </ImpactPanel>
        <ImpactPanel type="commercial" assessedValue={values.commercial} officialRateCents={official.cipRateCents} scenarioRateCents={scenario.cipRateCents}>
          <ValueField type="commercial" label="Business property’s assessed value" />
        </ImpactPanel>
      </div>

      <div className="mt-16 grid gap-14 lg:grid-cols-[3fr_2fr]">
        <section data-reveal aria-labelledby="rates-chart">
          <SectionHeading id="rates-chart" title="How the two rates move">
            <p>At a shift of 1.00 everyone pays {cents(classifyByShift(levyBase, 1).residentialRateCents)}. The business rate climbs faster than the home rate falls because there is about three times as much residential value as business value.</p>
          </SectionHeading>
          <div data-reveal="wipe" className="mt-6"><RateChart scenario={scenario} shift={shift} /></div>
        </section>
        <section data-reveal aria-labelledby="levy-split">
          <SectionHeading id="levy-split" title="Who pays the levy">
            <p>The split changes. The total stays at {dollars(levyBase.totalLevy)}.</p>
          </SectionHeading>
          <div className="mt-6"><LevySplit official={official} scenario={scenario} /></div>
        </section>
      </div>

      <BudgetIncrease />

      <section data-reveal="stagger" className="mt-16 grid gap-x-14 gap-y-8 border-t border-line pt-12 leading-relaxed md:grid-cols-2">
        <div>
          <h2 className="text-subheading">What the residential factor means</h2>
          <p className="mt-2 text-muted">It is the fraction of an even share that homeowners pay. Residential property is {percent(levyBase.residentialValue / wilmington.tax.totalValue.value)} of Wilmington’s taxable value. With a factor of 1 it would pay that same share of the levy. At {official.residentialFactor.toFixed(4)} it pays {percent(official.residentialLevyShare)}.</p>
          <p className="mt-3 text-muted">The CIP shift describes the same vote from the business side. Setting one fixes the other, which is why there is a single slider.</p>
        </div>
        <div>
          <h2 className="text-subheading">Why towns make this choice</h2>
          <p className="mt-2 text-muted">A larger shift lowers homeowners’ bills. It also raises costs for shops, offices and industry, and some of that reaches small tenants through their leases. Towns with little business property gain less from it: each dollar taken off homeowners lands on a small base. Reading, where businesses are about 6% of value, uses a much smaller shift.</p>
        </div>
      </section>

      <div className="mt-14 border-t border-line pt-12"><FormulaWalkthrough /></div>

      <section data-reveal className="mt-14 border-t border-line pt-12">
        <h2 className="text-subheading">Limits of this model</h2>
        <ul data-reveal="stagger" className="mt-3 max-w-text list-disc space-y-2 pl-5 leading-relaxed text-muted">
          <li>It holds the levy and every assessed value fixed. In reality a different policy could change property values and development over time.</li>
          <li>Rates are rounded to the cent, as on real bills. That rounding moves the amount collected by less than 0.05%. The levy split above uses unrounded shares and always matches the levy exactly, so it differs by a few hundred dollars from the state’s class totals, which use rounded rates.</li>
          <li>It does not model the optional open space discount, residential exemption or small commercial exemption, or anyone’s personal exemptions.</li>
          <li>The law also permits a residential factor above 1, which would charge homeowners more than an even share. The slider stops at 1.</li>
          <li>The formula was checked against state records for six communities over six years. See <SourceLink id="dlsShift">the state’s shift report</SourceLink>.</li>
        </ul>
      </section>
    </Container>
  )
}
