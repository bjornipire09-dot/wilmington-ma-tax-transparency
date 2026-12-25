import { FormulaWalkthrough, UnderstandingYourTaxBill } from '../components/EducationalSections/UnderstandingYourTaxBill'
import { Container, PageHeader, SectionHeading, SourceLink, StatusNote, TextLink } from '../components/ui'
import { FY, levyBase, wilmington } from '../data'
import { cents, dollars, longDate } from '../lib/format'
import type { Figure } from '../types/finance'

const { tax, budget, sources, presets, meta } = wilmington

const shawsheen = budget.categories.find((c) => c.id === 'shawsheen')!.amounts[FY]

const FIGURES: [string, Figure, (n: number) => string][] = [
  ['Total budget (recommended)', budget.total, dollars],
  ['Total budget (Town Meeting)', budget.townMeetingTotal, dollars],
  ['Property tax levy', tax.totalLevy, dollars],
  ['Residential rate per $1,000', tax.residentialRateCents, cents],
  ['Commercial, industrial and personal property rate', tax.cipRateCents, cents],
  ['Residential factor', tax.residentialFactor, (n) => n.toFixed(6)],
  ['CIP shift', tax.cipShift, (n) => n.toFixed(2)],
  ['Total assessed value', tax.totalValue, dollars],
  ['Residential value', tax.residentialValue, dollars],
  ['Commercial value', tax.commercialValue, dollars],
  ['Industrial value', tax.industrialValue, dollars],
  ['Personal property value', tax.personalPropertyValue, dollars],
  ['Average single-family assessed value', tax.averageSingleFamilyValue, dollars],
  ['Average single-family tax bill', tax.averageSingleFamilyBill, dollars],
  ['Average commercial parcel', tax.averageCommercialValue, dollars],
  ['“Main Street small business” example', presets.smallBusinessValue, dollars],
]

export default function About() {
  return (
    <Container>
      <PageHeader title="About this project">
        <p>This site turns Wilmington, Massachusetts’ {FY} budget and tax rates into something a taxpayer can use. It was created by Bjorni Pire as an independent project, not a town website, and it should not be used in place of your actual tax bill.</p>
      </PageHeader>

      <div className="space-y-16">
        <UnderstandingYourTaxBill />
        <div className="border-t border-line pt-12"><FormulaWalkthrough /></div>

        <section data-reveal className="border-t border-line pt-12" aria-labelledby="methodology">
          <SectionHeading id="methodology" title="Methodology and known gaps" />
          <ul data-reveal="stagger" className="mt-4 max-w-text list-disc space-y-3 pl-5 leading-relaxed text-muted">
            <li><strong className="font-semibold text-ink">Which budget.</strong> The site uses the Town Manager’s recommended {dollars(budget.total.value)}. Town Meeting reportedly approved {dollars(budget.townMeetingTotal.value)}, but we found no official department detail for it. The shares on your receipt should be very close either way.</li>
            <li><strong className="font-semibold text-ink">Shawsheen Tech.</strong> The amount is the town’s allowance. The final assessment had not been set when the budget was written. News coverage of Town Meeting put it at about $7 million, below the {dollars(shawsheen)} shown here. (<SourceLink id="crierTM">Town Crier report</SourceLink>)</li>
            <li><strong className="font-semibold text-ink">Levy.</strong> The budget estimated a levy of {dollars(budget.revenue[0].amount)}. The site uses the final figure in state records, {dollars(tax.totalLevy.value)}.</li>
            <li><strong className="font-semibold text-ink">A difference in the budget book.</strong> It lists Wilmington’s FY2026 average single-family bill as $7,815.72. State records show {dollars(tax.priorAverageSingleFamilyBill.value)}, which matches the FY2026 rate and value. The book’s figure matches the state’s FY2024 bill, so the site uses the state’s number.</li>
            <li><strong className="font-semibold text-ink">Property records.</strong> Addresses, values, sizes and years built are from the assessors’ records published by <SourceLink id="massgisParcels">MassGIS</SourceLink>. The file is labeled FY2025, but its totals match the state’s FY2026 figures, so the site shows them as FY2026. Owner names are left out.</li>
            <li><strong className="font-semibold text-ink">Checks.</strong> Automated tests confirm that the formula reproduces Wilmington’s certified rates and factor, that the levy stays constant, and that every receipt adds up to the cent. The same formula matched all 36 town and year combinations on this site to within a cent, except Reading’s residential rate, which runs 4 to 6 cents higher because of its senior exemption.</li>
            <li><strong className="font-semibold text-ink">Privacy.</strong> All calculations run in your browser. The site has no accounts, tracking or database. Address searches run on your device against a list that ships with the page. Saved homes are kept only in this browser’s storage, so we never receive or record them, and you can clear them at any time. A shared receipt link includes the assessed value, but never the address. Opening a Zillow link tells Zillow which home you looked at.</li>
          </ul>
        </section>

        <section data-reveal className="border-t border-line pt-12" aria-labelledby="figures">
          <SectionHeading id="figures" title={`Key ${FY} figures`} />
          <div className="mt-5 relative overflow-x-auto">
            <table className="w-full min-w-[44rem] text-ui">
              <thead><tr className="text-left text-sm text-muted">{['Figure', 'Value', 'Type', 'Source'].map((h) => <th key={h} scope="col" className={`pr-6 pb-2 font-normal ${h === 'Value' ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
              <tbody data-reveal="stagger">
                {FIGURES.map(([label, f, format]) => (
                  <tr key={label} className="border-t border-line align-baseline">
                    <th scope="row" className="py-2.5 pr-6 text-left font-medium">{label}</th>
                    <td className="py-2.5 pr-6 text-right font-semibold">{format(f.value)}</td>
                    <td className="py-2.5 pr-6 text-muted"><StatusNote status={f.status} /></td>
                    <td className="py-2.5"><SourceLink id={f.source}>{sources[f.source].title.split(':')[0]}</SourceLink></td>
                  </tr>
                ))}
                <tr className="border-t border-line align-baseline">
                  <th scope="row" className="py-2.5 pr-6 text-left font-medium">Combined CIP value</th>
                  <td className="py-2.5 pr-6 text-right font-semibold">{dollars(levyBase.cipValue)}</td>
                  <td className="py-2.5 pr-6 text-muted"><StatusNote status="calculated" /></td>
                  <td className="py-2.5 text-muted">Sum of the three business classes</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section data-reveal className="border-t border-line pt-12" aria-labelledby="sources">
          <SectionHeading id="sources" title="Sources"><p>All checked {longDate(meta.lastUpdated)}. State reports open as live tables, so choose Wilmington and the fiscal year to see the same numbers.</p></SectionHeading>
          <ul data-reveal="stagger" className="mt-6 grid gap-x-14 gap-y-5 md:grid-cols-2">
            {Object.entries(sources).map(([id, s]) => (
              <li key={id} className="leading-snug">
                <TextLink href={s.url}>{s.title}</TextLink>
                <p className="mt-1 text-sm text-muted">{s.publisher}, {s.fiscalYear}{s.kind === 'press' ? ' (news report)' : ''}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Container>
  )
}
