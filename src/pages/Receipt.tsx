import { useMemo, useState } from 'react'
import { PresetPicker } from '../components/TaxReceipt/PresetPicker'
import { Receipt } from '../components/TaxReceipt/Receipt'
import { ReceiptActions } from '../components/TaxReceipt/ReceiptActions'
import { ValueField } from '../components/TaxReceipt/ValueField'
import { Container, PageHeader, Segmented, SourceLink, TextLink } from '../components/ui'
import { zillowUrl } from '../calculations/homes'
import { FY, HOME_VALUE_YEAR, wilmington } from '../data'
import { cents, percent } from '../lib/format'
import { PRESETS, useProperty } from '../lib/property'
import { buildReceipt, PERIODS, toPeriod, type Period } from '../lib/receipt'
import { href, parseHash } from '../lib/router'

const { tax, budget } = wilmington

export default function ReceiptPage() {
  const p = useProperty()
  const value = p.values[p.type]
  const [period, setPeriod] = useState<Period>(() => toPeriod(parseHash(window.location.hash).params.get('per')))
  const data = useMemo(() => buildReceipt(p.type, value, period, p.home?.label), [p.type, value, period, p.home])
  const invalid = p.error(p.type) !== null
  const preset = PRESETS.find((x) => x.id === p.preset)!

  return (
    <Container>
      <PageHeader title="My tax receipt">
        <p>Choose a property or enter its assessed value. The receipt updates as you type, and nothing you enter leaves your browser.</p>
      </PageHeader>
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_27rem] lg:gap-16">
        <div className="form-enter no-print max-w-[34rem] space-y-6 lg:sticky lg:top-24">
          <PresetPicker />
          <div>
            <ValueField type={p.type} label="Assessed value" />
            <p className="mt-2 text-sm leading-relaxed text-muted">{p.home ? <>{p.home.label}, {HOME_VALUE_YEAR} assessed value, the newest the town has published for each home. If your {FY} bill shows a different one, type it in. <TextLink href={href('homes', { home: p.home.id })}>Compare or save this home</TextLink>{p.home.taxClass === 'residential' && <> or <TextLink href={zillowUrl(p.home)}>see it on Zillow</TextLink></>}</> : <>{preset.note} <TextLink href={href('homes')}>Look up an address</TextLink></>}</p>
          </div>
          <div>
            <p className="mb-1.5 text-sm font-semibold">Show my tax</p>
            <Segmented label="Show my tax" value={period} onChange={setPeriod} options={(Object.keys(PERIODS) as Period[]).map((k) => ({ value: k, label: PERIODS[k].label }))} />
          </div>
          <ReceiptActions data={data} disabled={invalid} onReset={() => setPeriod('year')} />
        </div>
        <div id="receipt" className={`scroll-mt-20 -mx-2 rounded-2xl bg-canvas px-2 py-8 transition-opacity sm:mx-0 sm:px-6 lg:-mr-6 print:bg-transparent print:p-0 ${invalid ? 'opacity-40' : ''}`}>
          <Receipt key={p.type} data={data} print />
          {invalid && <p className="mt-2 text-center text-sm font-medium">Showing the last valid value.</p>}
        </div>
      </div>

      <div data-reveal="stagger" className="no-print mt-16 grid gap-x-14 gap-y-8 border-t border-line pt-10 leading-relaxed md:grid-cols-2">
        <div>
          <h2 className="text-subheading">How to read this receipt</h2>
          <p className="mt-2 text-muted">
            Your estimated tax is your assessed value ÷ 1,000 × the {FY} rate: {cents(tax.residentialRateCents.value)} for residential property and {cents(tax.cipRateCents.value)} for commercial, industrial and personal property. (<SourceLink id="dlsRates">State rate table</SourceLink>)
          </p>
          <p className="mt-3 text-muted">
            Each line is that tax multiplied by the category’s share of the town budget. Amounts are rounded to the cent, and any leftover cents go to the lines with the largest fractions, so the lines always add up to the total.
          </p>
        </div>
        <div>
          <h2 className="text-subheading">What it does not show</h2>
          <p className="mt-2 text-muted">
            It leaves out personal exemptions, abatements, water and sewer charges and interest. Property tax also covers only about {percent(budget.revenue[0].amount / budget.total.value, 0)} of the budget. State aid, fees and reserves pay for the rest, and some of that money is meant for a particular use, such as education aid.
          </p>
          <p className="mt-3"><TextLink href={href('budget')}>See what is inside each category</TextLink></p>
        </div>
      </div>
    </Container>
  )
}
