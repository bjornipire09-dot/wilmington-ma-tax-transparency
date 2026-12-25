import type { ReactNode } from 'react'
import { propertyTaxCents } from '../../calculations/propertyTax'
import { classifyByShift } from '../../calculations/taxClassification'
import { FY, levyBase, officialClassification, wilmington } from '../../data'
import { cents, dollars, millions, percent } from '../../lib/format'
import { href } from '../../lib/router'
import { SectionHeading, SourceLink, TextLink } from '../ui'

const { tax, budget } = wilmington
const avg = tax.averageSingleFamilyValue.value
const single = classifyByShift(levyBase, 1)
const levyLine = budget.revenue[0]

const TOPICS: { q: string; a: ReactNode }[] = [
  {
    q: 'What is the tax levy?',
    a: <>The levy is the total amount the town raises from property tax in a year. For {FY} it is {dollars(tax.totalLevy.value)}. State law, known as Proposition 2½, limits how fast it can grow: 2.5% a year, plus an allowance for new construction. Voters can approve more. (<SourceLink id="mgl59">State law</SourceLink>)</>,
  },
  {
    q: 'What is an assessed value?',
    a: <>It is the town’s estimate of what your property would sell for, set by the assessors. {FY} values are based on conditions on January 1, 2026. A higher value does not raise more money for the town by itself. It changes your share of the levy.</>,
  },
  {
    q: 'How is a tax rate calculated?',
    a: <>The town divides the levy by the total value of taxable property. With one rate for everyone, that would be {dollars(tax.totalLevy.value)} ÷ {dollars(tax.totalValue.value)}, or {cents(single.residentialRateCents)} per $1,000. Your bill is your assessed value ÷ 1,000 × the rate. For the average home: {dollars(avg)} ÷ 1,000 × {cents(tax.residentialRateCents.value)} = {cents(propertyTaxCents(avg, tax.residentialRateCents.value))}.</>,
  },
  {
    q: 'What does CIP stand for?',
    a: <>Commercial, industrial and personal property. “Personal property” here mostly means business equipment, furnishings and utility lines, not household belongings. In Wilmington these make up {percent(levyBase.cipValue / tax.totalValue.value)} of taxable value.</>,
  },
  {
    q: 'What is tax classification?',
    a: <>Massachusetts lets a town group property into classes and charge homes and businesses different rates. Wilmington’s Select Board holds a public hearing and votes on this every year. The vote decides who pays the levy. It does not change how much is raised. (<SourceLink id="mgl40">State law</SourceLink>)</>,
  },
  {
    q: 'Why do businesses pay a higher rate?',
    a: <>Because the town chose to shift part of the levy to them. Supporters say it eases the load on homeowners, and that businesses can often deduct property tax. Critics say it makes the town less attractive to employers and lands on small shops, often through rent. Wilmington’s rate for business property is {cents(tax.cipRateCents.value)}, compared with {cents(tax.residentialRateCents.value)} for homes.</>,
  },
  {
    q: 'What does the residential factor do?',
    a: <>It sets how much of its “even” share residential property pays. A factor of 1 means one rate for all. Wilmington’s {FY} factor is {tax.residentialFactor.value}, so homeowners pay about {percent(tax.residentialFactor.value, 0)} of what they would under a single rate. The CIP shift is the same decision seen from the other side: at {tax.cipShift.value.toFixed(2)}, businesses pay 175% of their even share.</>,
  },
  {
    q: 'How does the budget relate to my bill?',
    a: <>The budget is what the town plans to spend: {dollars(budget.total.value)}. Property tax was planned to cover about {percent(levyLine.amount / budget.total.value, 0)} of it. State aid, excise and fees, and reserves cover the rest. All of this money is pooled, so your receipt shows proportions, not a trail of specific dollars.</>,
  },
]

export function UnderstandingYourTaxBill() {
  return (
    <section aria-labelledby="understanding">
      <SectionHeading id="understanding" title="Understanding your tax bill" />
      <dl data-reveal="stagger" className="mt-8 grid gap-x-14 gap-y-9 md:grid-cols-2">
        {TOPICS.map((t) => (
          <div key={t.q}>
            <dt className="text-subheading font-semibold">{t.q}</dt>
            <dd className="mt-1.5 leading-relaxed text-muted normal-nums">{t.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** The classification formula, worked through with Wilmington's own numbers. */
export function FormulaWalkthrough() {
  const r = levyBase.residentialValue
  const c = levyBase.cipValue
  const t = tax.totalValue.value
  const o = officialClassification
  const steps: [string, ReactNode][] = [
    ['Find each side’s share of value', <>Residential property is {dollars(r)} of {dollars(t)}, or {percent(r / t, 4)}. CIP property is the other {percent(c / t, 4)}.</>],
    ['Apply the shift to the CIP share', <>{percent(c / t, 4)} × {tax.cipShift.value.toFixed(2)} = {percent(o.cipLevyShare, 4)} of the levy. Residential property pays the remaining {percent(o.residentialLevyShare, 4)}.</>],
    ['Express that as a residential factor', <>{percent(o.residentialLevyShare, 4)} ÷ {percent(r / t, 4)} = {o.residentialFactor.toFixed(6)}, the factor the Select Board approved.</>],
    ['Turn shares into rates', <>{millions(o.residentialLevy)} ÷ {dollars(r)} × 1,000 = {cents(o.residentialRateCents)}, and {millions(o.cipLevy)} ÷ {dollars(c)} × 1,000 = {cents(o.cipRateCents)}. Both match the rates published by the state.</>],
  ]
  return (
    <section data-reveal aria-labelledby="formula">
      <SectionHeading id="formula" title="The classification formula, step by step">
        <p>This is the calculation behind the <TextLink href={href('simulator')}>simulator</TextLink>, using Wilmington’s {FY} figures.</p>
      </SectionHeading>
      <ol data-reveal="stagger" className="mt-6 max-w-text space-y-5">
        {steps.map(([title, body], i) => (
          <li key={title} className="grid grid-cols-[2rem_1fr]">
            <span aria-hidden className="font-semibold text-muted">{i + 1}.</span>
            <div><p className="font-semibold">{title}</p><p className="mt-0.5 leading-relaxed text-muted">{body}</p></div>
          </li>
        ))}
      </ol>
      <p className="mt-6 max-w-text leading-relaxed">
        The state sets a limit on the shift. The usual cap is 1.50. A town can go up to 1.75 when the 1.50 cap would raise the residential class’s share of the levy above earlier levels, as long as the factor stays at or above 0.50 and the residential share does not fall below its historic low. The state allowed Wilmington 1.75 for {FY}, and the town used all of it. (<SourceLink id="mgl58">State law</SourceLink>, <SourceLink id="dlsShift">state shift report</SourceLink>)
      </p>
    </section>
  )
}
